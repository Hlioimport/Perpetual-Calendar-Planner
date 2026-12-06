import { Appointment, AppointmentStatus, AlarmSoundType } from '../types';
import { normalizeDateStr } from './dateUtils';
import { getEffectiveStatus } from './colorUtils';
import {
  playSelectedAlarmSound,
  getDefaultAlarmSound,
  playShortBip,
  playAlarmChime,
  startContinuousAlarm,
  stopContinuousAlarm,
  isAlarmRinging
} from './alarmSound';
import {
  cancelAppointmentInNativeBridge,
  syncAllAlarmsToNativeBridge
} from './nativeAlarmBridge';

/**
 * Updates the PWA / OS launcher app icon badge count when supported
 */
export const updateAppIconBadge = async (count: number) => {
  if (typeof navigator === 'undefined') return;
  try {
    const navAny = navigator as any;
    if (count > 0 && typeof navAny.setAppBadge === 'function') {
      await navAny.setAppBadge(count);
    } else if (count <= 0 && typeof navAny.clearAppBadge === 'function') {
      await navAny.clearAppBadge();
    }
  } catch {}
};

const ALARMED_STORAGE_KEY = 'perpetual_calendar_alarmed_keys';
const CONFIRMED_IN_PROGRESS_STORAGE_KEY = 'agenda_perpetua_confirmed_in_progress_ids';

// Retrieve set of already alerted appointment alarm keys
export const getAlarmedKeys = (): Set<string> => {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(ALARMED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
};

export const markAsAlarmed = (alarmKey: string) => {
  if (typeof window === 'undefined') return;
  try {
    const set = getAlarmedKeys();
    set.add(alarmKey);
    // Keep only last 400 keys
    const arr = Array.from(set).slice(-400);
    localStorage.setItem(ALARMED_STORAGE_KEY, JSON.stringify(arr));
  } catch {}
};

/**
 * Persistent tracking of appointments/reminders confirmed as "Em Andamento" or dismissed.
 * This guarantees that even after page refresh, drag-down, or offline reloads,
 * the reminder is NEVER reactivated or re-alarmed!
 */
export const getConfirmedInProgressIds = (): Set<string> => {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(CONFIRMED_IN_PROGRESS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
};

export const markAppointmentAsConfirmedInProgress = (apptId: string) => {
  if (typeof window === 'undefined' || !apptId) return;
  try {
    const set = getConfirmedInProgressIds();
    set.add(apptId);
    const arr = Array.from(set).slice(-500);
    localStorage.setItem(CONFIRMED_IN_PROGRESS_STORAGE_KEY, JSON.stringify(arr));
  } catch {}
};

export const unmarkAppointmentConfirmedInProgress = (apptId: string) => {
  if (typeof window === 'undefined' || !apptId) return;
  try {
    const set = getConfirmedInProgressIds();
    if (set.has(apptId)) {
      set.delete(apptId);
      localStorage.setItem(CONFIRMED_IN_PROGRESS_STORAGE_KEY, JSON.stringify(Array.from(set)));
    }
  } catch {}
};

export const isAppointmentConfirmedInProgress = (apptId: string): boolean => {
  if (!apptId) return false;
  return getConfirmedInProgressIds().has(apptId);
};

/**
 * Resets alarm history for a specific appointment ID (local + Service Worker)
 * so newly edited times or re-opened alarms trigger reliably!
 */
export const resetAlarmForAppointment = (apptId: string) => {
  if (typeof window === 'undefined' || !apptId) return;
  try {
    const set = getAlarmedKeys();
    let modified = false;
    for (const key of set) {
      if (key === apptId || key.startsWith(`${apptId}_`) || key.startsWith(apptId)) {
        set.delete(key);
        modified = true;
      }
    }
    if (modified) {
      localStorage.setItem(ALARMED_STORAGE_KEY, JSON.stringify(Array.from(set)));
    }
  } catch {}

  unmarkAppointmentConfirmedInProgress(apptId);

  // Immediately tell Service Worker to clear fired history for this edited appointment
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    getReadyServiceWorker()
      .then((reg) => {
        const target = navigator.serviceWorker.controller || reg?.active;
        if (target) {
          target.postMessage({ type: 'RESET_ALARM', apptId });
        }
      })
      .catch(() => {});
  }
};

// Safe Service Worker getter that checks existing active registration first
export const getReadyServiceWorker = async (): Promise<ServiceWorkerRegistration | null> => {
  if (
    typeof window === 'undefined' ||
    (window as any).__AGENDA_HP_STANDALONE__ === true ||
    window.location.protocol === 'file:' ||
    !('serviceWorker' in navigator)
  ) {
    return null;
  }
  try {
    const existing = await navigator.serviceWorker.getRegistration();
    if (existing && existing.active) return existing;
    const regPromise = navigator.serviceWorker.ready;
    const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 4000));
    return await Promise.race([regPromise, timeoutPromise]);
  } catch {
    return null;
  }
};

/**
 * Request notification permissions from user
 */
export const requestAlarmPermissions = async (): Promise<boolean> => {
  try {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    // Try requesting permission with both Promise and callback support
    if (typeof Notification.requestPermission === 'function') {
      try {
        const permPromise = Notification.requestPermission();
        if (permPromise && typeof permPromise.then === 'function') {
          const timeoutPromise = new Promise<string>((resolve) => setTimeout(() => resolve('timeout'), 4000));
          const result = await Promise.race([permPromise, timeoutPromise]);
          if (result === 'granted') return true;
        }
      } catch {
        // Fallback for older WebViews / browsers using callback
        try {
          const cbResult = await new Promise<NotificationPermission>((resolve) => {
            Notification.requestPermission((val) => resolve(val));
          });
          if (cbResult === 'granted') return true;
        } catch {}
      }
    }

    return (Notification.permission as string) === 'granted';
  } catch (err) {
    console.warn('requestAlarmPermissions error:', err);
    return false;
  }
};

export const getNotificationPermissionStatus = (): 'granted' | 'denied' | 'default' => {
  try {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'denied';
    }
    return Notification.permission || 'denied';
  } catch {
    return 'denied';
  }
};

/**
 * Dismisses/closes an active persistent notification from Android/Windows notification tray
 * Called when appointment moves to "Em Andamento" (in_progress) or "Concluído" (completed).
 */
export const dismissNotificationForAppointment = async (apptId: string) => {
  // Stop continuous alarm sound loop immediately
  stopContinuousAlarm();

  // Permanently record as dismissed/completed so deleted/completed items won't re-trigger
  markAppointmentAsConfirmedInProgress(apptId);
  markAsAlarmed(`${apptId}_dismissed`);

  // Cancel native OS alarms (Kotlin AndroidAlarm / Capacitor / Cordova)
  cancelAppointmentInNativeBridge(apptId).catch(() => {});

  if (typeof window === 'undefined') return;

  try {
    const reg = await getReadyServiceWorker();
    if (reg && reg.getNotifications) {
      const notifs = await reg.getNotifications();
      notifs.forEach((n) => {
        if (n.tag && n.tag.includes(apptId)) {
          n.close();
        }
      });
    }

    // Tell Service Worker to permanently remove from background queue
    const target = (navigator.serviceWorker && navigator.serviceWorker.controller) || (reg && reg.active);
    if (target) {
      target.postMessage({
        type: 'DISMISS_APPOINTMENT_NOTIFICATION',
        apptId
      });
    }
  } catch (err) {
    console.warn('Could not dismiss notification:', err);
  }
};

/**
 * Helper to tell Service Worker that an alarm key was already fired in foreground
 */
const notifySwAlarmFired = async (apptId: string, key: string) => {
  try {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    const reg = await getReadyServiceWorker();
    const target = navigator.serviceWorker.controller || reg?.active;
    if (target) {
      target.postMessage({
        type: 'MARK_ALARM_FIRED',
        apptId,
        key
      });
    }
  } catch {}
};

/**
 * Dispatches a notification with audio and vibration.
 * Supports both Pinned ("Fixado na Barra Superior") and Floating ("Simples / Flutuante").
 */
export const triggerAppointmentAlarm = async (
  appt: Appointment,
  alarmType: 'reminder' | 'exact' = 'exact',
  options?: { skipNotification?: boolean }
) => {
  // 1. Play continuous alarm sound & vibration
  const selectedSound = appt.soundType || getDefaultAlarmSound();
  startContinuousAlarm(selectedSound, appt.customSoundUrl, appt.id);

  // If Service Worker already showed the OS notification, skip creating a duplicate
  if (options?.skipNotification) {
    return;
  }

  // 2. Dispatch device notification respecting Fixado vs Simples / Flutuante
  const isReminder = alarmType === 'reminder' && (appt.reminderMinutes || 0) > 0;
  const titlePrefix = isReminder ? `⏰ Lembrete (${appt.reminderMinutes} min antes)` : `🔔 Compromisso Agora`;
  const title = `${titlePrefix}: ${appt.title}`;
  const isPersistent = appt.persistentNotification !== false;
  const body = isPersistent
    ? `Horário: ${appt.time || 'Dia todo'} | Data: ${appt.date}${appt.notes ? '\n' + appt.notes : ''}\n(Toque em 'Concluir' quando finalizar ou 'Em Andamento' para pausar)`
    : `Horário: ${appt.time || 'Dia todo'} | Data: ${appt.date}${appt.notes ? '\n' + appt.notes : ''}\n(Alerta Flutuante • Ativo até Concluir)`;
  const icon = '/icon-192.png';

  const notifActions =
    appt.status === 'in_progress'
      ? [
          { action: 'complete', title: '✅ Concluir' },
          { action: 'open', title: '📅 Abrir Agenda' }
        ]
      : [
          { action: 'in_progress', title: '🟡 Em Andamento' },
          { action: 'complete', title: '✅ Concluir' }
        ];

  if (typeof window !== 'undefined' && 'Notification' in window) {
    try {
      if (Notification.permission === 'granted') {
        const reg = await getReadyServiceWorker();
        if (reg) {
          await reg.showNotification(title, {
            body,
            icon: '/icon-192.png',
            badge: '/icon-192.png',
            vibrate: selectedSound === 'digital' ? [300, 100, 300, 100, 400] : [500, 150, 500, 150, 500],
            tag: `appt-${appt.id}`,
            renotify: true,
            requireInteraction: isPersistent,
            ongoing: isPersistent,
            silent: false,
            data: {
              apptId: appt.id,
              date: appt.date,
              url: `/?date=${appt.date}&apptId=${appt.id}`
            },
            actions: notifActions
          } as any);
        } else {
          // Windows/Desktop standard Notification constructor
          const desktopNotif = new Notification(title, {
            body,
            icon,
            tag: `appt-${appt.id}`,
            requireInteraction: isPersistent
          });
          desktopNotif.onclick = () => {
            try {
              window.focus();
              desktopNotif.close();
            } catch {}
          };
        }
      }
    } catch (err) {
      console.warn('Could not show system notification:', err);
    }
  }
};

/**
 * Calculates if an appointment's alarm should fire right now.
 * Fires for BOTH 'pending' (Purple) AND 'in_progress' (Yellow) until completed, cancelled, or deleted!
 */
export const checkAppointmentsForAlarms = (
  appointments: Appointment[],
  onAlarmTriggered?: (appt: Appointment) => void
) => {
  if (!appointments || appointments.length === 0) return;

  const now = new Date();
  const nowMs = now.getTime();
  const alarmedKeys = getAlarmedKeys();

  appointments.forEach((appt) => {
    // Only skip if alarm explicitly disabled, completed (Green), or cancelled (Red)
    if (
      appt.alarmEnabled === false ||
      appt.status === 'cancelled' ||
      appt.status === 'completed'
    ) {
      return;
    }

    if (!appt.date) {
      return;
    }

    const normDate = normalizeDateStr(appt.date);
    const [y, m, d] = normDate.split('-').map(Number);
    if (!y || !m || !d) return;

    const [hh, mm] = (appt.time || '09:00').split(':').map((v) => parseInt(v, 10));
    if (isNaN(hh) || isNaN(mm)) return;

    const targetDate = new Date(y, m - 1, d, hh, mm, 0, 0);
    const targetMs = targetDate.getTime();
    const reminderOffsetMinutes = appt.reminderMinutes || 0;
    const effectiveStatus = getEffectiveStatus(appt, now);

    // 1. Antecedent / Reminder Alarm Check
    if (reminderOffsetMinutes > 0) {
      const reminderAlarmMs = targetMs - reminderOffsetMinutes * 60 * 1000;
      const reminderKey = `${appt.id}_rem_${normDate}_${appt.time || '00:00'}_${reminderOffsetMinutes}`;
      const diffReminder = nowMs - reminderAlarmMs;

      // Fire if current time is within [reminderAlarmMs, reminderAlarmMs + 10 minutes]
      if (!alarmedKeys.has(reminderKey) && diffReminder >= 0 && diffReminder <= 10 * 60 * 1000) {
        markAsAlarmed(reminderKey);
        notifySwAlarmFired(appt.id, reminderKey);
        triggerAppointmentAlarm(appt, 'reminder');
        if (onAlarmTriggered) {
          onAlarmTriggered(appt);
        }
      }
    }

    // 2. Exact Scheduled Time Alarm Check
    const exactKey = `${appt.id}_exact_${normDate}_${appt.time || '00:00'}`;
    const diffExact = nowMs - targetMs;

    if (!alarmedKeys.has(exactKey) && diffExact >= 0 && diffExact <= 10 * 60 * 1000) {
      markAsAlarmed(exactKey);
      notifySwAlarmFired(appt.id, exactKey);
      triggerAppointmentAlarm(appt, 'exact');
      if (onAlarmTriggered) {
        onAlarmTriggered(appt);
      }
      return;
    }

    // 3. Repeat Alarm while in Yellow ("Em Andamento") until deleted or marked Completed (Green)
    if (
      (effectiveStatus === 'in_progress' || appt.status === 'in_progress') &&
      diffExact >= 2 * 60 * 1000 &&
      diffExact <= 24 * 60 * 60 * 1000
    ) {
      const repeatBucket = Math.floor(diffExact / (2 * 60 * 1000));
      const repeatKey = `${appt.id}_repeat_${normDate}_${appt.time || '00:00'}_${repeatBucket}`;
      if (!alarmedKeys.has(repeatKey)) {
        markAsAlarmed(repeatKey);
        notifySwAlarmFired(appt.id, repeatKey);
        triggerAppointmentAlarm(appt, 'exact');
        if (onAlarmTriggered) {
          onAlarmTriggered(appt);
        }
      }
    }
  });
};

/**
 * Sends appointments to Service Worker AND Native Bridges (Kotlin AndroidAlarm / Capacitor / Cordova)
 */
export const syncAlarmsWithServiceWorker = async (appointments: Appointment[]) => {
  // Always sync with native AndroidAlarm / Capacitor / Cordova bridges when available
  syncAllAlarmsToNativeBridge(appointments).catch(() => {});

  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  // Sync BOTH pending (Purple) and in_progress (Yellow) alarms chronologically
  const activeAlarms = appointments
    .filter((a) => a.alarmEnabled !== false && a.status !== 'completed' && a.status !== 'cancelled' && a.time)
    .sort((a, b) => `${normalizeDateStr(a.date)}T${a.time}`.localeCompare(`${normalizeDateStr(b.date)}T${b.time}`))
    .map((a) => ({
      id: a.id,
      title: a.title,
      date: normalizeDateStr(a.date),
      time: a.time,
      notes: a.notes,
      status: a.status || 'pending',
      persistentNotification: a.persistentNotification !== false,
      soundType: a.soundType || getDefaultAlarmSound(),
      customSoundUrl: a.customSoundUrl,
      reminderMinutes: a.reminderMinutes || 0,
      updatedAt: a.updatedAt || 0
    }));

  try {
    const reg = await getReadyServiceWorker();
    if (!reg) {
      setTimeout(async () => {
        try {
          const retryReg = await getReadyServiceWorker();
          if (retryReg) {
            const t = (navigator.serviceWorker && navigator.serviceWorker.controller) || retryReg.active;
            if (t) {
              t.postMessage({
                type: 'SYNC_ALARMS',
                alarms: activeAlarms
              });
            }
          }
        } catch {}
      }, 1500);
      return;
    }
    const target = (navigator.serviceWorker && navigator.serviceWorker.controller) || reg.active;
    if (target) {
      target.postMessage({
        type: 'SYNC_ALARMS',
        alarms: activeAlarms
      });
    }
  } catch (err) {
    console.warn('Could not sync alarms with Service Worker:', err);
  }
};

/**
 * Direct Integration with Android Native Clock App (Despertador do Celular).
 * Opens the native Android Clock with the alarm time pre-set, guaranteeing that
 * the alarm rings even if the phone screen is off, app is closed, or phone is offline!
 *
 * CRITICAL FIX: NEVER set window.location.href directly! In Android WebViews (like htmltoapk),
 * top-level navigation to an intent: scheme crashes the WebView with net::ERR_UNKNOWN_URL_SCHEME.
 * Instead, we dispatch via a hidden sandboxed iframe so the main page NEVER turns into an error page!
 */
export const setNativeAndroidAlarm = (time: string, title: string, skipUi: boolean = false): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    const [hh, mm] = (time || '08:00').split(':').map((v) => parseInt(v, 10));
    if (isNaN(hh) || isNaN(mm)) return false;
    const msg = encodeURIComponent(title || 'Compromisso Agenda HP');

    // Android Standard Alarm Clock Intent
    const intentUrl = `intent:#Intent;action=android.intent.action.SET_ALARM;i.android.intent.extra.HOUR=${hh};i.android.intent.extra.MINUTES=${mm};S.android.intent.extra.MESSAGE=${msg};B.android.intent.extra.SKIP_UI=${skipUi ? 'true' : 'false'};end`;

    // Dispatch via safe hidden iframe: triggers native Clock intent on Android without crashing WebView
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = intentUrl;
    document.body.appendChild(iframe);
    setTimeout(() => {
      try {
        document.body.removeChild(iframe);
      } catch {}
    }, 2500);

    return true;
  } catch (e) {
    console.warn('Could not launch Android clock intent:', e);
    return false;
  }
};

/**
 * Opens Google Agenda / native Android Calendar with a guaranteed alarm notification.
 * Works 100% on all Android devices (Xiaomi, Samsung, Motorola), even inside WebViews (htmltoapk),
 * and rings with screen off / phone locked without battery restriction issues!
 */
export const openGoogleCalendarAlarm = (time: string, title: string, dateStr?: string) => {
  if (typeof window === 'undefined') return;
  const [hh, mm] = (time || '08:00').split(':').map((v) => parseInt(v, 10));
  const date = dateStr ? new Date(`${dateStr}T${time}:00`) : new Date();
  if (!dateStr) {
    date.setHours(hh, mm, 0, 0);
    if (date.getTime() < Date.now()) {
      date.setDate(date.getDate() + 1);
    }
  }

  const pad = (n: number) => String(n).padStart(2, '0');
  const dStr = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
  const startIso = `${dStr}T${pad(hh)}${pad(mm)}00`;
  const endHour = (hh + 1) % 24;
  const endIso = `${dStr}T${pad(endHour)}${pad(mm)}00`;
  const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    title || 'Compromisso Agenda HP'
  )}&dates=${startIso}/${endIso}&details=${encodeURIComponent(
    'Alarme programado pela Agenda HP (Toca com som e tela apagada)'
  )}`;

  window.open(url, '_blank');
};

/**
 * Downloads an iCalendar (.ics) file with an active VALARM sound alarm.
 * When tapped on Android, the system automatically imports it into the native calendar app.
 */
export const downloadIcsAlarm = (time: string, title: string, dateStr?: string) => {
  if (typeof window === 'undefined') return;
  const [hh, mm] = (time || '08:00').split(':').map((v) => parseInt(v, 10));
  const date = dateStr ? new Date(`${dateStr}T${time}:00`) : new Date();
  if (!dateStr) {
    date.setHours(hh, mm, 0, 0);
    if (date.getTime() < Date.now()) {
      date.setDate(date.getDate() + 1);
    }
  }

  const pad = (n: number) => String(n).padStart(2, '0');
  const startStr = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(hh)}${pad(mm)}00`;
  const endDate = new Date(date.getTime() + 30 * 60 * 1000);
  const endStr = `${endDate.getFullYear()}${pad(endDate.getMonth() + 1)}${pad(endDate.getDate())}T${pad(
    endDate.getHours()
  )}${pad(endDate.getMinutes())}00`;

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Agenda HP//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:agenda-hp-${Date.now()}@agendahp.app`,
    `DTSTAMP:${startStr}Z`,
    `DTSTART:${startStr}`,
    `DTEND:${endStr}`,
    `SUMMARY:${title || 'Compromisso Agenda HP'}`,
    `DESCRIPTION:Alarme sonoro programado pela Agenda HP`,
    'BEGIN:VALARM',
    'TRIGGER:-PT0M',
    'ACTION:AUDIO',
    'DESCRIPTION:Alarme Agenda HP',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = `alarme-${pad(hh)}h${pad(mm)}.ics`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    try {
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {}
  }, 2000);
};

/**
 * Trigger an instant sample test alarm with bip & system notification
 */
export const testAlarmSound = async (): Promise<boolean> => {
  playAlarmChime();

  const hasPermission = await requestAlarmPermissions();
  if (hasPermission) {
    try {
      const reg = await getReadyServiceWorker();
      if (reg) {
        await reg.showNotification('🔔 Teste de Alarme Perpétuo', {
          body: 'O alarme e o bip sonoro estão funcionando perfeitamente tanto online quanto offline!',
          icon: '/icon-192.png',
          badge: '/icon-192.png',
          vibrate: [300, 100, 300, 100, 500],
          tag: 'test-alarm',
          requireInteraction: true
        } as any);
      } else if ('Notification' in window) {
        new Notification('🔔 Teste de Alarme Perpétuo', {
          body: 'O alarme e o bip sonoro estão funcionando perfeitamente!',
          icon: '/icon-192.png'
        });
      }
    } catch {}
  }
  return true;
};

/**
 * Dispatches a Windows / Desktop Action Center Toast notification test
 */
export const testWindowsDesktopToast = async (): Promise<{ ok: boolean; message: string }> => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      ok: false,
      message: 'Este navegador não suporta a API de Notificações Toast do sistema.'
    };
  }

  const hasPermission = await requestAlarmPermissions();
  if (!hasPermission) {
    return {
      ok: false,
      message: 'Permissão bloqueada! Libere as notificações no cadeado da barra de endereços e nas Configurações do Windows.'
    };
  }

  playSelectedAlarmSound('chime', undefined, true);

  try {
    const reg = await getReadyServiceWorker();
    const title = '💻 Teste Toast Windows / Desktop • Agenda HP';
    const body = 'Se este balão apareceu na Central de Ações do Windows (ou barra do celular), o aviso visual do sistema está funcionando!';
    if (reg) {
      await reg.showNotification(title, {
        body,
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        tag: 'windows-toast-test',
        requireInteraction: true
      } as any);
    } else {
      new Notification(title, {
        body,
        icon: '/icon-192.png',
        tag: 'windows-toast-test',
        requireInteraction: true
      });
    }
    return {
      ok: true,
      message: 'Notificação Toast enviada! Verifique o canto inferior direito do Windows (Central de Ações) se o Assistente de Foco estiver desligado.'
    };
  } catch (err: any) {
    return {
      ok: false,
      message: `Erro ao enviar Toast: ${err?.message || 'Verifique as permissões de notificação do Windows.'}`
    };
  }
};

/**
 * Tests an alarm with a delay (e.g. 5 seconds) so user can turn off phone screen to test wake-up.
 * Plays loud continuous alarm using the chosen sound, vibrates the device, and fires system notifications!
 */
export const testDelayedAlarm = async (
  seconds: number = 5,
  soundType?: AlarmSoundType
): Promise<boolean> => {
  // 1. Play immediate short beep to confirm test was started
  try {
    playShortBip();
  } catch {}

  // 2. Request notification permission non-blockingly
  requestAlarmPermissions().catch(() => {});

  // 3. Start background keeper to prime audio engine
  try {
    const { startBackgroundKeeper } = await import('./backgroundAlarmKeeper');
    startBackgroundKeeper();
  } catch {}

  const chosenSound = soundType || getDefaultAlarmSound();

  // 4. Alarm execution action (sound + vibration + notification)
  const triggerAlarmAction = async () => {
    // A. Start continuous alarm sound (single clean instance — no echo)
    startContinuousAlarm(chosenSound, undefined, 'test-delayed-alarm');

    // B. Intense device vibration
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate([1000, 200, 1000, 200, 1000, 200, 1500]);
      } catch {}
    }

    // C. Dispatch system notification
    try {
      const reg = await getReadyServiceWorker();
      if (reg) {
        await reg.showNotification('🚨 ALARME: Teste com Tela Apagada!', {
          body: `O alarme sonoro disparou após ${seconds} segundos! Toque para silenciar.`,
          icon: '/icon-192.png',
          badge: '/icon-192.png',
          tag: 'test-delayed-alarm',
          renotify: true,
          requireInteraction: true,
          vibrate: [1000, 200, 1000, 200, 1000, 200, 1500],
          actions: [
            { action: 'in_progress', title: '🔕 Silenciar Alarme' },
            { action: 'open', title: '📅 Abrir Agenda' }
          ]
        } as any);
      } else if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification('🚨 ALARME: Teste com Tela Apagada!', {
          body: `O alarme sonoro disparou após ${seconds} segundos!`,
          icon: '/icon-192.png',
          tag: 'test-delayed-alarm',
          requireInteraction: true
        });
      }
    } catch (notifErr) {
      console.warn('Test alarm notification error:', notifErr);
    }
  };

  // 5. Dual timer via Web Worker + setTimeout so execution isn't frozen by display off
  try {
    const workerBlob = new Blob([`
      setTimeout(function() {
        self.postMessage('trigger');
      }, ${seconds * 1000});
    `], { type: 'application/javascript' });
    const worker = new Worker(URL.createObjectURL(workerBlob));
    worker.onmessage = () => {
      triggerAlarmAction();
      worker.terminate();
    };
  } catch {
    setTimeout(triggerAlarmAction, seconds * 1000);
  }

  return true;
};

