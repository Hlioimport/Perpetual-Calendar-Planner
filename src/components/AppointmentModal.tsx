import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Appointment, CategoryType, AppointmentStatus, AlarmSoundType, TeamContact } from '../types';
import {
  Calendar,
  Clock,
  FileText,
  Check,
  AlertCircle,
  Trash2,
  ExternalLink,
  Bell,
  Volume2,
  X,
  Users,
  UserPlus,
  Send,
  Mail,
  Copy,
  CheckCircle2,
  Phone,
  Briefcase,
  Pin,
  Upload,
  FileMusic,
  BellRing,
  Edit2,
  Smartphone,
  ChevronDown,
  ChevronUp,
  BookOpen
} from 'lucide-react';
import { generateGoogleCalendarUrl } from '../lib/googleCalendar';
import { normalizeDateStr } from '../lib/dateUtils';
import { getEffectiveStatus } from '../lib/colorUtils';
import {
  playShortBip,
  playSelectedAlarmSound,
  ALARM_SOUND_OPTIONS,
  getDefaultAlarmSound,
  getCustomAudioTracks,
  saveCustomAudioTrack,
  predecodeCustomAudio,
  CustomAudioTrack
} from '../lib/alarmSound';
import { requestAlarmPermissions, getNotificationPermissionStatus, setNativeAndroidAlarm } from '../lib/alarmManager';
import { NotificationPermissionModal } from './NotificationPermissionModal';
import { AndroidAlarmOptionsModal } from './AndroidAlarmOptionsModal';
import {
  getTeamContacts,
  saveTeamContact,
  deleteTeamContact,
  shareToWhatsApp,
  shareToEmail,
  copyAppointmentInvite,
  formatDisplayPhone
} from '../lib/teamContacts';
import { CATEGORY_GROUPS, getFullCategoryDisplay } from '../lib/categoryUtils';

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (apptData: Omit<Appointment, 'id' | 'userId' | 'userEmail' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  initialDateStr?: string;
  editingAppointment?: Appointment | null;
  initialCategory?: CategoryType;
  initialAlarmEnabled?: boolean;
}

export const AppointmentModal: React.FC<AppointmentModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  initialDateStr,
  editingAppointment,
  initialCategory,
  initialAlarmEnabled = true,
}) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(normalizeDateStr(initialDateStr));
  const [time, setTime] = useState('09:00');
  const [category, setCategory] = useState<CategoryType>('trabalho_projeto');
  const [status, setStatus] = useState<AppointmentStatus>('pending');
  const [alarmEnabled, setAlarmEnabled] = useState(true);
  const [soundType, setSoundType] = useState<AlarmSoundType>('digital');
  const [customSoundUrl, setCustomSoundUrl] = useState<string>('');
  const [customSoundName, setCustomSoundName] = useState<string>('');
  const [customTracks, setCustomTracks] = useState<CustomAudioTrack[]>([]);
  const [persistentNotification, setPersistentNotification] = useState(true);
  const [syncNativeClock, setSyncNativeClock] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && localStorage.getItem('agenda_hp_auto_native_clock') === 'true';
    } catch {
      return false;
    }
  });
  const [notifyEmail, setNotifyEmail] = useState(false);
  const [reminderMinutes, setReminderMinutes] = useState(0);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<'granted' | 'denied' | 'default'>('default');
  const [showPermissionGuide, setShowPermissionGuide] = useState(false);
  const [showAndroidAlarmModal, setShowAndroidAlarmModal] = useState(false);

  // Team Contacts State
  const [availableContacts, setAvailableContacts] = useState<TeamContact[]>([]);
  const [selectedContacts, setSelectedContacts] = useState<TeamContact[]>([]);
  const [showAddContactForm, setShowAddContactForm] = useState(false);
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [showAllContacts, setShowAllContacts] = useState(false);
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactEmail, setNewContactEmail] = useState('');
  const [newContactRole, setNewContactRole] = useState('Equipe');
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [testingSound, setTestingSound] = useState(false);
  const isNativeContactSupported = typeof navigator !== 'undefined' && 'contacts' in navigator && !!(navigator as any).contacts?.select;

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setNotificationPermission(getNotificationPermissionStatus());
      const contacts = getTeamContacts();
      setAvailableContacts(contacts);
      
      let tracks = getCustomAudioTracks();
      if (editingAppointment && (editingAppointment.soundType?.startsWith('custom_') || editingAppointment.customSoundName)) {
        const soundId = editingAppointment.soundType || 'custom_saved';
        const soundName = editingAppointment.customSoundName || 'Meu Toque (Celular)';
        if (!tracks.some((t) => t.id === soundId || t.name === soundName)) {
          tracks = [
            {
              id: soundId,
              name: soundName,
              dataUrl: editingAppointment.customSoundUrl || '',
              uploadedAt: Date.now()
            },
            ...tracks
          ];
        }
      }
      setCustomTracks(tracks);

      if (editingAppointment) {
        setTitle(editingAppointment.title || '');
        setDate(normalizeDateStr(editingAppointment.date || initialDateStr));
        setTime(editingAppointment.time || '09:00');
        setCategory(editingAppointment.category || 'trabalho_projeto');
        const eff = getEffectiveStatus(editingAppointment);
        setStatus(eff);
        setAlarmEnabled(editingAppointment.alarmEnabled !== false);
        setSoundType(editingAppointment.soundType || getDefaultAlarmSound());
        setCustomSoundUrl(editingAppointment.customSoundUrl || '');
        setCustomSoundName(editingAppointment.customSoundName || '');
        setPersistentNotification(editingAppointment.persistentNotification !== false);
        setNotifyEmail(Boolean(editingAppointment.notifyEmail));
        setReminderMinutes(editingAppointment.reminderMinutes || 0);
        setNotes(editingAppointment.notes || '');
        setSelectedContacts(editingAppointment.contacts || []);
      } else {
        const defaultDate = normalizeDateStr(initialDateStr);
        setTitle('');
        setDate(defaultDate);
        setTime('09:00');
        setCategory(initialCategory || 'trabalho_projeto');
        setAlarmEnabled(initialAlarmEnabled !== false);
        setSoundType(getDefaultAlarmSound());
        setCustomSoundUrl('');
        setCustomSoundName('');
        setPersistentNotification(true);
        setNotifyEmail(false);
        setReminderMinutes(0);
        const initialComputed = getEffectiveStatus({
          date: defaultDate,
          time: '09:00',
          status: 'pending'
        });
        setStatus(initialComputed);
        setNotes('');
        setSelectedContacts([]);
      }
      setShowAddContactForm(false);
      setCopyFeedback(false);
      setError(null);
    }
  }, [editingAppointment, initialDateStr, isOpen, initialCategory, initialAlarmEnabled]);

  // Request system notification permission directly with modal guide fallback
  const handleRequestPermission = async () => {
    const granted = await requestAlarmPermissions();
    const current = getNotificationPermissionStatus();
    setNotificationPermission(current);
    if (granted || current === 'granted') {
      playShortBip();
    } else {
      setShowPermissionGuide(true);
    }
  };

  // Upload custom sound from phone/device
  const handleAudioFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('audio/') && !file.name.match(/\.(mp3|wav|ogg|m4a|aac|flac)$/i)) {
      alert('Por favor, selecione um arquivo de áudio válido (.mp3, .wav, .m4a, .ogg)');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const cleanName = file.name.replace(/\.[^/.]+$/, '').trim() || 'Meu Toque';
      const savedTrack = saveCustomAudioTrack(cleanName, dataUrl);
      predecodeCustomAudio(dataUrl, savedTrack.id).catch(() => {});
      setCustomTracks(getCustomAudioTracks());
      setSoundType(savedTrack.id);
      setCustomSoundUrl(dataUrl);
      setCustomSoundName(savedTrack.name);
      playSelectedAlarmSound(savedTrack.id, dataUrl, true);
    };
    reader.readAsDataURL(file);
  };

  // Auto-adjust status only when re-arming a completed item after date/time change
  const handleDateChange = (newDate: string) => {
    setDate(newDate);
    if (status === 'completed') {
      setStatus('pending');
    }
  };

  const handleTimeChange = (newTime: string) => {
    setTime(newTime);
    if (status === 'completed') {
      setStatus('pending');
    }
  };

  const handleToggleContact = (contact: TeamContact) => {
    const isSelected = selectedContacts.some((c) => c.id === contact.id);
    if (isSelected) {
      setSelectedContacts((prev) => prev.filter((c) => c.id !== contact.id));
    } else {
      setSelectedContacts((prev) => [...prev, contact]);
    }
  };

  const handleStartEditContact = (contact: TeamContact, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingContactId(contact.id);
    setNewContactName(contact.name);
    setNewContactPhone(contact.phone || '');
    setNewContactEmail(contact.email || '');
    setNewContactRole(contact.role || 'Equipe');
    setShowAddContactForm(true);
  };

  const handleDeleteContact = (contactId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (window.confirm('Deseja excluir este contato da agenda?')) {
      deleteTeamContact(contactId);
      const updated = getTeamContacts();
      setAvailableContacts(updated);
      setSelectedContacts((prev) => prev.filter((c) => c.id !== contactId));
      if (editingContactId === contactId) {
        setEditingContactId(null);
        setShowAddContactForm(false);
      }
    }
  };

  const handleCancelContactForm = () => {
    setEditingContactId(null);
    setNewContactName('');
    setNewContactPhone('');
    setNewContactEmail('');
    setNewContactRole('Equipe');
    setShowAddContactForm(false);
  };

  const handleSaveContactForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim()) return;

    const saved = saveTeamContact({
      id: editingContactId || undefined,
      name: newContactName,
      phone: newContactPhone,
      email: newContactEmail,
      role: newContactRole
    });

    const refreshed = getTeamContacts();
    setAvailableContacts(refreshed);

    if (editingContactId) {
      setSelectedContacts((prev) => prev.map((c) => (c.id === editingContactId ? saved : c)));
    } else {
      setSelectedContacts((prev) => [...prev, saved]);
    }

    setEditingContactId(null);
    setNewContactName('');
    setNewContactPhone('');
    setNewContactEmail('');
    setNewContactRole('Equipe');
    setShowAddContactForm(false);
  };

  const handlePickFromNativePhonebook = async () => {
    if (typeof navigator !== 'undefined' && 'contacts' in navigator && (navigator as any).contacts?.select) {
      try {
        const props = ['name', 'tel', 'email'];
        const opts = { multiple: false };
        const results = await (navigator as any).contacts.select(props, opts);
        if (results && results.length > 0) {
          const chosen = results[0];
          const rawName = Array.isArray(chosen.name) && chosen.name[0] ? chosen.name[0] : '';
          const rawPhone = Array.isArray(chosen.tel) && chosen.tel[0] ? chosen.tel[0] : '';
          const rawEmail = Array.isArray(chosen.email) && chosen.email[0] ? chosen.email[0] : '';

          setEditingContactId(null);
          setNewContactName(rawName);
          setNewContactPhone(rawPhone);
          setNewContactEmail(rawEmail);
          setShowAddContactForm(true);
        }
      } catch (err) {
        console.log('Cancelado ou erro ao acessar agenda:', err);
      }
    } else {
      setEditingContactId(null);
      setShowAddContactForm(true);
    }
  };

  const contactGroups = useMemo(() => {
    const map: { [role: string]: TeamContact[] } = {};
    availableContacts.forEach((c) => {
      const grp = c.role || 'Equipe';
      if (!map[grp]) map[grp] = [];
      map[grp].push(c);
    });
    return Object.entries(map).map(([role, items]) => ({ role, items }));
  }, [availableContacts]);

  const handleTestSound = () => {
    setTestingSound(true);
    playSelectedAlarmSound(soundType, customSoundUrl);
    setTimeout(() => setTestingSound(false), 1200);
  };

  const handleCopyInvite = async () => {
    const currentData: Partial<Appointment> = {
      title: title || 'Compromisso',
      date,
      time,
      category,
      status,
      notes,
      contacts: selectedContacts
    };
    const copied = await copyAppointmentInvite(currentData);
    if (copied) {
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2500);
    }
  };

  const handleWhatsAppForward = (contact?: TeamContact) => {
    const currentData: Partial<Appointment> = {
      title: title || 'Compromisso',
      date,
      time,
      category,
      status,
      notes,
      contacts: selectedContacts
    };
    shareToWhatsApp(currentData, contact?.phone);
  };

  const handleEmailForward = () => {
    const currentData: Partial<Appointment> = {
      title: title || 'Compromisso',
      date,
      time,
      category,
      status,
      notes,
      contacts: selectedContacts
    };
    const targetEmails = selectedContacts.map((c) => c.email).filter(Boolean) as string[];
    shareToEmail(currentData, targetEmails);
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Por favor, informe um título para o compromisso.');
      return;
    }

    setSaving(true);
    setError(null);

    if (alarmEnabled) {
      requestAlarmPermissions().catch(() => {});
      if (syncNativeClock && time && status !== 'completed' && status !== 'cancelled') {
        try {
          setNativeAndroidAlarm(time, title.trim(), false);
        } catch {}
      }
    }

    if (soundType.startsWith('custom_') && customSoundUrl) {
      saveCustomAudioTrack(customSoundName || 'Meu Toque', customSoundUrl, soundType);
    }

    try {
      const savePromise = onSave({
        title: title.trim(),
        date,
        time,
        category,
        status,
        alarmEnabled,
        soundType,
        customSoundUrl: customSoundUrl || undefined,
        customSoundName: customSoundName || undefined,
        persistentNotification,
        notifyEmail,
        reminderMinutes,
        notes: notes.trim(),
        contacts: selectedContacts,
        sharedWithEmails: editingAppointment?.sharedWithEmails || selectedContacts.map((c) => c.email).filter(Boolean) as string[]
      });

      const timeoutPromise = new Promise((resolve) => setTimeout(resolve, 2500));
      await Promise.race([savePromise, timeoutPromise]);
      onClose();
    } catch (err: any) {
      console.error('Error saving appointment:', err);
      setError('Erro ao salvar compromisso. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editingAppointment || !onDelete) return;
    if (window.confirm('Tem certeza que deseja excluir este compromisso?')) {
      setSaving(true);
      try {
        await onDelete(editingAppointment.id);
        onClose();
      } catch (err) {
        console.error(err);
        setError('Erro ao excluir compromisso.');
      } finally {
        setSaving(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm transition-opacity overflow-hidden">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[94vh] max-h-[94dvh] overflow-hidden my-auto animate-fade-in">
        
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0 pr-2">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              {category === 'lembrete' ? <BellRing className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" /> : <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                {editingAppointment && editingAppointment.id
                  ? (category === 'lembrete' ? 'Editar Alarme / Lembrete' : 'Editar Compromisso')
                  : (category === 'lembrete' ? 'Novo Alarme com Bip Sonoro (Offline)' : 'Novo Compromisso')}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {category === 'lembrete'
                  ? 'Alarme sincronizado, disparado no celular de forma nativa e offline'
                  : 'Categorias organizadas, som do celular e notificação na barra'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition shrink-0"
            aria-label="Fechar"
            title="Fechar popup"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0 overflow-hidden">
          
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Aviso de Permissão de Notificações na Barra do Celular */}
            {notificationPermission === 'granted' ? (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-xl text-xs text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="font-semibold">Notificações autorizadas para a barra superior do telefone</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPermissionGuide(true)}
                  className="text-emerald-700 dark:text-emerald-400 font-bold hover:underline shrink-0 text-[11px] cursor-pointer"
                >
                  Verificar
                </button>
              </div>
            ) : (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 rounded-xl text-xs text-amber-950 dark:text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <BellRing className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Para o alarme aparecer na barra superior do seu telefone, autorize as notificações:</span>
                </div>
                <button
                  type="button"
                  onClick={handleRequestPermission}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-bold text-xs rounded-lg shadow-sm shrink-0 flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>Autorizar Notificações</span>
                </button>
              </div>
            )}

            {/* Title */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Título do Compromisso *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Reunião com diretoria, Consulta médica, Entrega de projeto"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            {/* Date & Time Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Data
                </label>
                <input
                  type="date"
                  required
                  min="2025-01-01"
                  value={date}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Horário
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => handleTimeChange(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Category & Status Grid com Títulos e Subtítulos Atualizados */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Categoria (Títulos & Subtítulos)
                </label>
                <select
                  value={category}
                  onChange={(e) => {
                    const newCat = e.target.value as CategoryType;
                    setCategory(newCat);
                    if (newCat === 'lembrete' || newCat === 'alarme' || newCat === 'geral_lembrete' || newCat === 'lembretes') {
                      setAlarmEnabled(true);
                    }
                  }}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none cursor-pointer"
                >
                  {CATEGORY_GROUPS.map((group) => (
                    <optgroup key={group.title} label={`${group.emoji} ${group.title}`}>
                      {group.items.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.badgeName} {item.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Status Inicial
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as AppointmentStatus)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none cursor-pointer"
                >
                  <option value="pending">🟣 Pendente (Roxo - Antes da hora)</option>
                  <option value="in_progress">🟡 Em Andamento (Amarelo - Alarme Ativo)</option>
                  <option value="completed">🟢 Concluído (Verde - Finalizado)</option>
                  <option value="cancelled">🔴 Cancelado (Vermelho - Desativado)</option>
                </select>
              </div>
            </div>

            {/* SEÇÃO 1: ALARME, SONS (NATIVOS / DOWNLOADS DO CELULAR) & NOTIFICAÇÃO FIXADA */}
            <div className="p-3.5 bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/90 dark:border-indigo-800/90 rounded-2xl space-y-3.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-indigo-950 dark:text-indigo-200 flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={alarmEnabled}
                    onChange={(e) => {
                      setAlarmEnabled(e.target.checked);
                      if (e.target.checked) playShortBip();
                    }}
                    className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer accent-indigo-600"
                  />
                  <Bell className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Alarme Sonoro & Notificação do Aparelho</span>
                </label>

                {alarmEnabled && (
                  <button
                    type="button"
                    onClick={handleTestSound}
                    disabled={testingSound}
                    className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 hover:text-indigo-900 dark:hover:text-white flex items-center gap-1.5 bg-white/90 dark:bg-slate-800 px-2.5 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-700 shadow-2xs transition"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{testingSound ? 'Tocando...' : 'Testar Som'}</span>
                  </button>
                )}
              </div>

              {alarmEnabled && (
                <div className="space-y-3 pt-2 border-t border-indigo-100 dark:border-indigo-900/60">
                  
                  {/* Escolha do Som / Toque */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                          <Volume2 className="w-3.5 h-3.5 text-indigo-500" />
                          <span>Tipo de Som / Toque:</span>
                        </label>
                      </div>

                      <select
                        value={soundType}
                        onChange={(e) => {
                          const newSound = e.target.value as AlarmSoundType;
                          setSoundType(newSound);
                          const matchingTrack = customTracks.find((t) => t.id === newSound);
                          if (matchingTrack) {
                            setCustomSoundUrl(matchingTrack.dataUrl);
                            setCustomSoundName(matchingTrack.name);
                            playSelectedAlarmSound(newSound, matchingTrack.dataUrl);
                          } else {
                            setCustomSoundUrl('');
                            setCustomSoundName('');
                            playSelectedAlarmSound(newSound);
                          }
                        }}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 rounded-xl text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      >
                        {/* Custom uploaded tracks from device */}
                        {customTracks.length > 0 && (
                          <optgroup label="📁 Sons do Seu Telefone / Downloads">
                            {customTracks.map((track) => (
                              <option key={track.id} value={track.id}>
                                🎵 {track.name} (Celular)
                              </option>
                            ))}
                          </optgroup>
                        )}

                        {/* Standard offline synthesized alarm sounds */}
                        <optgroup label="⏰ Toques Sintetizados da Agenda">
                          {ALARM_SOUND_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.icon} {opt.name}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-indigo-500" />
                        <span>Antecedência do Alarme:</span>
                      </label>
                      <select
                        value={reminderMinutes}
                        onChange={(e) => setReminderMinutes(parseInt(e.target.value, 10))}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 rounded-xl text-xs text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      >
                        <option value={0}>⏰ No horário exato marcado ({time || '00:00'})</option>
                        <option value={5}>⏱️ 5 minutos antes</option>
                        <option value={10}>⏱️ 10 minutos antes</option>
                        <option value={15}>⏱️ 15 minutos antes</option>
                        <option value={30}>⏱️ 30 minutos antes</option>
                        <option value={60}>⏳ 1 hora antes</option>
                        <option value={120}>⏳ 2 horas antes</option>
                        <option value={1440}>📅 1 dia antes (24h)</option>
                      </select>
                    </div>
                  </div>

                  {/* NOVO: SELETOR DE ARQUIVO DE SOM DO TELEFONE / PASTA DOWNLOADS */}
                  <div className="p-3 bg-indigo-100/50 dark:bg-slate-800/80 rounded-xl border border-indigo-200/80 dark:border-indigo-800/60 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-950 dark:text-indigo-200">
                        <FileMusic className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span>Escolher som do celular (Downloads / Músicas / Toques):</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1 bg-white dark:bg-indigo-900 hover:bg-indigo-50 text-indigo-700 dark:text-indigo-200 rounded-lg text-xs font-bold border border-indigo-300 dark:border-indigo-700 shadow-2xs flex items-center gap-1.5 transition"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Carregar Arquivo (.mp3 / .wav)</span>
                      </button>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac"
                        onChange={handleAudioFileUpload}
                        className="hidden"
                      />
                    </div>

                    {customSoundName ? (
                      <div className="p-2 bg-emerald-50 dark:bg-emerald-950/60 rounded-lg border border-emerald-300 dark:border-emerald-700 flex items-center justify-between text-xs text-emerald-950 dark:text-emerald-200">
                        <span className="truncate flex items-center gap-1.5">
                          <span>✅</span>
                          <span>Som ativo: <strong>{customSoundName}</strong></span>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setCustomSoundUrl('');
                            setCustomSoundName('');
                            setSoundType(getDefaultAlarmSound());
                          }}
                          className="text-rose-600 hover:text-rose-800 dark:text-rose-400 text-[11px] font-bold ml-2 shrink-0"
                        >
                          Usar toque padrão
                        </button>
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Você pode selecionar qualquer áudio salvo no seu telefone (como músicas baixadas ou gravações).
                      </p>
                    )}
                  </div>

                  {/* Fixação na barra de notificação (Android / iPhone / Windows) */}
                  <div className="p-3 bg-white/80 dark:bg-slate-800/80 rounded-xl border border-indigo-100 dark:border-indigo-900/50 space-y-2">
                    <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Pin className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>Comportamento na Barra Superior (Celular & Computador):</span>
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <label
                        className={`p-2.5 rounded-xl border cursor-pointer flex items-start gap-2 transition ${
                          persistentNotification
                            ? 'bg-indigo-50 dark:bg-indigo-950/70 border-indigo-500 text-indigo-950 dark:text-indigo-200 font-semibold'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <input
                          type="radio"
                          name="notif_style"
                          checked={persistentNotification}
                          onChange={() => setPersistentNotification(true)}
                          className="mt-0.5 text-indigo-600"
                        />
                        <div>
                          <strong className="block text-xs">📌 Fixado na Barra Superior</strong>
                          <span className="text-[10px] opacity-80 leading-tight block">
                            Fica fixo na barra do telefone e no topo do app até excluir ou marcar como <strong>Concluído (Verde)</strong>.
                          </span>
                        </div>
                      </label>

                      <label
                        className={`p-2.5 rounded-xl border cursor-pointer flex items-start gap-2 transition ${
                          !persistentNotification
                            ? 'bg-indigo-50 dark:bg-indigo-950/70 border-indigo-500 text-indigo-950 dark:text-indigo-200 font-semibold'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <input
                          type="radio"
                          name="notif_style"
                          checked={!persistentNotification}
                          onChange={() => setPersistentNotification(false)}
                          className="mt-0.5 text-indigo-600"
                        />
                        <div>
                          <strong className="block text-xs">💬 Simples / Flutuante</strong>
                          <span className="text-[10px] opacity-80 leading-tight block">
                            Exibe contador no ícone do sino/app e alerta flutuante na tela até <strong>Concluir</strong> ou excluir.
                          </span>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Sincronização Garantida com Despertador do Celular Android (Tela Apagada) */}
                  <div className="p-3 bg-amber-500/10 border border-amber-500/40 rounded-xl space-y-2.5">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                        <div>
                          <p className="text-xs font-bold text-amber-950 dark:text-amber-200">
                            Tocar Garantido com Tela Apagada e Celular Bloqueado (Xiaomi / Samsung)
                          </p>
                          <p className="text-[11px] text-amber-900/80 dark:text-amber-300/80 leading-tight">
                            Envia o horário direto para o Despertador nativo do Android (toca alto mesmo com tela desligada, app fechado ou Bluetooth conectado).
                          </p>
                        </div>
                      </div>
                      {time && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowAndroidAlarmModal(true);
                          }}
                          className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs shrink-0 transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>Ativar no Despertador Celular</span>
                        </button>
                      )}
                    </div>
                    <label className="flex items-center gap-2 pt-1.5 border-t border-amber-500/20 text-[11px] font-semibold text-amber-950 dark:text-amber-200 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={syncNativeClock}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setSyncNativeClock(checked);
                          try {
                            localStorage.setItem('agenda_hp_auto_native_clock', String(checked));
                          } catch {}
                        }}
                        className="w-4 h-4 rounded accent-amber-500 cursor-pointer"
                      />
                      <span>⏰ Programar automaticamente no Despertador do Celular ao salvar</span>
                    </label>
                  </div>

                  {/* Alerta por E-mail */}
                  <div className="flex items-center justify-between pt-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={notifyEmail}
                        onChange={(e) => setNotifyEmail(e.target.checked)}
                        className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer accent-indigo-600"
                      />
                      <Mail className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Notificação / Alerta por E-mail</span>
                    </label>

                    {notifyEmail && (
                      <button
                        type="button"
                        onClick={handleEmailForward}
                        className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 flex items-center gap-1 underline"
                      >
                        Disparar E-mail Agora
                      </button>
                    )}
                  </div>

                </div>
              )}
            </div>

            {/* SEÇÃO 2: EQUIPE, CONTATOS & SINCRONIZAÇÃO (AGENDA DE TRABALHO) */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    Equipe & Contatos da Agenda de Trabalho
                  </span>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {/* Puxar da Agenda Nativa do Celular */}
                  <button
                    type="button"
                    onClick={handlePickFromNativePhonebook}
                    className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 hover:text-indigo-900 bg-indigo-50 dark:bg-indigo-950/80 px-2.5 py-1 rounded-lg border border-indigo-200 dark:border-indigo-800 flex items-center gap-1 transition shadow-2xs cursor-pointer"
                    title="Puxar contato diretamente da agenda telefônica nativa do seu celular"
                  >
                    <Smartphone className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>Agenda do Celular</span>
                  </button>

                  {/* Adicionar Manual */}
                  <button
                    type="button"
                    onClick={() => {
                      if (showAddContactForm && !editingContactId) {
                        setShowAddContactForm(false);
                      } else {
                        setEditingContactId(null);
                        setNewContactName('');
                        setNewContactPhone('');
                        setNewContactEmail('');
                        setNewContactRole('Equipe');
                        setShowAddContactForm(true);
                      }
                    }}
                    className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:text-emerald-800 bg-emerald-50 dark:bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800 flex items-center gap-1 transition cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>{showAddContactForm && !editingContactId ? 'Ocultar' : '+ Novo Contato / Número'}</span>
                  </button>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Selecione os participantes para encaminhar via WhatsApp, e-mail ou sincronizar na mesma agenda de trabalho compartilhada:
              </p>

              {/* Subformulário para Adicionar ou Editar Contato */}
              {showAddContactForm && (
                <div className="p-3 bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700/80 rounded-xl space-y-2.5 animate-fade-in shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                      {editingContactId ? <Edit2 className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                      <span>{editingContactId ? 'Editar Contato da Agenda:' : 'Cadastrar Novo Integrante / Telefone na Agenda:'}</span>
                    </span>
                    {editingContactId && (
                      <span className="text-[10px] bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-full font-semibold">
                        Modo Edição
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <input
                      type="text"
                      placeholder="Nome completo (Ex: Pedrinho Recife)"
                      value={newContactName}
                      onChange={(e) => setNewContactName(e.target.value)}
                      className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    />
                    <input
                      type="tel"
                      placeholder="WhatsApp c/ DDD (Ex: 81 99999-9999)"
                      value={newContactPhone}
                      onChange={(e) => setNewContactPhone(e.target.value)}
                      className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    />
                    <input
                      type="email"
                      placeholder="E-mail (opcional)"
                      value={newContactEmail}
                      onChange={(e) => setNewContactEmail(e.target.value)}
                      className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    />
                    <select
                      value={newContactRole}
                      onChange={(e) => setNewContactRole(e.target.value)}
                      className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    >
                      <option value="Equipe">💼 Equipe / Colaborador</option>
                      <option value="Gerência">👔 Gerência / Admin</option>
                      <option value="Cliente">🤝 Cliente / Fornecedor</option>
                      <option value="Família">🏡 Família / Pessoal</option>
                    </select>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleCancelContactForm}
                      className="px-2.5 py-1 text-slate-500 hover:text-slate-700 text-xs"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveContactForm}
                      className="px-3.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{editingContactId ? 'Salvar Alterações' : 'Salvar Integrante'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Lista de Contatos: Máximo 2 grupos e 2 números por grupo na visão padrão */}
              {availableContacts.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 p-3 bg-white dark:bg-slate-900 rounded-xl text-center border border-slate-200 dark:border-slate-700">
                  Nenhum contato cadastrado. Clique em "+ Novo Contato" ou "Agenda do Celular" para adicionar.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {(showAllContacts ? contactGroups : contactGroups.slice(0, 2)).map((grp) => {
                    const contactsToShow = showAllContacts ? grp.items : grp.items.slice(0, 2);
                    return (
                      <div key={grp.role} className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300 px-1">
                          <span className="flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                            {grp.role}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {grp.items.length} {grp.items.length === 1 ? 'número' : 'números'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {contactsToShow.map((contact) => {
                            const isChecked = selectedContacts.some((c) => c.id === contact.id);
                            return (
                              <div
                                key={contact.id}
                                onClick={() => handleToggleContact(contact)}
                                className={`p-2 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition ${
                                  isChecked
                                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-950 dark:text-emerald-100 font-medium shadow-2xs'
                                    : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-300'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => {}}
                                    className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 accent-emerald-600 shrink-0"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <span className="font-semibold block truncate">{contact.name}</span>
                                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">
                                      {contact.phone ? formatDisplayPhone(contact.phone) : contact.email || contact.role}
                                    </span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-0.5 shrink-0 ml-1">
                                  {contact.phone && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleWhatsAppForward(contact);
                                      }}
                                      title={`Enviar via WhatsApp para ${contact.name}`}
                                      className="p-1 hover:bg-emerald-100 dark:hover:bg-emerald-900 rounded text-emerald-600 dark:text-emerald-400"
                                    >
                                      <Send className="w-3.5 h-3.5" />
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={(e) => handleStartEditContact(contact, e)}
                                    title="Editar contato"
                                    className="p-1 hover:bg-amber-100 dark:hover:bg-amber-950/60 text-slate-400 hover:text-amber-600 rounded transition"
                                  >
                                    <Edit2 className="w-3 h-3" />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={(e) => handleDeleteContact(contact.id, e)}
                                    title="Excluir contato"
                                    className="p-1 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-slate-400 hover:text-rose-600 rounded transition"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  {/* Botão de Alternância: Ver mais números / Ocultar adicionais */}
                  {(availableContacts.length > 2 || contactGroups.length > 2) && (
                    <button
                      type="button"
                      onClick={() => setShowAllContacts(!showAllContacts)}
                      className="w-full py-1.5 px-3 bg-white dark:bg-slate-800/90 hover:bg-slate-100 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center justify-center gap-1.5 transition cursor-pointer shadow-2xs"
                    >
                      {showAllContacts ? (
                        <>
                          <ChevronUp className="w-3.5 h-3.5" />
                          <span>Recolher contatos (mostrar apenas 2 grupos e 2 números)</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-3.5 h-3.5" />
                          <span>
                            Ver todos os contatos ({availableContacts.length - (contactGroups.slice(0, 2).reduce((acc, g) => acc + Math.min(2, g.items.length), 0))} oculto(s))
                          </span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              )}

              {/* Botões de Ação Rápida de Encaminhamento */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-700/80">
                <button
                  type="button"
                  onClick={() => handleWhatsAppForward()}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition"
                  title="Abrir WhatsApp com o resumo pronto deste agendamento"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Encaminhar no WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={handleEmailForward}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
                  title="Abrir cliente de e-mail com o compromisso pronto"
                >
                  <Mail className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Enviar por E-mail</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ml-auto"
                  title="Copiar texto formatado do compromisso"
                >
                  {copyFeedback ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-600">Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-500" />
                      <span>Copiar Convite</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Notes (Anotações) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-amber-500" />
                  <span>Anotações / Observações</span>
                </label>
              </div>
              <textarea
                rows={3}
                placeholder="Escreva detalhes da reunião, links, pautas ou endereços..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Sticky Actions Footer */}
          <div className="sticky bottom-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
            {editingAppointment ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-3 py-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl text-xs font-semibold flex items-center gap-1 transition"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Excluir</span>
                </button>

                <a
                  href={generateGoogleCalendarUrl(editingAppointment)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition border border-indigo-200 dark:border-indigo-800"
                >
                  <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                  <span className="hidden sm:inline">Google Agenda</span>
                  <ExternalLink className="w-3 h-3 text-indigo-400" />
                </a>

                {time && (
                  <button
                    type="button"
                    onClick={() => setShowAndroidAlarmModal(true)}
                    className="px-3 py-2 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 text-amber-700 dark:text-amber-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition border border-amber-200 dark:border-amber-800 cursor-pointer"
                    title="Definir no Relógio / Despertador Nativo ou Calendário do Celular"
                  >
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span className="hidden sm:inline">Despertador Celular</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {time && (
                  <button
                    type="button"
                    onClick={() => setShowAndroidAlarmModal(true)}
                    className="px-3 py-2 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 text-amber-700 dark:text-amber-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition border border-amber-200 dark:border-amber-800 cursor-pointer"
                    title="Definir no Relógio / Despertador Nativo ou Calendário do Celular"
                  >
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span className="hidden sm:inline">Despertador Celular</span>
                  </button>
                )}
              </div>
            )}

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 sm:px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-500/20 flex items-center gap-1.5 transition"
              >
                {saving ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Salvar Compromisso</span>
                  </>
                )}
              </button>
            </div>
          </div>

        </form>

      </div>

      {/* Modal Interativo de Ajuda para Autorização de Notificações */}
      <NotificationPermissionModal
        isOpen={showPermissionGuide}
        onClose={() => setShowPermissionGuide(false)}
        permissionStatus={notificationPermission}
        onRequestPermission={async () => {
          const granted = await requestAlarmPermissions();
          const current = getNotificationPermissionStatus();
          setNotificationPermission(current);
          return granted || current === 'granted';
        }}
        onTestNotification={() => {
          playSelectedAlarmSound(soundType, customSoundUrl, true);
        }}
      />

      {/* Modal de Escolha e Garantia de Alarme no Celular */}
      <AndroidAlarmOptionsModal
        isOpen={showAndroidAlarmModal}
        onClose={() => setShowAndroidAlarmModal(false)}
        time={time}
        title={title || 'Compromisso Agenda HP'}
        dateStr={date}
      />
    </div>
  );
};
