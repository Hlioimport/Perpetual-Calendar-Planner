import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { CorporateHeader } from './components/CorporateHeader';
import { CorporateDrawer, CorporateNavSection } from './components/CorporateDrawer';
import { MuralDeAvisos } from './components/MuralDeAvisos';
import { DashboardView } from './components/DashboardView';
import { CentralSolicitacoesView } from './components/CentralSolicitacoesView';
import { CalendarHeader } from './components/CalendarHeader';
import { PerpetualCalendar } from './components/PerpetualCalendar';
import { AgendaList } from './components/AgendaList';
import { AuthModal } from './components/AuthModal';
import { AppointmentModal } from './components/AppointmentModal';
import { ShareAgendaModal } from './components/ShareAgendaModal';
import { CSVModal } from './components/CSVModal';
import { GoogleCalendarModal } from './components/GoogleCalendarModal';
import { AndroidAppModal } from './components/AndroidAppModal';
import { AlarmSettingsModal } from './components/AlarmSettingsModal';
import { TeamContactsModal } from './components/TeamContactsModal';
import { InviteAccessModal } from './components/InviteAccessModal';
import { Toast } from './components/Toast';
import { BrandLogo } from './components/BrandLogo';
import { SplashScreen } from './components/SplashScreen';
import { WidgetView } from './components/WidgetView';
import { DeduplicationModal } from './components/DeduplicationModal';
import { ActiveAlarmBanner } from './components/ActiveAlarmBanner';
import { RemindersTab } from './components/RemindersTab';
import { HolidaysModal } from './components/HolidaysModal';
import { CommemorativeDatesModal } from './components/CommemorativeDatesModal';
import { ThemeColorModal } from './components/ThemeColorModal';
import { ClientesView } from './components/ClientesView';
import { VendasServicosView } from './components/VendasServicosView';
import { CobrancasView } from './components/CobrancasView';
import { ExpedienteView } from './components/ExpedienteView';
import { CompartilharLinksView } from './components/CompartilharLinksView';
import { initializeThemePalette, getActiveBackgroundColor } from './lib/themePalette';
import { OFFICIAL_APP_URL } from './lib/appConfig';
import {
  PerpetualHolidayConfig,
  getSavedPerpetualHolidayConfig
} from './lib/brazilianHolidays';
import {
  SavedCommemorativeEntry,
  getSavedCommemoratives
} from './lib/commemorativeDates';

import { UserProfile, Appointment, AgendaShare, CalendarViewType, FilterOptions, AppointmentStatus, CategoryType } from './types';
import { subscribeToAuthChanges, logoutUser, getCachedUserProfile } from './lib/auth';
import {
  subscribeToAppointments,
  addAppointment,
  updateAppointment,
  deleteAppointment,
  subscribeToSharedAgendas,
  getLocalAppointments,
  saveLocalAppointments,
  syncLocalToCloud,
  isSeedInitialized,
  markSeedInitialized,
  removeDuplicateAppointments
} from './lib/db';
import {
  normalizeTitleForDeduplication,
  countDuplicatesInAppointments
} from './lib/deduplication';
import { formatDateToISO, normalizeDateStr, parseISODate } from './lib/dateUtils';
import { getEffectiveStatus, isAppointmentScheduledInFuture } from './lib/colorUtils';
import {
  checkAppointmentsForAlarms,
  syncAlarmsWithServiceWorker,
  resetAlarmForAppointment,
  dismissNotificationForAppointment,
  triggerAppointmentAlarm,
  markAsAlarmed,
  updateAppIconBadge
} from './lib/alarmManager';
import { stopContinuousAlarm } from './lib/alarmSound';
import { syncBackgroundKeeperWithAppointments } from './lib/backgroundAlarmKeeper';
import {
  scheduleAppointmentInNativeBridge,
  cancelAppointmentInNativeBridge,
  stopNativeAlarmPlayback,
  initNativeAlarmListeners
} from './lib/nativeAlarmBridge';
import { downloadCompleteProjectHtml } from './lib/exportUtils';
import { Cloud, Lock, Calendar as CalendarIcon, Sparkles, WifiOff, RefreshCw, UserCheck, LayoutGrid, AlertCircle, X, ExternalLink, Bell, Clock, CheckCircle2, VolumeX } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => getCachedUserProfile());
  const [isGuestMode, setIsGuestMode] = useState<boolean>(() => !getCachedUserProfile());
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(formatDateToISO(new Date()));
  const [agendaScope, setAgendaScope] = useState<'day' | 'month' | 'all' | 'reminders'>('day');
  
  const [appointments, setAppointments] = useState<Appointment[]>(() => getLocalAppointments());
  const [sharedAgendas, setSharedAgendas] = useState<AgendaShare[]>([]);
  const [activeAgendaUid, setActiveAgendaUid] = useState<string | null>(null);

  const [calendarView, setCalendarView] = useState<CalendarViewType>(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search);
      const mode = p.get('mode')?.toLowerCase();
      if (mode === 'desk') return 'month';
      if (mode === 'simplificado' || mode === 'clean' || mode === 'agenda') return 'agenda';
      if (mode === 'reminders' || mode === 'lembretes') return 'reminders';
      if (mode === 'widget') return 'widget';
    }
    return 'month';
  });
  const [isWidgetMode, setIsWidgetMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search);
      return p.get('mode') === 'widget';
    }
    return false;
  });
  
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    searchTerm: '',
    category: 'all',
    status: 'all',
    onlyWithNotes: false
  });

  // Corporate Navigation State (Default to 'calendario' to keep Agenda HP front and center)
  const [activeNavSection, setActiveNavSection] = useState<CorporateNavSection>(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search);
      const section = p.get('section')?.toLowerCase();
      if (section === 'dashboard') return 'dashboard';
      if (section === 'mural') return 'mural';
      if (section === 'solicitacoes') return 'solicitacoes';
      if (section === 'clientes' || section === 'mensalistas') return 'clientes';
      if (section === 'vendas') return 'vendas';
      if (section === 'cobrancas') return 'cobrancas';
      if (section === 'expediente') return 'expediente';
      if (section === 'compartilhar') return 'compartilhar';
      if (section === 'tarefas') return 'tarefas';
      if (section === 'calendario') return 'calendario';
    }
    return 'calendario';
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'forgot'>('login');

  // Dynamic Theme state (persisted in LocalStorage, default to false / Light Mode)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('app_theme');
        if (saved === 'dark') return true;
        if (saved === 'light') return false;
      } catch {}
      return false; // Default to Light Mode matching user prints
    }
    return false;
  });

  const handleToggleTheme = (forceDark?: boolean) => {
    const next = typeof forceDark === 'boolean' ? forceDark : !isDarkMode;
    setIsDarkMode(next);
    if (typeof window !== 'undefined') {
      // Ativa suporte suave de transição de cores
      document.documentElement.classList.add('theme-transition');
      if (next) {
        document.documentElement.classList.add('dark');
        document.body.classList.add('dark');
        document.documentElement.setAttribute('data-theme', 'dark');
        try { localStorage.setItem('app_theme', 'dark'); } catch {}
      } else {
        document.documentElement.classList.remove('dark');
        document.body.classList.remove('dark');
        document.documentElement.setAttribute('data-theme', 'light');
        try { localStorage.setItem('app_theme', 'light'); } catch {}
      }
      setTimeout(() => {
        document.documentElement.classList.remove('theme-transition');
      }, 350);
    }
    showToast(next ? '🌙 Modo Escuro ativado' : '☀️ Modo Claro ativado', 'info');
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      initializeThemePalette();
      if (isDarkMode) {
        document.documentElement.classList.add('dark');
        document.body.classList.add('dark');
        document.documentElement.setAttribute('data-theme', 'dark');
        try { localStorage.setItem('app_theme', 'dark'); } catch {}
      } else {
        document.documentElement.classList.remove('dark');
        document.body.classList.remove('dark');
        document.documentElement.setAttribute('data-theme', 'light');
        try { localStorage.setItem('app_theme', 'light'); } catch {}
      }
    }
  }, [isDarkMode]);

  const handleClearCache = async () => {
    try {
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map((name) => caches.delete(name)));
      }
      showToast('Cache limpo com sucesso! Recarregando dados...', 'success');
      setTimeout(() => {
        window.location.reload();
      }, 800);
    } catch {
      showToast('Cache limpo localmente.', 'info');
    }
  };

  const headerMeta = useMemo(() => {
    switch (activeNavSection) {
      case 'mural':
        return { breadcrumb: 'PRINCIPAL / COMUNICAÇÕES INTERNAS', title: 'Mural de Avisos' };
      case 'dashboard':
        return { breadcrumb: 'PRINCIPAL / VISÃO GERAL', title: 'Dashboard Corporativo' };
      case 'solicitacoes':
        return { breadcrumb: 'PRINCIPAL / SERVIÇOS & EXPORTAÇÃO', title: 'Central de Solicitações' };
      case 'clientes':
        return { breadcrumb: 'GESTÃO COMERCIAL / CLIENTES', title: 'Gestão de Clientes' };
      case 'vendas':
        return { breadcrumb: 'GESTÃO COMERCIAL / VENDAS & SERVIÇOS', title: 'Vendas & Serviços' };
      case 'cobrancas':
        return { breadcrumb: 'GESTÃO COMERCIAL / COBRANÇAS', title: 'Central de Cobranças' };
      case 'expediente':
        return { breadcrumb: 'OPERACIONAL / HORÁRIOS', title: 'Expediente de Trabalho' };
      case 'compartilhar':
        return { breadcrumb: 'PRINCIPAL / ACESSO & COMPARTILHAMENTO', title: 'Links de Acesso' };
      case 'tarefas':
        return { breadcrumb: 'TAREFAS / GESTOR DE TAREFAS', title: 'Gestor de Tarefas' };
      case 'calendario':
      default:
        return { breadcrumb: 'PRINCIPAL / CALENDÁRIO', title: 'Calendário Perpétuo' };
    }
  }, [activeNavSection]);

  // Real-time dynamic clock state for live status synchronization (Pendente -> Em Andamento)
  const [currentTime, setCurrentTime] = useState<Date>(() => new Date());

  // Modal States
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isCSVModalOpen, setIsCSVModalOpen] = useState(false);
  const [isGoogleCalendarModalOpen, setIsGoogleCalendarModalOpen] = useState(false);
  const [isAndroidModalOpen, setIsAndroidModalOpen] = useState(false);
  const [androidModalTab, setAndroidModalTab] = useState<'app' | 'export' | 'windows' | 'widget' | 'backup'>('app');
  const [isAlarmModalOpen, setIsAlarmModalOpen] = useState(false);
  const [isTeamContactsModalOpen, setIsTeamContactsModalOpen] = useState(false);
  const [isApptModalOpen, setIsApptModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isDeduplicationModalOpen, setIsDeduplicationModalOpen] = useState(false);
  const [isHolidaysModalOpen, setIsHolidaysModalOpen] = useState(false);
  const [perpetualHolidayConfig, setPerpetualHolidayConfig] = useState<PerpetualHolidayConfig>(() =>
    getSavedPerpetualHolidayConfig()
  );
  const [isCommemorativesModalOpen, setIsCommemorativesModalOpen] = useState(false);
  const [savedCommemoratives, setSavedCommemoratives] = useState<SavedCommemorativeEntry[]>(() =>
    getSavedCommemoratives()
  );
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [customBgColor, setCustomBgColor] = useState<string>(() => getActiveBackgroundColor());
  const [activeAlarmAppts, setActiveAlarmAppts] = useState<Appointment[]>([]);
  const [dismissedBannerApptIds, setDismissedBannerApptIds] = useState<Set<string>>(() => new Set());
  const [dismissedDuplicateBanner, setDismissedDuplicateBanner] = useState(false);
  const [inviterName, setInviterName] = useState<string | null>(null);
  const [editingAppt, setEditingAppt] = useState<Appointment | null>(null);
  const [newApptDefaultCategory, setNewApptDefaultCategory] = useState<CategoryType>('trabalho_projeto');
  const [newApptDefaultAlarm, setNewApptDefaultAlarm] = useState<boolean>(true);

  const handleCreateReminderFromCommemorative = async (
    title: string,
    dateStr: string,
    notes: string
  ) => {
    const normDate = normalizeDateStr(dateStr);
    const exists = appointments.some(
      (a) =>
        normalizeDateStr(a.date) === normDate &&
        normalizeTitleForDeduplication(a.title) === normalizeTitleForDeduplication(title)
    );
    if (exists) {
      showToast('Este lembrete comemorativo já existe na sua agenda para esta data.', 'info');
      return;
    }
    await handleSaveAppointment({
      title,
      date: normDate,
      time: '08:00',
      category: 'lembrete',
      status: 'pending',
      notes,
      alarmEnabled: true,
      persistentNotification: true
    });
  };

  const handleImportHolidays = (newHolidays: Appointment[]) => {
    setAppointments((prev) => {
      const existingKeys = new Set(prev.map((a) => `${a.date}_${normalizeTitleForDeduplication(a.title)}`));
      const filteredNew = newHolidays.filter(
        (h) => !existingKeys.has(`${h.date}_${normalizeTitleForDeduplication(h.title)}`)
      );
      const updated = [...prev, ...filteredNew];
      saveLocalAppointments(updated);
      return updated;
    });
    showToast(`${newHolidays.length} feriados integrados à agenda com sucesso!`, 'success');
  };

  // Compute duplicate count across all appointments
  const duplicateCount = useMemo(() => {
    return countDuplicatesInAppointments(appointments);
  }, [appointments]);

  const handleExportIndexHtml = async () => {
    showToast('Iniciando exportação do projeto index.html...', 'info');
    await downloadCompleteProjectHtml(
      () => {
        showToast('Projeto Completo baixado com sucesso como index.html!', 'success');
      },
      () => {
        showToast('Abrindo painel de exportação direta do index.html...', 'info');
        setAndroidModalTab('export');
        setIsAndroidModalOpen(true);
      }
    );
  };

  const handledLaunchActionRef = useRef(false);
  const appointmentsRef = useRef<Appointment[]>(appointments);
  useEffect(() => {
    appointmentsRef.current = appointments;
  }, [appointments]);

  const dismissedBannerRef = useRef<Set<string>>(dismissedBannerApptIds);
  useEffect(() => {
    dismissedBannerRef.current = dismissedBannerApptIds;
  }, [dismissedBannerApptIds]);

  // Attach native Capacitor notification listeners once on mount
  useEffect(() => {
    initNativeAlarmListeners({
      onNotificationReceived: (apptId, alarmType) => {
        if (!apptId) return;
        const match = appointmentsRef.current.find((a) => a.id === apptId);
        if (match && match.status !== 'completed' && match.status !== 'cancelled' && match.alarmEnabled !== false) {
          showToast(`🔔 Alarme: ${match.title} (${match.time || 'Agora'})`, 'info');
          setActiveAlarmAppts((prev) => (prev.some((a) => a.id === match.id) ? prev : [...prev, match]));
          triggerAppointmentAlarm(match, alarmType || 'exact', { skipNotification: true });
        }
      },
      onActionInProgress: (apptId) => {
        handleToggleStatus(apptId, 'in_progress');
      },
      onActionCompleted: (apptId) => {
        handleToggleStatus(apptId, 'completed');
      },
      onActionSnoozed: (apptId, minutes = 5) => {
        stopContinuousAlarm();
        setActiveAlarmAppts((prev) => prev.filter((a) => a.id !== apptId));
        showToast(`⏱️ Alarme adiado por ${minutes} minuto(s) no despertador nativo.`, 'info');
      },
      onActionStopped: (apptId) => {
        stopContinuousAlarm();
        if (apptId) {
          setActiveAlarmAppts((prev) => prev.filter((a) => a.id !== apptId));
        }
      },
      onOpenAppointment: (apptId, dateStr) => {
        if (dateStr) {
          handleSelectDate(dateStr);
          setAgendaScope('day');
        }
        if (apptId) {
          const match = appointmentsRef.current.find((a) => a.id === apptId);
          if (match && match.status !== 'completed' && match.status !== 'cancelled' && match.alarmEnabled !== false) {
            setActiveAlarmAppts((prev) => (prev.some((a) => a.id === match.id) ? prev : [...prev, match]));
            triggerAppointmentAlarm(match, 'exact', { skipNotification: true });
          }
        }
      }
    });
  }, []);

  // Check URL parameters on mount for WhatsApp invite link or notification action (?action=in_progress|completed&apptId=...)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const isInviteParam = params.get('convite') || params.get('invite') || params.get('compartilhar');
      const inviterParam = params.get('por') || params.get('from') || params.get('inviter');

      if (isInviteParam) {
        setInviterName(inviterParam ? decodeURIComponent(inviterParam) : 'HLIOIMPORT');
        setIsInviteModalOpen(true);
      }

      const actionParam = params.get('action');
      const apptIdParam = params.get('apptId');
      const dateParam = params.get('date');
      if (dateParam) {
        const norm = normalizeDateStr(dateParam);
        setSelectedDateStr(norm);
        const parsed = parseISODate(norm);
        setCurrentDate(parsed);
      }
      if ((actionParam === 'in_progress' || actionParam === 'completed') && apptIdParam && !handledLaunchActionRef.current) {
        handledLaunchActionRef.current = true;
        handleToggleStatus(apptIdParam, actionParam);
        try {
          window.history.replaceState({}, '', window.location.pathname);
        } catch {}
      }
    }
  }, []);

  // Opening Logo Splash Screen state (disabled by default for instant clean startup)
  const [showSplash, setShowSplash] = useState<boolean>(false);

  const handleSplashFinish = () => {
    setShowSplash(false);
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem('splash_viewed', 'true');
      } catch {}
    }
  };

  // PWA Install Prompt State
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // Toast State
  const [toast, setToast] = useState<{ message: string | null; type?: 'success' | 'error' | 'info' }>({ message: null });

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
  };

  // Seed sample local data ONLY once on first initial visit in guest mode
  useEffect(() => {
    if (!isSeedInitialized() && !currentUser) {
      markSeedInitialized();
      const localData = getLocalAppointments();
      if (localData.length === 0) {
        const today = new Date();
        const todayIso = formatDateToISO(today);
        
        const seed: Appointment[] = [
          {
            id: 'local_sample_1',
            userId: '',
            userEmail: '',
            title: 'Reunião de Alinhamento Semanal',
            date: todayIso,
            time: '09:00',
            durationMinutes: 60,
            category: 'reuniao',
            status: 'pending',
            notes: 'Apresentar metas do mês e revisar compromissos agendados.',
            createdAt: Date.now(),
            updatedAt: Date.now()
          },
          {
            id: 'local_sample_2',
            userId: '',
            userEmail: '',
            title: 'Acompanhamento do Projeto Principal',
            date: todayIso,
            time: '14:30',
            category: 'trabalho',
            status: 'in_progress',
            notes: 'Sincronização da agenda individual segura na nuvem.',
            createdAt: Date.now(),
            updatedAt: Date.now()
          }
        ];
        saveLocalAppointments(seed);
        if (isGuestMode) {
          setAppointments(seed);
        }
      }
    } else if (!currentUser && isGuestMode) {
      setAppointments(getLocalAppointments());
    }
  }, [currentUser, isGuestMode]);

  // Online/Offline status listeners & auto-sync
  useEffect(() => {
    const checkRealConnectivity = async () => {
      const isActuallyOnline =
        typeof navigator !== 'undefined' ? navigator.onLine !== false : true;

      setIsOnline((prev) => {
        if (prev !== isActuallyOnline) {
          if (isActuallyOnline) {
            showToast('Conexão restabelecida! Sincronizando dados com a nuvem...', 'info');
            if (currentUser) {
              syncLocalToCloud(currentUser.uid, currentUser.email).then((synced) => {
                if (synced > 0) {
                  showToast(`Sincronizados ${synced} compromisso(s) criados offline!`, 'success');
                }
              }).catch(() => {});
            }
          } else {
            showToast('Você está offline. Compromissos salvos localmente no aparelho.', 'info');
          }
        }
        return isActuallyOnline;
      });
      return isActuallyOnline;
    };

    // Run instant connectivity check on mount
    checkRealConnectivity();

    // Check periodically every 3.5 seconds so status is recognized automatically without page reload
    const pingInterval = setInterval(checkRealConnectivity, 3500);

    const handleOnline = () => {
      setIsOnline(true);
      showToast('Conexão restabelecida! Sincronizando dados com a nuvem...', 'info');
      if (currentUser) {
        syncLocalToCloud(currentUser.uid, currentUser.email).catch(() => {});
      }
      checkRealConnectivity();
    };

    const handleOffline = () => {
      setIsOnline(false);
      showToast('Você está offline. Compromissos salvos localmente no aparelho.', 'info');
    };

    const handleVisibility = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        checkRealConnectivity();
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    document.addEventListener('visibilitychange', handleVisibility);

    // Listen to messages from Service Worker (single unified listener to avoid duplicate actions/echo)
    const handleSwMessage = (event: MessageEvent) => {
      const msg = event.data;
      if (!msg) return;

      if (msg.type === 'APPOINTMENT_STATUS_UPDATE' && msg.apptId) {
        handleToggleStatus(msg.apptId, msg.status || 'in_progress');
      } else if (msg.type === 'STOP_ALARM_SOUND') {
        stopContinuousAlarm();
      } else if (msg.type === 'NAVIGATE_TO_APPOINTMENT' && msg.date) {
        handleSelectDate(msg.date);
        setAgendaScope('day');
      } else if (msg.type === 'TRIGGER_ALARM_NOW' && msg.appt) {
        const appt = msg.appt;
        if (!appt.id?.startsWith('local_sample_')) {
          const normD = normalizeDateStr(appt.date || '');
          const alarmType = msg.alarmType === 'reminder' ? 'reminder' : 'exact';
          if (alarmType === 'reminder' && (msg.remMin || appt.reminderMinutes)) {
            const rMin = msg.remMin || appt.reminderMinutes;
            markAsAlarmed(`${appt.id}_rem_${normD}_${appt.time || '00:00'}_${rMin}`);
          } else {
            markAsAlarmed(`${appt.id}_exact_${normD}_${appt.time || '00:00'}`);
          }
          showToast(`🔔 Alarme: ${appt.title} (${appt.time || 'Agora'})`, 'info');
          setActiveAlarmAppts((prev) => {
            if (prev.some((a) => a.id === appt.id)) return prev;
            return [...prev, appt];
          });
          // skipNotification: true because sw.js ALREADY displayed the OS notification!
          triggerAppointmentAlarm(appt, alarmType, { skipNotification: true });
        }
      }
    };

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleSwMessage);
    }

    return () => {
      clearInterval(pingInterval);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleVisibility);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleSwMessage);
      }
    };
  }, [currentUser]);

  // Auto-sync local user-created offline items
  useEffect(() => {
    if (currentUser && isOnline) {
      syncLocalToCloud(currentUser.uid, currentUser.email).then((synced) => {
        if (synced > 0) {
          showToast(`Sincronizados ${synced} compromisso(s) offline com sua conta!`, 'success');
        }
      });
    }
  }, [currentUser, isOnline]);

  // Auth Subscription
  useEffect(() => {
    const unsubAuth = subscribeToAuthChanges((user) => {
      setCurrentUser(user);
      if (user) {
        setIsGuestMode(false);
      } else {
        setActiveAgendaUid(null);
      }
    });
    return () => unsubAuth();
  }, []);

  // Shared Agendas Listener
  useEffect(() => {
    if (currentUser) {
      const unsubShares = subscribeToSharedAgendas(currentUser.email, currentUser.uid, (shares) => {
        setSharedAgendas(shares);
      });
      return () => unsubShares();
    } else {
      setSharedAgendas([]);
    }
  }, [currentUser]);

  // Appointments Listener
  useEffect(() => {
    if (!currentUser && isGuestMode) {
      setAppointments(getLocalAppointments());
      return;
    }

    if (!currentUser) return;

    const unsubAppts = subscribeToAppointments(
      currentUser.uid,
      currentUser.email,
      activeAgendaUid,
      (data) => {
        setAppointments(data);
      },
      (err) => {
        if (isOnline) {
          showToast('Sincronização em segundo plano. Exibindo dados locais seguros.', 'info');
        }
      }
    );
    return () => unsubAppts();
  }, [currentUser, activeAgendaUid, isGuestMode]);

  // Alarms & Sound Bip Real-Time Checker Loop
  useEffect(() => {
    // 1. Sync alarms with Service Worker and background audio keeper
    syncAlarmsWithServiceWorker(appointments);
    syncBackgroundKeeperWithAppointments(appointments, (appt) => {
      showToast(`🔔 Alarme: ${appt.title} (${appt.time || 'Agora'})`, 'info');
      setActiveAlarmAppts((prev) => {
        if (prev.some((a) => a.id === appt.id)) return prev;
        return [...prev, appt];
      });
    });

    const runAlarmCheck = () => {
      const now = new Date();
      setCurrentTime(now);

      // Check alarms that should fire
      checkAppointmentsForAlarms(appointments, (appt) => {
        if (appt.id?.startsWith('local_sample_')) return;
        showToast(`🔔 Alarme: ${appt.title} (${appt.time || 'Agora'})`, 'info');
        setActiveAlarmAppts((prev) => {
          if (prev.some((a) => a.id === appt.id)) return prev;
          return [...prev, appt];
        });
      });

      // Keep activeAlarmAppts synchronized with edited/completed/deleted appointments
      const apptsMap = new Map(appointments.map((item) => [item.id, item]));
      const todayIso = formatDateToISO(now);
      const nowMin = now.getHours() * 60 + now.getMinutes();

      // Detect active appointments (BOTH Pendente AND Em Andamento!) from today that are at or past time
      const currentDue = appointments.filter((a) => {
        if (a.id?.startsWith('local_sample_')) return false;
        if (dismissedBannerRef.current.has(a.id)) return false;
        const eff = getEffectiveStatus(a, now);
        if (
          a.alarmEnabled === false ||
          eff === 'cancelled' ||
          eff === 'completed'
        ) {
          return false;
        }
        if (normalizeDateStr(a.date) !== todayIso) return false;
        if (!a.time) return false;
        const [hh, mm] = a.time.split(':').map(Number);
        if (isNaN(hh) || isNaN(mm)) return false;
        const targetMin = hh * 60 + mm;
        // Keep active on banner/floating card until marked Concluído (Green) or deleted
        return nowMin >= targetMin;
      });

      setActiveAlarmAppts((prev) => {
        const syncedPrev = prev
          .map((p) => apptsMap.get(p.id))
          .filter((item): item is Appointment => {
            if (!item) return false;
            if (dismissedBannerRef.current.has(item.id)) return false;
            const eff = getEffectiveStatus(item, now);
            return item.alarmEnabled !== false && eff !== 'cancelled' && eff !== 'completed';
          });
        const existingIds = new Set(syncedPrev.map((p) => p.id));
        const additions = currentDue.filter((c) => !existingIds.has(c.id));
        return [...syncedPrev, ...additions];
      });
    };

    // 2. Continuous interval check every 5 seconds for live status and alarms
    const interval = setInterval(runAlarmCheck, 5000);

    // Initial instant check on mount / appointments change
    runAlarmCheck();

    // Instant check when user unlocks phone or screen wakes up from sleep (debounced to prevent echo)
    let wakeTimeout: any = null;
    const handleWake = () => {
      if (wakeTimeout) clearTimeout(wakeTimeout);
      wakeTimeout = setTimeout(() => {
        runAlarmCheck();
      }, 150);
    };

    document.addEventListener('visibilitychange', handleWake);
    window.addEventListener('focus', handleWake);

    return () => {
      clearInterval(interval);
      if (wakeTimeout) clearTimeout(wakeTimeout);
      document.removeEventListener('visibilitychange', handleWake);
      window.removeEventListener('focus', handleWake);
    };
  }, [appointments]);

  const handlePrevMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDateStr(formatDateToISO(today));
  };

  const handleYearChange = (year: number) => {
    setCurrentDate((prev) => new Date(year, prev.getMonth(), 1));
  };

  const handleMonthChange = (month: number) => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), month, 1));
  };

  const handleOpenNewAppointment = (dateStr?: string) => {
    const normDate = dateStr ? normalizeDateStr(dateStr) : selectedDateStr;
    setSelectedDateStr(normDate);
    setEditingAppt(null);
    setNewApptDefaultCategory('trabalho_projeto');
    setNewApptDefaultAlarm(true);
    setIsApptModalOpen(true);
  };

  const handleOpenNewAlarm = (dateStr?: string) => {
    const normDate = dateStr ? normalizeDateStr(dateStr) : selectedDateStr;
    setSelectedDateStr(normDate);
    setEditingAppt(null);
    setNewApptDefaultCategory('lembrete');
    setNewApptDefaultAlarm(true);
    setIsApptModalOpen(true);
  };

  const handleEditAppointment = (appt: Appointment) => {
    setEditingAppt(appt);
    setIsApptModalOpen(true);
  };

  const handleSelectDate = (dateStr: string) => {
    const norm = normalizeDateStr(dateStr);
    setSelectedDateStr(norm);
    const parsed = parseISODate(norm);
    if (parsed.getMonth() !== currentDate.getMonth() || parsed.getFullYear() !== currentDate.getFullYear()) {
      setCurrentDate(parsed);
    }
  };

  const handleSaveAppointment = async (
    apptData: Omit<Appointment, 'id' | 'userId' | 'userEmail' | 'createdAt' | 'updatedAt'>,
    explicitEditId?: string
  ) => {
    // Only treat as edit if explicitEditId is provided OR isApptModalOpen is true and editingAppt is set
    const isEdit = Boolean(
      (explicitEditId && explicitEditId.trim() !== '') ||
      (isApptModalOpen && editingAppt && editingAppt.id && editingAppt.id.trim() !== '')
    );
    const targetEditId = explicitEditId || (isEdit && editingAppt ? editingAppt.id : '');

    try {
      const normalizedDate = normalizeDateStr(apptData.date);
      const sanitizedApptData = {
        ...apptData,
        date: normalizedDate
      };

      if (isEdit && targetEditId) {
        // Reset alarm keys (local + Service Worker) and un-dismiss visual banner so edited/reused alarm rings reliably!
        resetAlarmForAppointment(targetEditId);
        setDismissedBannerApptIds((prev) => {
          if (!prev.has(targetEditId)) return prev;
          const next = new Set(prev);
          next.delete(targetEditId);
          return next;
        });

        // Re-arm completed appointments back to 'pending' when saved with alarm enabled;
        // preserve 'pending' or 'in_progress' (Amarelo) as chosen by user.
        if (sanitizedApptData.alarmEnabled !== false && sanitizedApptData.status === 'completed') {
          sanitizedApptData.status = 'pending';
        }

        // Non-blocking update with instant local sync
        await updateAppointment(targetEditId, currentUser?.uid || '', sanitizedApptData);
        const existingAppt = appointments.find((a) => a.id === targetEditId);
        const updatedTargetAppt: Appointment = {
          ...(existingAppt || {
            id: targetEditId,
            userId: currentUser?.uid || '',
            userEmail: currentUser?.email || '',
            createdAt: Date.now()
          }),
          ...sanitizedApptData,
          updatedAt: Date.now()
        };
        const updatedList = appointments.map((a) => (a.id === targetEditId ? updatedTargetAppt : a));
        setAppointments(updatedList);
        syncAlarmsWithServiceWorker(updatedList);
        if (
          updatedTargetAppt.alarmEnabled !== false &&
          updatedTargetAppt.status !== 'completed' &&
          updatedTargetAppt.status !== 'cancelled'
        ) {
          scheduleAppointmentInNativeBridge(updatedTargetAppt).catch(() => {});
          setTimeout(() => {
            checkAppointmentsForAlarms(updatedList, (appt) => {
              if (appt.id?.startsWith('local_sample_')) return;
              showToast(`🔔 Alarme: ${appt.title} (${appt.time || 'Agora'})`, 'info');
              setActiveAlarmAppts((prev) => (prev.some((a) => a.id === appt.id) ? prev : [...prev, appt]));
            });
          }, 150);
        } else {
          cancelAppointmentInNativeBridge(targetEditId).catch(() => {});
        }
        showToast('Atualizado com sucesso! Alarme rearmado.');
      } else {
        const newId = await addAppointment(
          currentUser?.uid || '',
          currentUser?.email || 'convidado@local',
          sanitizedApptData
        );
        resetAlarmForAppointment(newId);
        const newAppt: Appointment = {
          id: newId,
          ...sanitizedApptData,
          userId: currentUser?.uid || '',
          userEmail: currentUser?.email || '',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          status: sanitizedApptData.status || 'pending',
          category: sanitizedApptData.category || 'lembrete'
        };
        // Instantly save to state and ensure local cache holds it
        const nextList = [...appointments.filter((a) => a.id !== newId), newAppt];
        setAppointments(nextList);
        saveLocalAppointments(nextList);
        syncAlarmsWithServiceWorker(nextList);
        if (
          newAppt.alarmEnabled !== false &&
          newAppt.status !== 'completed' &&
          newAppt.status !== 'cancelled'
        ) {
          scheduleAppointmentInNativeBridge(newAppt).catch(() => {});
          setTimeout(() => {
            checkAppointmentsForAlarms(nextList, (appt) => {
              if (appt.id?.startsWith('local_sample_')) return;
              showToast(`🔔 Alarme: ${appt.title} (${appt.time || 'Agora'})`, 'info');
              setActiveAlarmAppts((prev) => (prev.some((a) => a.id === appt.id) ? prev : [...prev, appt]));
            });
          }, 150);
        }
        showToast(
          sanitizedApptData.category === 'lembrete' || sanitizedApptData.category === 'alarme' || sanitizedApptData.alarmEnabled
            ? '🔔 Alarme / Lembrete salvo com sucesso!'
            : 'Compromisso salvo com sucesso!'
        );
      }

      setEditingAppt(null);
      setSelectedDateStr(normalizedDate);
      const parsedDate = parseISODate(normalizedDate);
      if (parsedDate.getMonth() !== currentDate.getMonth() || parsedDate.getFullYear() !== currentDate.getFullYear()) {
        setCurrentDate(parsedDate);
      }
    } catch (err: any) {
      console.error('Error saving appointment/reminder:', err);
      if (!isEdit) {
        const fallbackId = 'local_' + Date.now();
        const fallbackItem: Appointment = {
          id: fallbackId,
          ...apptData,
          date: normalizeDateStr(apptData.date),
          userId: currentUser?.uid || '',
          userEmail: currentUser?.email || '',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          status: apptData.status || 'pending',
          category: apptData.category || 'lembrete'
        };
        saveLocalAppointments([...getLocalAppointments(), fallbackItem]);
        setAppointments((prev) => [...prev.filter((a) => a.id !== fallbackId), fallbackItem]);
        showToast('Salvo no dispositivo com sucesso!', 'success');
      } else {
        showToast('Erro ao atualizar.', 'error');
      }
      setEditingAppt(null);
    }
  };

  const handleDeleteAppointment = async (id: string) => {
    // Cancel any scheduled native/SW alarms immediately
    dismissNotificationForAppointment(id).catch(() => {});
    cancelAppointmentInNativeBridge(id).catch(() => {});

    // Optimistic removal from state immediately
    setAppointments((prev) => prev.filter((a) => a.id !== id));
    try {
      await deleteAppointment(id, currentUser?.uid || '');
      showToast('Compromisso excluído.');
    } catch (err) {
      console.error(err);
      showToast('Erro ao excluir compromisso.', 'error');
      if (isGuestMode || !currentUser) {
        setAppointments(getLocalAppointments());
      }
    }
  };

  const handleToggleStatus = async (id: string, newStatus: AppointmentStatus) => {
    // Only permanently cancel/dismiss notifications when Completed (Green) or Cancelled (Red).
    // Moving to 'in_progress' (Yellow) stops only the current ringing burst, keeping the alarm armed!
    if (newStatus === 'completed' || newStatus === 'cancelled') {
      dismissNotificationForAppointment(id).catch(() => {});
      cancelAppointmentInNativeBridge(id).catch(() => {});
      setActiveAlarmAppts((prev) => prev.filter((a) => a.id !== id));
    } else if (newStatus === 'in_progress') {
      stopContinuousAlarm();
      stopNativeAlarmPlayback(id).catch(() => {});
      setActiveAlarmAppts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: 'in_progress', updatedAt: Date.now() } : a))
      );
    }

    const updatedList = appointmentsRef.current.map((a) =>
      a.id === id ? { ...a, status: newStatus, updatedAt: Date.now() } : a
    );
    const updatedTarget = updatedList.find((a) => a.id === id);

    // Optimistic toggle in state immediately
    setAppointments(updatedList);
    syncAlarmsWithServiceWorker(updatedList);

    if (
      updatedTarget &&
      (newStatus === 'in_progress' || newStatus === 'pending') &&
      updatedTarget.alarmEnabled !== false
    ) {
      scheduleAppointmentInNativeBridge(updatedTarget, true).catch(() => {});
    }

    try {
      await updateAppointment(id, currentUser?.uid || '', { status: newStatus });
      const statusLabels: Record<AppointmentStatus, string> = {
        cancelled: 'Cancelado (Vermelho - Alarme desativado)',
        completed: 'Concluído (Verde - Alarme finalizado)',
        in_progress: 'Em Andamento (Amarelo - Alarme segue ativo até Concluir ou Excluir)',
        pending: 'Pendente (Roxo - Alarme ativo)'
      };
      showToast(`Status: ${statusLabels[newStatus] || newStatus}`, newStatus === 'in_progress' ? 'info' : 'success');
    } catch (err) {
      console.error(err);
      showToast('Erro ao atualizar status.', 'error');
    }
  };

  const handleMarkInProgressFromBanner = (id: string) => {
    handleToggleStatus(id, 'in_progress');
  };

  const handleMarkCompletedFromBanner = (id: string) => {
    handleToggleStatus(id, 'completed');
  };

  const handleDismissAlarmBanner = (id: string) => {
    stopContinuousAlarm();
    stopNativeAlarmPlayback(id).catch(() => {});
    setDismissedBannerApptIds((prev) => new Set([...prev, id]));
    setActiveAlarmAppts((prev) => prev.filter((a) => a.id !== id));
    showToast('Aviso ocultado da tela. O alarme continua ativo até Concluir ou Excluir.', 'info');
  };

  const handleCleanDuplicates = async () => {
    try {
      const { uniqueList, duplicatesRemoved } = await removeDuplicateAppointments(
        currentUser?.uid,
        appointments
      );
      setAppointments(uniqueList);
      if (duplicatesRemoved > 0) {
        showToast(
          `🎉 ${duplicatesRemoved} compromisso(s) duplicado(s) unificado(s)! Todas as anotações foram preservadas.`,
          'success'
        );
      } else {
        showToast('Nenhum compromisso duplicado encontrado. Sua agenda está 100% organizada!', 'info');
      }
    } catch (err: any) {
      console.error('Erro ao limpar duplicados:', err);
      showToast('Erro ao unificar compromissos duplicados.', 'error');
    }
  };

  const handleImportWithDeduplication = async (
    importedAppts: Partial<Appointment>[]
  ) => {
    if (!importedAppts || importedAppts.length === 0) return;

    let added = 0;
    let updated = 0;
    let skipped = 0;

    // Build lookup from current appointments using robust normalization
    const existingMap = new Map<string, Appointment>();
    for (const appt of appointments) {
      const key = `${normalizeDateStr(appt.date)}___${normalizeTitleForDeduplication(appt.title)}`;
      existingMap.set(key, appt);
    }

    for (const item of importedAppts) {
      const dateStr = item.date ? normalizeDateStr(item.date) : formatDateToISO(new Date());
      const itemTime = item.time || '';
      const rawTitle = (item.title || 'Compromisso').trim();
      const key = `${dateStr}___${normalizeTitleForDeduplication(rawTitle)}`;
      const isFuture = isAppointmentScheduledInFuture({ date: dateStr, time: itemTime });
      const resolvedStatus: AppointmentStatus =
        item.status === 'completed' || item.status === 'cancelled'
          ? item.status
          : isFuture
          ? 'pending'
          : item.status || 'pending';

      const existing = existingMap.get(key);

      if (existing) {
        const newNotes = (item.notes || '').trim();
        const curNotes = (existing.notes || '').trim();
        const hasNewNotes = newNotes && !curNotes.includes(newNotes);
        const hasNewTime = !existing.time && itemTime;

        if (hasNewNotes || hasNewTime) {
          const mergedNotes = curNotes && newNotes ? `${curNotes}\n${newNotes}` : newNotes || curNotes;
          await updateAppointment(existing.id, currentUser?.uid || '', {
            ...(hasNewNotes ? { notes: mergedNotes } : {}),
            ...(hasNewTime
              ? {
                  time: itemTime,
                  alarmEnabled: item.alarmEnabled !== false,
                  persistentNotification: item.persistentNotification !== false
                }
              : {})
          });
          existing.notes = mergedNotes;
          if (hasNewTime) {
            existing.time = itemTime;
            existing.alarmEnabled = item.alarmEnabled !== false;
            existing.persistentNotification = item.persistentNotification !== false;
          }
          updated++;
        } else {
          skipped++;
        }
      } else {
        const shouldAlarm = item.alarmEnabled !== false && Boolean(itemTime);
        const shouldPersist = item.persistentNotification !== false;
        const newId = await addAppointment(
          currentUser?.uid || '',
          currentUser?.email || 'convidado@local',
          {
            title: rawTitle,
            date: dateStr,
            time: itemTime,
            category: item.category || 'outro',
            status: resolvedStatus,
            notes: item.notes || '',
            alarmEnabled: shouldAlarm,
            persistentNotification: shouldPersist
          }
        );
        const newAppt: Appointment = {
          id: newId,
          title: rawTitle,
          date: dateStr,
          time: itemTime,
          category: item.category || 'outro',
          status: resolvedStatus,
          notes: item.notes || '',
          alarmEnabled: shouldAlarm,
          persistentNotification: shouldPersist,
          userId: currentUser?.uid || '',
          userEmail: currentUser?.email || '',
          createdAt: Date.now(),
          updatedAt: Date.now()
        };
        existingMap.set(key, newAppt);
        added++;
      }
    }

    // Run final auto-consolidation to guarantee zero remaining duplicates
    const { uniqueList } = await removeDuplicateAppointments(
      currentUser?.uid,
      getLocalAppointments()
    );
    setAppointments(uniqueList);

    showToast(
      `Sincronização concluída: ${added} novos adicionados, ${updated} anotações mescladas${skipped > 0 ? `, ${skipped} duplicados evitados` : ''}!`,
      'success'
    );
  };

  const handleImportCSVAppointments = async (
    newAppts: Omit<Appointment, 'id' | 'userId' | 'userEmail' | 'createdAt' | 'updatedAt'>[]
  ) => {
    await handleImportWithDeduplication(newAppts);
  };

  const handleLogout = async () => {
    // 1. Immediately reset state synchronously so UI reflects logout in 0ms
    setCurrentUser(null);
    setIsGuestMode(true);
    setActiveAgendaUid(null);
    setIsDrawerOpen(false);
    setIsAuthModalOpen(false);
    setAppointments(getLocalAppointments());

    // 2. Clear remote tokens and Firebase authentication
    try {
      await logoutUser();
    } catch (e) {
      console.warn('Logout error', e);
    }

    showToast('Você saiu da sua conta.');
  };

  const remindersCount = useMemo(() => {
    return appointments.filter((a) => {
      const isExplicitReminder =
        a.category === 'lembrete' ||
        a.category === 'lembretes' ||
        a.category === 'alarme' ||
        a.category === 'alarm' ||
        a.category === 'geral_lembrete';
      const hasAlarm = a.alarmEnabled !== false && Boolean(a.time);
      return (isExplicitReminder || hasAlarm) && a.status !== 'completed' && a.status !== 'cancelled';
    }).length;
  }, [appointments]);

  // Split pinned top banner alarms vs floating ("Simples / Flutuante") alarms & icon alerts
  const pinnedBannerAlarms = useMemo(
    () => activeAlarmAppts.filter((a) => a.persistentNotification !== false),
    [activeAlarmAppts]
  );

  const floatingDueAlarms = useMemo(
    () => activeAlarmAppts.filter((a) => a.persistentNotification === false),
    [activeAlarmAppts]
  );

  const bellAlertItems = useMemo(() => {
    const map = new Map<string, Appointment>();
    activeAlarmAppts.forEach((a) => {
      if (!a.id?.startsWith('local_sample_')) {
        map.set(a.id, a);
      }
    });
    appointments.forEach((a) => {
      if (a.id?.startsWith('local_sample_')) return;
      const eff = getEffectiveStatus(a, currentTime);
      if (
        a.alarmEnabled !== false &&
        a.persistentNotification === false &&
        eff !== 'completed' &&
        eff !== 'cancelled' &&
        Boolean(a.time)
      ) {
        map.set(a.id, a);
      }
    });
    return Array.from(map.values()).sort((a, b) =>
      `${normalizeDateStr(a.date)}T${a.time || '00:00'}`.localeCompare(
        `${normalizeDateStr(b.date)}T${b.time || '00:00'}`
      )
    );
  }, [activeAlarmAppts, appointments, currentTime]);

  useEffect(() => {
    updateAppIconBadge(bellAlertItems.length);
  }, [bellAlertItems.length]);

  const handleOpenReminders = () => {
    setCalendarView('reminders');
    setAgendaScope('reminders');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSnoozeReminder = async (id: string, minutesToAdd: number) => {
    const target = appointments.find((a) => a.id === id);
    if (!target) return;

    let targetTime = target.time || '09:00';
    const [hh, mm] = targetTime.split(':').map(Number);
    const totalMinutes = (isNaN(hh) ? 9 : hh) * 60 + (isNaN(mm) ? 0 : mm) + minutesToAdd;
    const newH = Math.floor(totalMinutes / 60) % 24;
    const newM = totalMinutes % 60;
    const newTimeStr = `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;

    resetAlarmForAppointment(id);
    await updateAppointment(id, currentUser?.uid || '', {
      time: newTimeStr,
      status: 'pending',
      alarmEnabled: true
    });

    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, time: newTimeStr, status: 'pending', alarmEnabled: true } : a))
    );

    showToast(`⏰ Lembrete adiado em ${minutesToAdd} min (novo horário: ${newTimeStr})!`, 'info');
  };

  const filteredAppointments = useMemo(() => {
    const normSelected = normalizeDateStr(selectedDateStr);
    const currYear = currentDate.getFullYear();
    const currMonth = currentDate.getMonth();

    return appointments.filter((appt) => {
      const normApptDate = normalizeDateStr(appt.date);

      if (agendaScope === 'reminders') {
        const isExplicitReminder = appt.category === 'lembrete' || appt.category === 'lembretes';
        const hasAlarm = appt.alarmEnabled !== false && Boolean(appt.time);
        return isExplicitReminder || hasAlarm;
      }
      
      const matchesSearch =
        filterOptions.searchTerm === '' ||
        appt.title.toLowerCase().includes(filterOptions.searchTerm.toLowerCase()) ||
        (appt.notes && appt.notes.toLowerCase().includes(filterOptions.searchTerm.toLowerCase()));

      const matchesCategory =
        filterOptions.category === 'all' || appt.category === filterOptions.category;

      const effectiveStatus = getEffectiveStatus(appt, currentTime);
      const matchesStatus =
        filterOptions.status === 'all' ||
        appt.status === filterOptions.status ||
        effectiveStatus === filterOptions.status;

      const matchesNotes =
        !filterOptions.onlyWithNotes || Boolean(appt.notes && appt.notes.trim().length > 0);

      if (!matchesSearch || !matchesCategory || !matchesStatus || !matchesNotes) {
        return false;
      }

      // If user is searching or in agenda mode
      if (filterOptions.searchTerm.trim() !== '' || calendarView === 'agenda') {
        if (agendaScope === 'day') {
          return normApptDate === normSelected;
        }
        if (agendaScope === 'month') {
          const apptD = parseISODate(normApptDate);
          return apptD.getFullYear() === currYear && apptD.getMonth() === currMonth;
        }
        return true;
      }

      // In month view
      if (agendaScope === 'month') {
        const apptD = parseISODate(normApptDate);
        return apptD.getFullYear() === currYear && apptD.getMonth() === currMonth;
      }
      if (agendaScope === 'all') {
        return true;
      }

      return normApptDate === normSelected;
    });
  }, [appointments, selectedDateStr, currentDate, calendarView, filterOptions, agendaScope, currentTime]);

  if (isWidgetMode) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
        <WidgetView
          appointments={appointments}
          currentTime={currentTime}
          onOpenFullApp={() => setIsWidgetMode(false)}
          onOpenNewModal={(dateStr) => handleOpenNewAppointment(dateStr || selectedDateStr)}
          onEditAppointment={handleEditAppointment}
          onToggleStatus={handleToggleStatus}
        />

        {/* Modais */}
        <AppointmentModal
          isOpen={isApptModalOpen}
          onClose={() => {
            setIsApptModalOpen(false);
            setEditingAppt(null);
          }}
          onSave={handleSaveAppointment}
          onDelete={handleDeleteAppointment}
          initialDateStr={selectedDateStr}
          editingAppointment={editingAppt}
          initialCategory={newApptDefaultCategory}
          initialAlarmEnabled={newApptDefaultAlarm}
        />
        <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: null })} />
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors duration-150 ${
        customBgColor ? '' : 'bg-slate-50 dark:bg-slate-900'
      } text-slate-900 dark:text-slate-100`}
      style={customBgColor ? { backgroundColor: customBgColor } : undefined}
    >
      
      {/* Direct Full-Screen App Launcher for Iframe / Preview Mode */}
      {typeof window !== 'undefined' && window.self !== window.top && (
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-purple-950 border-b border-indigo-500/40 text-white px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-2 shadow-md">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-base shrink-0">📲</span>
            <p className="text-[11px] text-indigo-100">
              <strong className="text-white">Para instalar com ícone roxo da Agenda HP:</strong> abra o link oficial no Chrome fora da tela do AI Studio!
            </p>
          </div>
          <a
            href={OFFICIAL_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black rounded-xl text-[11px] inline-flex items-center gap-1.5 shadow-sm transition shrink-0 ml-auto"
          >
            <span>Abrir no Chrome e Instalar</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-950" />
          </a>
        </div>
      )}

      {/* Corporate Header (Top Bar from Image 1) */}
      <CorporateHeader
        breadcrumb={headerMeta.breadcrumb}
        title={headerMeta.title}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        isDarkMode={isDarkMode}
        onToggleTheme={handleToggleTheme}
        currentUser={currentUser}
        onLogoClick={() => setActiveNavSection('calendario')}
        onOpenProfile={() => {
          setAuthModalMode('login');
          setIsAuthModalOpen(true);
        }}
        onOpenChangePassword={() => {
          setAuthModalMode('forgot');
          setIsAuthModalOpen(true);
        }}
        onClearCache={handleClearCache}
        onLogout={handleLogout}
        isOnline={isOnline}
        onOpenThemeModal={() => setIsThemeModalOpen(true)}
        notificationCount={bellAlertItems.length}
        alertItems={bellAlertItems}
        onSilenceSound={() => {
          stopContinuousAlarm();
          showToast('Som do alarme silenciado.', 'info');
        }}
        onMarkInProgress={handleMarkInProgressFromBanner}
        onMarkCompleted={handleMarkCompletedFromBanner}
        onEditAlert={handleEditAppointment}
        onOpenReminders={handleOpenReminders}
      />

      {/* Corporate Slide-out Drawer */}
      <CorporateDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        activeSection={activeNavSection}
        onSelectSection={setActiveNavSection}
        currentUser={currentUser}
        isDarkMode={isDarkMode}
        onToggleTheme={handleToggleTheme}
        onLogout={handleLogout}
        unreadNoticesCount={1}
        remindersCount={remindersCount}
      />

      {/* Pinned Top Active Alarm Notification Banner */}
      <ActiveAlarmBanner
        activeAlarms={pinnedBannerAlarms}
        onMarkInProgress={handleMarkInProgressFromBanner}
        onMarkCompleted={handleMarkCompletedFromBanner}
        onDismissAlarm={handleDismissAlarmBanner}
        onSilenceSound={() => {
          stopContinuousAlarm();
          showToast('Som do alarme silenciado.', 'info');
        }}
      />

      {/* Floating ("Simples / Flutuante") Active Alarm Card */}
      {floatingDueAlarms.length > 0 && (
        <div className="fixed bottom-4 right-3 sm:right-5 z-40 w-[calc(100%-1.5rem)] max-w-sm space-y-2 pointer-events-auto">
          {floatingDueAlarms.map((appt) => (
            <div
              key={appt.id}
              className="p-3.5 rounded-2xl bg-slate-900/95 dark:bg-slate-950/95 text-white border-2 border-amber-400 shadow-2xl backdrop-blur-md space-y-2.5 animate-fade-in"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 animate-bounce">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap text-[10px]">
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/25 text-amber-300 font-extrabold uppercase">
                        💬 Alerta Flutuante
                      </span>
                      <span className="text-slate-300 font-bold flex items-center gap-0.5">
                        <Clock className="w-3 h-3 text-amber-400" />
                        {appt.time || 'Agora'}
                      </span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold truncate mt-0.5">
                      {appt.title}
                    </h4>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDismissAlarmBanner(appt.id)}
                  className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer"
                  title="Ocultar aviso flutuante"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    stopContinuousAlarm();
                    showToast('Som silenciado.', 'info');
                  }}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <VolumeX className="w-3 h-3" />
                  <span>Silenciar</span>
                </button>
                {appt.status !== 'in_progress' && (
                  <button
                    type="button"
                    onClick={() => handleMarkInProgressFromBanner(appt.id)}
                    className="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-[11px] font-extrabold cursor-pointer"
                  >
                    🟡 Em Andamento
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleMarkCompletedFromBanner(appt.id)}
                  className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer ml-auto"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Concluir</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Top Duplicate Alert Banner */}
      {duplicateCount > 0 && !dismissedDuplicateBanner && (
        <div className="bg-gradient-to-r from-amber-500/20 via-amber-500/30 to-amber-500/20 border-b border-amber-400 dark:border-amber-600 px-4 py-3 sm:py-3.5 shadow-sm">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs animate-pulse">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="font-extrabold text-amber-950 dark:text-amber-100 text-xs sm:text-sm block">
                  Detectamos {duplicateCount} compromisso(s) duplicado(s) na sua agenda!
                </span>
                <p className="text-[11px] text-amber-900 dark:text-amber-200 mt-0.5">
                  Clique no botão ao lado para unificar os itens replicados e manter 100% de todas as suas anotações salvas.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 ml-auto shrink-0">
              <button
                type="button"
                onClick={() => setIsDeduplicationModalOpen(true)}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-extrabold rounded-xl text-xs shadow-md flex items-center gap-1.5 transition cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-200" />
                <span>Limpar e Mesclar Duplicados</span>
              </button>
              <button
                type="button"
                onClick={() => setDismissedDuplicateBanner(true)}
                className="p-2 text-amber-700 dark:text-amber-300 hover:bg-amber-200/50 dark:hover:bg-amber-900/50 rounded-xl transition cursor-pointer"
                title="Fechar aviso"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-6">

        {/* SECTION: MURAL DE AVISOS */}
        {activeNavSection === 'mural' && (
          <MuralDeAvisos
            onOpenAndroidModal={() => {
              setAndroidModalTab('app');
              setIsAndroidModalOpen(true);
            }}
            onNavigateToCalendar={() => setActiveNavSection('calendario')}
            onOpenShareModal={() => setIsShareModalOpen(true)}
            onNavigateToShareLinks={() => setActiveNavSection('compartilhar')}
            onOpenThemeModal={() => setIsThemeModalOpen(true)}
          />
        )}

        {/* SECTION: DASHBOARD */}
        {activeNavSection === 'dashboard' && (
          <DashboardView
            appointments={appointments}
            currentTime={currentTime}
            onNavigateToCalendar={() => setActiveNavSection('calendario')}
            onNavigateToMural={() => setActiveNavSection('mural')}
            onNavigateToSolicitacoes={() => setActiveNavSection('solicitacoes')}
            onNavigateToClientes={() => setActiveNavSection('clientes')}
            onNavigateToTarefas={() => setActiveNavSection('tarefas')}
            onOpenNewAppointment={() => handleOpenNewAppointment(selectedDateStr)}
            onEditAppointment={handleEditAppointment}
            onToggleStatus={handleToggleStatus}
          />
        )}

        {/* SECTION: CENTRAL DE SOLICITAÇÕES */}
        {activeNavSection === 'solicitacoes' && (
          <CentralSolicitacoesView
            appointments={appointments}
            onOpenAndroidModal={() => {
              setAndroidModalTab('app');
              setIsAndroidModalOpen(true);
            }}
            onOpenCSVModal={() => setIsCSVModalOpen(true)}
            onOpenGoogleCalendarModal={() => setIsGoogleCalendarModalOpen(true)}
            onOpenShareModal={() => setIsShareModalOpen(true)}
            onOpenDeduplicationModal={() => setIsDeduplicationModalOpen(true)}
            duplicateCount={duplicateCount}
            onShowToast={showToast}
            onOpenHolidaysModal={() => setIsHolidaysModalOpen(true)}
            onOpenCommemorativesModal={() => setIsCommemorativesModalOpen(true)}
            commemorativesCount={savedCommemoratives.length}
          />
        )}

        {/* SECTION: CLIENTES */}
        {activeNavSection === 'clientes' && (
          <ClientesView
            onOpenNewAppointment={() => handleOpenNewAppointment(selectedDateStr)}
            onOpenTeamContactsModal={() => setIsTeamContactsModalOpen(true)}
            onNavigateToCobrança={() => setActiveNavSection('cobrancas')}
          />
        )}

        {/* SECTION: VENDAS / SERVIÇOS */}
        {activeNavSection === 'vendas' && (
          <VendasServicosView
            onShowToast={showToast}
            onNavigateToCobrança={() => setActiveNavSection('cobrancas')}
          />
        )}

        {/* SECTION: COBRANÇAS */}
        {activeNavSection === 'cobrancas' && (
          <CobrancasView
            onShowToast={showToast}
            onSyncAlarmWithCalendar={handleSaveAppointment}
          />
        )}

        {/* SECTION: EXPEDIENTE (HORÁRIOS DE TRABALHO) */}
        {activeNavSection === 'expediente' && (
          <ExpedienteView
            onShowToast={showToast}
          />
        )}

        {/* SECTION: COMPARTILHAR & LINKS */}
        {activeNavSection === 'compartilhar' && (
          <CompartilharLinksView
            onShowToast={showToast}
            onOpenAndroidModal={() => {
              setAndroidModalTab('app');
              setIsAndroidModalOpen(true);
            }}
            onExportIndexHtml={handleExportIndexHtml}
          />
        )}

        {/* SECTION: TAREFAS */}
        {activeNavSection === 'tarefas' && (
          <div className="max-w-4xl mx-auto space-y-4 animate-fade-in">
            <RemindersTab
              appointments={appointments}
              currentTime={currentTime}
              onSaveReminder={handleSaveAppointment}
              onEditReminder={handleEditAppointment}
              onDeleteReminder={handleDeleteAppointment}
              onToggleStatus={handleToggleStatus}
              onSnoozeReminder={handleSnoozeReminder}
            />
          </div>
        )}

        {/* SECTION: CALENDÁRIO */}
        {activeNavSection === 'calendario' && (
          <>
            <CalendarHeader
              currentDate={currentDate}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
              onToday={handleToday}
              onYearChange={handleYearChange}
              onMonthChange={handleMonthChange}
              view={calendarView}
              onViewChange={setCalendarView}
              onOpenNewAppointment={() => handleOpenNewAppointment(selectedDateStr)}
              onOpenWidget={() => setIsWidgetMode(true)}
              onOpenDeduplicationModal={() => setIsDeduplicationModalOpen(true)}
              duplicateCount={duplicateCount}
              remindersCount={remindersCount}
              onDownloadIndexHtml={handleExportIndexHtml}
              filterOptions={filterOptions}
              onFilterChange={setFilterOptions}
              totalAppointmentsCount={appointments.length}
              onOpenAlarmModal={() => setIsAlarmModalOpen(true)}
              onOpenNewAlarm={() => handleOpenNewAlarm(selectedDateStr)}
              onOpenHolidaysModal={() => setIsHolidaysModalOpen(true)}
              onOpenCommemorativesModal={() => setIsCommemorativesModalOpen(true)}
              commemorativesCount={savedCommemoratives.length}
            />

            {calendarView === 'month' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 xl:col-span-8">
                  <PerpetualCalendar
                    currentDate={currentDate}
                    selectedDateStr={selectedDateStr}
                    onSelectDate={handleSelectDate}
                    appointments={appointments}
                    onOpenNewForDate={handleOpenNewAppointment}
                    currentTime={currentTime}
                    commemoratives={savedCommemoratives}
                    perpetualHolidayConfig={perpetualHolidayConfig}
                  />
                </div>
                <div className="lg:col-span-5 xl:col-span-4">
                  <AgendaList
                    selectedDateStr={selectedDateStr}
                    appointments={filteredAppointments}
                    allAppointments={appointments}
                    allAppointmentsCount={appointments.length}
                    onEditAppointment={handleEditAppointment}
                    onDeleteAppointment={handleDeleteAppointment}
                    onToggleStatus={handleToggleStatus}
                    onOpenNewAppointment={handleOpenNewAppointment}
                    onSelectDate={handleSelectDate}
                    onCleanDuplicates={handleCleanDuplicates}
                    onOpenDeduplicationModal={() => setIsDeduplicationModalOpen(true)}
                    viewScope={agendaScope}
                    onViewScopeChange={setAgendaScope}
                    currentTime={currentTime}
                    onSaveReminder={handleSaveAppointment}
                    onSnoozeReminder={handleSnoozeReminder}
                    commemoratives={savedCommemoratives}
                    onOpenCommemorativesModal={() => setIsCommemorativesModalOpen(true)}
                    onCreateReminderFromCommemorative={handleCreateReminderFromCommemorative}
                    perpetualHolidayConfig={perpetualHolidayConfig}
                    onOpenHolidaysModal={() => setIsHolidaysModalOpen(true)}
                  />
                </div>
              </div>
            ) : calendarView === 'widget' ? (
              <div className="max-w-xl mx-auto">
                <WidgetView
                  appointments={appointments}
                  currentTime={currentTime}
                  onOpenFullApp={() => setCalendarView('month')}
                  onOpenNewModal={(dateStr) => handleOpenNewAppointment(dateStr || selectedDateStr)}
                  onEditAppointment={handleEditAppointment}
                  onToggleStatus={handleToggleStatus}
                />
              </div>
            ) : calendarView === 'reminders' ? (
              <div className="max-w-4xl mx-auto space-y-4 animate-fade-in">
                <RemindersTab
                  appointments={appointments}
                  currentTime={currentTime}
                  onSaveReminder={handleSaveAppointment}
                  onEditReminder={handleEditAppointment}
                  onDeleteReminder={handleDeleteAppointment}
                  onToggleStatus={handleToggleStatus}
                  onSnoozeReminder={handleSnoozeReminder}
                />
              </div>
            ) : (
              <div className="max-w-4xl mx-auto">
                <AgendaList
                  selectedDateStr={selectedDateStr}
                  appointments={filteredAppointments}
                  allAppointments={appointments}
                  allAppointmentsCount={appointments.length}
                  onEditAppointment={handleEditAppointment}
                  onDeleteAppointment={handleDeleteAppointment}
                  onToggleStatus={handleToggleStatus}
                  onOpenNewAppointment={handleOpenNewAppointment}
                  onSelectDate={handleSelectDate}
                  onCleanDuplicates={handleCleanDuplicates}
                  onOpenDeduplicationModal={() => setIsDeduplicationModalOpen(true)}
                  filterTitle="Todas as Anotações da Agenda"
                  viewScope={agendaScope}
                  onViewScopeChange={setAgendaScope}
                  currentTime={currentTime}
                  onSaveReminder={handleSaveAppointment}
                  onSnoozeReminder={handleSnoozeReminder}
                  commemoratives={savedCommemoratives}
                  onOpenCommemorativesModal={() => setIsCommemorativesModalOpen(true)}
                  onCreateReminderFromCommemorative={handleCreateReminderFromCommemorative}
                  perpetualHolidayConfig={perpetualHolidayConfig}
                  onOpenHolidaysModal={() => setIsHolidaysModalOpen(true)}
                />
              </div>
            )}
          </>
        )}

      </main>

      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandLogo size="sm" showText={true} subtitle="Plataforma Institucional & Calendário Perpétuo" />
          <p>© {new Date().getFullYear()} Agenda HP • Protegida e Sincronizada na Nuvem</p>
        </div>
      </footer>

      {/* Modais */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
        onSuccess={(msg) => showToast(msg, 'success')}
        currentUser={currentUser}
        onSelectGuest={() => {
          setIsGuestMode(true);
          showToast('Modo Convidado ativado! Seus compromissos são mantidos no dispositivo.', 'success');
        }}
        onLogout={handleLogout}
      />
      <AppointmentModal
        isOpen={isApptModalOpen}
        onClose={() => {
          setIsApptModalOpen(false);
          setEditingAppt(null);
        }}
        onSave={handleSaveAppointment}
        onDelete={handleDeleteAppointment}
        initialDateStr={selectedDateStr}
        editingAppointment={editingAppt}
        initialCategory={newApptDefaultCategory}
        initialAlarmEnabled={newApptDefaultAlarm}
      />
      <ShareAgendaModal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} currentUser={currentUser} sharedAgendas={sharedAgendas} onSuccess={(msg) => showToast(msg, 'success')} />
      <CSVModal isOpen={isCSVModalOpen} onClose={() => setIsCSVModalOpen(false)} onImportAppointments={handleImportCSVAppointments} currentAppointments={appointments} onSuccess={(msg) => showToast(msg, 'success')} />
      <GoogleCalendarModal
        isOpen={isGoogleCalendarModalOpen}
        onClose={() => setIsGoogleCalendarModalOpen(false)}
        appointments={appointments}
        currentUser={currentUser}
        onImportAppointments={handleImportWithDeduplication}
        onCleanDuplicates={handleCleanDuplicates}
      />
      <DeduplicationModal
        isOpen={isDeduplicationModalOpen}
        onClose={() => setIsDeduplicationModalOpen(false)}
        appointments={appointments}
        onCleanDuplicates={handleCleanDuplicates}
      />
      <AndroidAppModal
        isOpen={isAndroidModalOpen}
        onClose={() => setIsAndroidModalOpen(false)}
        deferredPrompt={deferredPrompt}
        appUrl={
          typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null'
            ? window.location.origin
            : ''
        }
        appointments={appointments}
        initialTab={androidModalTab}
        onInstallPwa={() => {
          if (deferredPrompt) {
            deferredPrompt.prompt();
            deferredPrompt.userChoice.then((choiceResult: any) => {
              if (choiceResult.outcome === 'accepted') showToast('Instalação iniciada!', 'success');
              setDeferredPrompt(null);
            });
          }
        }}
      />
      <AlarmSettingsModal
        isOpen={isAlarmModalOpen}
        onClose={() => setIsAlarmModalOpen(false)}
        appointments={appointments}
      />
      <TeamContactsModal
        isOpen={isTeamContactsModalOpen}
        onClose={() => setIsTeamContactsModalOpen(false)}
        userEmail={currentUser?.email}
      />
      <HolidaysModal
        isOpen={isHolidaysModalOpen}
        onClose={() => setIsHolidaysModalOpen(false)}
        currentAppointments={appointments}
        onImportHolidays={handleImportHolidays}
        perpetualConfig={perpetualHolidayConfig}
        onSavePerpetualConfig={setPerpetualHolidayConfig}
        onShowToast={showToast}
        onOpenCommemorativesModal={() => setIsCommemorativesModalOpen(true)}
      />
      <CommemorativeDatesModal
        isOpen={isCommemorativesModalOpen}
        onClose={() => setIsCommemorativesModalOpen(false)}
        savedCommemoratives={savedCommemoratives}
        onChangeSavedCommemoratives={setSavedCommemoratives}
        onJumpToDate={handleSelectDate}
        onCreateReminderForDate={handleCreateReminderFromCommemorative}
        onShowToast={showToast}
      />
      <ThemeColorModal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
        onBackgroundChanged={setCustomBgColor}
        onShowToast={showToast}
      />
      <InviteAccessModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        inviterName={inviterName}
        onSelectGuest={() => {
          setIsGuestMode(true);
          showToast('Modo Convidado ativado! Você pode criar compromissos e testar alarmes.', 'success');
        }}
        onSelectGoogle={() => {
          setIsAuthModalOpen(true);
        }}
        onSelectEmailAuth={(mode) => {
          setIsAuthModalOpen(true);
        }}
        onSelectInstallApp={() => {
          setIsAndroidModalOpen(true);
        }}
      />
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: null })} />

      {/* Opening Logo Splash Screen */}
      {showSplash && (
        <SplashScreen onFinish={handleSplashFinish} />
      )}

    </div>
  );
}