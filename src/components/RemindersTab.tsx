import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Appointment, AppointmentStatus, AlarmSoundType } from '../types';
import {
  Bell,
  BellRing,
  Clock,
  Calendar,
  Plus,
  Send,
  Edit2,
  Trash2,
  Timer,
  Check,
  RotateCcw,
  Smartphone,
  Sun,
  Volume2,
  Play,
  Upload,
  FileMusic,
  Pin,
  CheckCircle2,
  X
} from 'lucide-react';
import { formatDateToISO, normalizeDateStr } from '../lib/dateUtils';
import { getEffectiveStatus } from '../lib/colorUtils';
import { generateGoogleCalendarUrl } from '../lib/googleCalendar';
import {
  ALARM_SOUND_OPTIONS,
  getDefaultAlarmSound,
  playShortBip,
  playSelectedAlarmSound,
  getCustomAudioTracks,
  saveCustomAudioTrack,
  predecodeCustomAudio,
  CustomAudioTrack
} from '../lib/alarmSound';
import { testDelayedAlarm, setNativeAndroidAlarm } from '../lib/alarmManager';
import { AndroidAlarmOptionsModal } from './AndroidAlarmOptionsModal';

interface RemindersTabProps {
  appointments: Appointment[];
  currentTime: Date;
  onSaveReminder: (
    reminderData: Omit<Appointment, 'id' | 'userId' | 'userEmail' | 'createdAt' | 'updatedAt'>,
    explicitEditId?: string
  ) => Promise<void>;
  onEditReminder?: (reminder: Appointment) => void;
  onDeleteReminder: (id: string) => void | Promise<void>;
  onToggleStatus: (id: string, newStatus: AppointmentStatus) => void | Promise<void>;
  onSnoozeReminder: (id: string, minutesToAdd: number) => Promise<void>;
}

export const RemindersTab: React.FC<RemindersTabProps> = ({
  appointments,
  currentTime,
  onSaveReminder,
  onEditReminder,
  onDeleteReminder,
  onToggleStatus,
  onSnoozeReminder
}) => {
  const [filter, setFilter] = useState<'pending' | 'all' | 'completed'>('pending');
  const [showAddForm, setShowAddForm] = useState(false);
  const [formMode, setFormMode] = useState<'reminder' | 'alarm'>('reminder');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(formatDateToISO(new Date()));
  const [time, setTime] = useState('09:00');
  const [reminderMinutes, setReminderMinutes] = useState(0);
  const [soundType, setSoundType] = useState<AlarmSoundType>(getDefaultAlarmSound());
  const [customSoundUrl, setCustomSoundUrl] = useState<string>('');
  const [customSoundName, setCustomSoundName] = useState<string>('');
  const [customTracks, setCustomTracks] = useState<CustomAudioTrack[]>(() => getCustomAudioTracks());
  const [persistentNotification, setPersistentNotification] = useState(true);
  const [syncNativeClock, setSyncNativeClock] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && localStorage.getItem('agenda_hp_auto_native_clock') === 'true';
    } catch {
      return false;
    }
  });
  const [editingStatus, setEditingStatus] = useState<AppointmentStatus>('pending');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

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

  // Filter reminders: either explicitly categorized as 'lembrete'/'alarme', or having alarmEnabled / reminderMinutes
  const reminders = useMemo(() => {
    return appointments.filter((a) => {
      const isExplicitReminder =
        a.category === 'lembrete' ||
        a.category === 'lembretes' ||
        a.category === 'alarme' ||
        a.category === 'alarm' ||
        a.category === 'geral_lembrete';
      const hasAlarmOrReminder = a.alarmEnabled !== false && Boolean(a.time);
      return isExplicitReminder || hasAlarmOrReminder;
    }).sort((a, b) => {
      const aKey = `${normalizeDateStr(a.date)}T${a.time || '00:00'}`;
      const bKey = `${normalizeDateStr(b.date)}T${b.time || '00:00'}`;
      return aKey.localeCompare(bKey);
    });
  }, [appointments]);

  const pendingReminders = useMemo(() => {
    return reminders.filter((r) => {
      const eff = getEffectiveStatus(r, currentTime);
      return eff === 'pending' || eff === 'in_progress';
    });
  }, [reminders, currentTime]);

  const completedReminders = useMemo(() => {
    return reminders.filter((r) => getEffectiveStatus(r, currentTime) === 'completed');
  }, [reminders, currentTime]);

  const displayedReminders = useMemo(() => {
    if (filter === 'pending') return pendingReminders;
    if (filter === 'completed') return completedReminders;
    return reminders;
  }, [filter, pendingReminders, completedReminders, reminders]);

  const [testingDelayed, setTestingDelayed] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [wakeLockSentinel, setWakeLockSentinel] = useState<any>(null);

  useEffect(() => {
    return () => {
      if (wakeLockSentinel) {
        try {
          wakeLockSentinel.release();
        } catch {}
      }
    };
  }, [wakeLockSentinel]);

  const handleToggleWakeLock = async () => {
    if (wakeLockActive && wakeLockSentinel) {
      try {
        await wakeLockSentinel.release();
        setWakeLockSentinel(null);
        setWakeLockActive(false);
      } catch {}
    } else {
      if (typeof navigator !== 'undefined' && 'wakeLock' in navigator) {
        try {
          const sentinel = await (navigator as any).wakeLock.request('screen');
          setWakeLockSentinel(sentinel);
          setWakeLockActive(true);
          sentinel.addEventListener('release', () => {
            setWakeLockActive(false);
            setWakeLockSentinel(null);
          });
        } catch (err) {
          console.warn('Wake Lock not available:', err);
        }
      }
    }
  };

  const handleTestDelayedScreenOff = async () => {
    setTestingDelayed(true);
    setCountdown(5);
    await testDelayedAlarm(5);
    let sec = 5;
    const interval = setInterval(() => {
      sec -= 1;
      setCountdown(sec);
      if (sec <= 0) {
        clearInterval(interval);
        setTestingDelayed(false);
        setCountdown(null);
      }
    }, 1000);
  };

  const [alarmModalData, setAlarmModalData] = useState<{
    isOpen: boolean;
    time: string;
    title: string;
    dateStr?: string;
  }>({
    isOpen: false,
    time: '08:00',
    title: 'Lembrete Agenda HP',
    dateStr: ''
  });

  const handleTestNativeAndroidClock = () => {
    const d = new Date(Date.now() + 60 * 1000); // 1 minute from now
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    setAlarmModalData({
      isOpen: true,
      time: `${hh}:${mm}`,
      title: 'Teste Despertador Agenda HP',
      dateStr: formatDateToISO(d)
    });
  };

  const handleStartEdit = (reminder: Appointment) => {
    setEditingId(reminder.id);
    setTitle(reminder.title || '');
    setDate(normalizeDateStr(reminder.date || formatDateToISO(new Date())));
    setTime(reminder.time || '09:00');
    setReminderMinutes(reminder.reminderMinutes || 0);
    setSoundType(reminder.soundType || getDefaultAlarmSound());
    setCustomSoundUrl(reminder.customSoundUrl || '');
    setCustomSoundName(reminder.customSoundName || '');
    setPersistentNotification(reminder.persistentNotification !== false);
    const eff = getEffectiveStatus(reminder, currentTime);
    setEditingStatus(eff === 'in_progress' ? 'in_progress' : 'pending');
    setNotes(reminder.notes || '');
    setFormMode(reminder.category === 'alarme' ? 'alarm' : 'reminder');

    let tracks = getCustomAudioTracks();
    if (reminder.soundType?.startsWith('custom_') || reminder.customSoundName) {
      const soundId = reminder.soundType || 'custom_saved';
      const soundName = reminder.customSoundName || 'Meu Toque (Celular)';
      if (!tracks.some((t) => t.id === soundId || t.name === soundName)) {
        tracks = [
          {
            id: soundId,
            name: soundName,
            dataUrl: reminder.customSoundUrl || '',
            uploadedAt: Date.now()
          },
          ...tracks
        ];
      }
    }
    setCustomTracks(tracks);

    setShowAddForm(true);

    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleCancelForm = () => {
    setShowAddForm(false);
    setEditingId(null);
    setTitle('');
    setNotes('');
    setCustomSoundUrl('');
    setCustomSoundName('');
    setReminderMinutes(0);
    setEditingStatus('pending');
    setSoundType(getDefaultAlarmSound());
  };

  const handleSubmitNew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (soundType.startsWith('custom_') && customSoundUrl) {
      saveCustomAudioTrack(customSoundName || 'Meu Toque', customSoundUrl, soundType);
    }

    if (syncNativeClock && time && (!editingId || editingStatus !== 'completed')) {
      try {
        setNativeAndroidAlarm(time, title.trim(), false);
      } catch {}
    }

    setIsSubmitting(true);
    try {
      const isAlarm = formMode === 'alarm';
      const savePromise = onSaveReminder(
        {
          title: title.trim(),
          date: normalizeDateStr(date),
          time: time || '09:00',
          category: isAlarm ? 'alarme' : 'lembrete',
          status: editingId ? editingStatus : 'pending',
          alarmEnabled: true,
          soundType,
          customSoundUrl: customSoundUrl || undefined,
          customSoundName: customSoundName || undefined,
          reminderMinutes: isAlarm ? 0 : reminderMinutes,
          notes: notes.trim(),
          persistentNotification
        },
        editingId || undefined
      );

      const timeoutPromise = new Promise((resolve) => setTimeout(resolve, 3000));
      await Promise.race([savePromise, timeoutPromise]);

      handleCancelForm();
    } catch (err) {
      console.error('Error saving reminder/alarm:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleShareToWhatsApp = (reminder: Appointment) => {
    const textLines = [
      `⏰ *LEMBRETE - AGENDA HP*`,
      `📌 *${reminder.title}*`,
      `📅 Data: ${reminder.date}`,
      reminder.time ? `🕐 Horário: ${reminder.time}` : '',
      reminder.notes ? `📝 Anotações: ${reminder.notes}` : '',
      ``,
      `📲 Acompanhe em: ${typeof window !== 'undefined' ? window.location.origin : ''}`
    ].filter(Boolean).join('\n');

    const encoded = encodeURIComponent(textLines);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank', 'noopener,noreferrer');
  };

  const handleOpenGoogleCalendar = (reminder: Appointment) => {
    const url = generateGoogleCalendarUrl(reminder);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-4">
      {/* Top Banner & Stats */}
      <div className="bg-gradient-to-r from-indigo-900/90 via-purple-900/90 to-indigo-950 p-4 sm:p-5 rounded-2xl border border-indigo-500/30 text-white shadow-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/30 border border-indigo-400/40 flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-bold flex items-center gap-2">
                <span>Central de Lembretes & Alertas</span>
                <span className="px-2 py-0.5 bg-indigo-500/40 text-indigo-200 text-[10px] font-bold rounded-full">
                  {pendingReminders.length} pendente{pendingReminders.length === 1 ? '' : 's'}
                </span>
              </h4>
              <p className="text-xs text-indigo-200/80">
                Lembretes sincronizados com WhatsApp, Google Agenda do celular e alarme sonoro
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {/* Wake Lock Desk Mode Toggle */}
            <button
              type="button"
              onClick={handleToggleWakeLock}
              title={
                wakeLockActive
                  ? 'A tela ficará sempre ligada (ideal para mesa de trabalho ou cabeceira)'
                  : 'Clique para impedir que o celular apague a tela enquanto você estiver com o app aberto'
              }
              className={`px-3 py-2 rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 transition cursor-pointer ${
                wakeLockActive
                  ? 'bg-amber-400 text-slate-950 font-black ring-2 ring-amber-300 animate-pulse'
                  : 'bg-white/10 hover:bg-white/20 text-indigo-100 border border-white/20'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              <span>{wakeLockActive ? '💡 Tela Sempre Acesa' : 'Manter Tela Acesa'}</span>
            </button>

            {/* Test Alarm with Screen Off button */}
            <button
              type="button"
              onClick={handleTestDelayedScreenOff}
              disabled={testingDelayed}
              title="Programa um alarme sonoro para daqui a 5 segundos para você poder bloquear a tela do celular e testar"
              className="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              <Timer className="w-3.5 h-3.5 text-slate-950" />
              <span>{countdown !== null ? `⏱️ Apague a tela! ${countdown}s...` : 'Testar Tela Apagada (5s)'}</span>
            </button>

            {/* Test Native Android Clock Alarm */}
            <button
              type="button"
              onClick={handleTestNativeAndroidClock}
              title="Define um alarme para daqui a 1 minuto direto no aplicativo de Relógio do seu celular Android (garantido com tela apagada e sem internet)"
              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-white" />
              <span>Despertador Celular (1 min)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (showAddForm && formMode === 'reminder' && !editingId) {
                  setShowAddForm(false);
                } else {
                  setEditingId(null);
                  setFormMode('reminder');
                  setShowAddForm(true);
                }
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold shadow-md flex items-center justify-center gap-1.5 transition cursor-pointer ${
                showAddForm && formMode === 'reminder' && !editingId
                  ? 'bg-indigo-700 text-white ring-2 ring-indigo-400'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>{showAddForm && formMode === 'reminder' && !editingId ? 'Fechar' : '+ Novo Lembrete'}</span>
            </button>

            {/* Botão + Alarme */}
            <button
              type="button"
              onClick={() => {
                if (showAddForm && formMode === 'alarm' && !editingId) {
                  setShowAddForm(false);
                } else {
                  setEditingId(null);
                  setFormMode('alarm');
                  setShowAddForm(true);
                  try { playShortBip(); } catch {}
                }
              }}
              title="Criar Alarme Sonoro com disparo nativo e offline no telefone"
              className={`px-3.5 py-2 rounded-xl text-xs font-bold shadow-md flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95 ${
                showAddForm && formMode === 'alarm' && !editingId
                  ? 'bg-amber-400 text-slate-950 font-black ring-2 ring-amber-300'
                  : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-amber-500/20'
              }`}
            >
              <BellRing className="w-4 h-4 stroke-[2.5]" />
              <span>{showAddForm && formMode === 'alarm' && !editingId ? 'Fechar' : '+ Alarme'}</span>
            </button>
          </div>
        </div>

        {/* Informações sobre som e tela em descanso */}
        <div className="mt-3.5 pt-3.5 border-t border-indigo-800/60 space-y-2 text-xs text-indigo-100">
          <div className="flex items-center justify-between">
            <span className="font-bold flex items-center gap-1.5 text-amber-300">
              <Smartphone className="w-4 h-4 text-amber-400" />
              <span>Como o Alarme e Lembrete Funcionam com a Tela em Modo Descanso / Bloqueada:</span>
            </span>
            <span className="text-[10px] bg-amber-500/20 text-amber-200 border border-amber-400/30 px-2 py-0.5 rounded-full font-bold">
              Android & iOS
            </span>
          </div>
          <p className="text-[11px] text-indigo-200/90 leading-relaxed">
            Para garantir que o alarme toque mesmo quando o celular estiver com a tela apagada ou no bolso:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] pt-1">
            <div className="p-2.5 bg-black/20 rounded-xl border border-white/10 space-y-1">
              <strong className="text-amber-300 block">1. Economia de Bateria</strong>
              <span>Nas Configurações do Android &gt; Chrome (ou Agenda HP) &gt; Economia de Bateria &gt; Selecione <strong>"Sem restrições"</strong>.</span>
            </div>
            <div className="p-2.5 bg-black/20 rounded-xl border border-white/10 space-y-1">
              <strong className="text-emerald-300 block">2. Notificações no Topo</strong>
              <span>O ícone de sino 🔔 fica ativo na barra de status (ao lado do 5G) monitorando seus alarmes.</span>
            </div>
            <div className="p-2.5 bg-black/20 rounded-xl border border-white/10 space-y-1">
              <strong className="text-purple-300 block">3. Modo Cabeceira / Mesa</strong>
              <span>Ative <strong>"💡 Manter Tela Acesa"</strong> acima se quiser monitorar a tela sem que ela apague.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Form to Add / Edit Reminder or Alarm */}
      {showAddForm && (
        <div ref={formRef}>
          <form
            onSubmit={handleSubmitNew}
            className="p-4 sm:p-5 bg-white dark:bg-slate-900 border-2 border-indigo-300 dark:border-indigo-700 rounded-2xl shadow-lg space-y-4 animate-fade-in"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <span className="text-xs font-bold text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5">
                {editingId ? (
                  <>
                    <Edit2 className="w-4 h-4 text-indigo-500" />
                    <span className="text-indigo-600 dark:text-indigo-300 font-extrabold">Editar Alarme / Lembrete</span>
                  </>
                ) : formMode === 'alarm' ? (
                  <>
                    <BellRing className="w-4 h-4 text-amber-500" />
                    <span className="text-amber-600 dark:text-amber-400 font-extrabold">Cadastrar Novo Alarme com Bip Sonoro (Offline)</span>
                    <span className="px-1.5 py-0.5 text-[10px] bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 rounded-md font-bold">Nativo Celular</span>
                  </>
                ) : (
                  <>
                    <Bell className="w-4 h-4 text-indigo-500" />
                    <span className="text-indigo-600 dark:text-indigo-300 font-extrabold">Cadastrar Novo Lembrete com Alarme Sonoro</span>
                  </>
                )}
              </span>
              <button
                type="button"
                onClick={handleCancelForm}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs cursor-pointer rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {formMode === 'alarm' ? 'Título do Alarme / Motivo *' : 'O que você precisa lembrar? *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={
                    formMode === 'alarm'
                      ? 'Ex: Despertar, Reunião urgente, Tomar remédio, Ligar para cliente...'
                      : 'Ex: Tomar remédio, Ligar para cliente, Reunião de equipe...'
                  }
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {formMode === 'alarm' ? 'Data do Alarme' : 'Data do Lembrete'}
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Horário do Alarme
                </label>
                <input
                  type="time"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Avisar com Antecedência
                </label>
                <select
                  value={reminderMinutes}
                  onChange={(e) => setReminderMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs cursor-pointer"
                >
                  <option value={0}>⏰ No horário exato marcado ({time || '00:00'})</option>
                  <option value={5}>⏱️ 5 minutos antes</option>
                  <option value={10}>⏱️ 10 minutos antes</option>
                  <option value={15}>⏱️ 15 minutos antes</option>
                  <option value={30}>⏱️ 30 minutos antes</option>
                  <option value={60}>🕐 1 hora antes</option>
                  <option value={1440}>📅 1 dia antes (24h)</option>
                </select>
              </div>

              {/* SEÇÃO COMPLETA: ESCOLHA DO TIPO DO SOM / ALARME */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <Volume2 className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Tipo do Som / Alarme:</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => playSelectedAlarmSound(soundType, customSoundUrl)}
                    className="text-[10px] text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 font-bold cursor-pointer bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-md"
                    title="Ouvir demonstração do som"
                  >
                    <Play className="w-2.5 h-2.5 fill-current" />
                    <span>Testar Som</span>
                  </button>
                </div>
                <select
                  value={soundType}
                  onChange={(e) => {
                    const val = e.target.value as AlarmSoundType;
                    setSoundType(val);
                    const matchingTrack = customTracks.find((t) => t.id === val);
                    if (matchingTrack) {
                      setCustomSoundUrl(matchingTrack.dataUrl);
                      setCustomSoundName(matchingTrack.name);
                      playSelectedAlarmSound(val, matchingTrack.dataUrl);
                    } else {
                      setCustomSoundUrl('');
                      setCustomSoundName('');
                      playSelectedAlarmSound(val);
                    }
                  }}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium cursor-pointer"
                >
                  {/* Arquivos carregados do celular */}
                  {customTracks.length > 0 && (
                    <optgroup label="📁 Sons do Seu Telefone / Músicas">
                      {customTracks.map((track) => (
                        <option key={track.id} value={track.id}>
                          🎵 {track.name} (Celular)
                        </option>
                      ))}
                    </optgroup>
                  )}

                  {/* Toques sintetizados da agenda */}
                  <optgroup label="⏰ Toques Sintetizados da Agenda">
                    {ALARM_SOUND_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.icon} {opt.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              {/* Upload de som personalizado do telefone */}
              <div className="sm:col-span-2 p-3 bg-indigo-50/60 dark:bg-slate-800/80 rounded-xl border border-indigo-200 dark:border-indigo-800/60 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-950 dark:text-indigo-200">
                    <FileMusic className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>Usar som do celular (Downloads / Músicas / Toques):</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1 bg-white dark:bg-indigo-900 hover:bg-indigo-50 text-indigo-700 dark:text-indigo-200 rounded-lg text-xs font-bold border border-indigo-300 dark:border-indigo-700 shadow-2xs flex items-center gap-1.5 transition cursor-pointer"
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
                    <span className="truncate flex items-center gap-1.5 font-medium">
                      <span>✅</span>
                      <span>Som selecionado: <strong>{customSoundName}</strong></span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomSoundUrl('');
                        setCustomSoundName('');
                        setSoundType(getDefaultAlarmSound());
                      }}
                      className="text-rose-600 hover:text-rose-800 dark:text-rose-400 text-[11px] font-bold ml-2 shrink-0 cursor-pointer"
                    >
                      Voltar ao padrão
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Você pode escolher qualquer arquivo de áudio ou música salva no seu aparelho.
                  </p>
                )}
              </div>

              {/* Estilo da Notificação: Fixado vs Simples / Flutuante */}
              <div className="sm:col-span-2 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5">
                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Pin className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Exibição do Alarme (Barra Superior ou Ícone Flutuante):</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label
                    className={`p-2 rounded-lg border cursor-pointer flex items-center gap-2 text-xs transition ${
                      persistentNotification
                        ? 'bg-indigo-50 dark:bg-indigo-950/70 border-indigo-500 text-indigo-950 dark:text-indigo-200 font-bold'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="rem_notif_style"
                      checked={persistentNotification}
                      onChange={() => setPersistentNotification(true)}
                      className="accent-indigo-600"
                    />
                    <span>📌 Fixado na Barra Superior (5G)</span>
                  </label>
                  <label
                    className={`p-2 rounded-lg border cursor-pointer flex items-center gap-2 text-xs transition ${
                      !persistentNotification
                        ? 'bg-indigo-50 dark:bg-indigo-950/70 border-indigo-500 text-indigo-950 dark:text-indigo-200 font-bold'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="rem_notif_style"
                      checked={!persistentNotification}
                      onChange={() => setPersistentNotification(false)}
                      className="accent-indigo-600"
                    />
                    <span>💬 Simples / Flutuante (No Ícone)</span>
                  </label>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-[11px] font-semibold text-amber-900 dark:text-amber-300 cursor-pointer select-none">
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
                    <span>⏰ Programar também no Despertador do Celular ao salvar (Xiaomi / Samsung)</span>
                  </label>
                  {time && (
                    <button
                      type="button"
                      onClick={() =>
                        setAlarmModalData({
                          isOpen: true,
                          time,
                          title: title.trim() || 'Lembrete Agenda HP',
                          dateStr: normalizeDateStr(date)
                        })
                      }
                      className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-[11px] shrink-0 transition cursor-pointer"
                    >
                      Ativar no Despertador Agora
                    </button>
                  )}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Anotações ou Detalhes (Opcional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Ex: Endereço, telefone, observações importantes..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={handleCancelForm}
                className="px-3.5 py-1.5 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5 cursor-pointer"
              >
                {isSubmitting ? (
                  <span className="animate-pulse">Salvando...</span>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>
                      {editingId
                        ? 'Atualizar Lembrete'
                        : formMode === 'alarm'
                        ? 'Salvar Alarme Offline'
                        : 'Salvar Lembrete'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
        <div className="inline-flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
          <button
            type="button"
            onClick={() => setFilter('pending')}
            className={`px-3 py-1 rounded-lg transition cursor-pointer ${
              filter === 'pending'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            ⏰ Pendentes ({pendingReminders.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-lg transition cursor-pointer ${
              filter === 'all'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Todos ({reminders.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('completed')}
            className={`px-3 py-1 rounded-lg transition cursor-pointer ${
              filter === 'completed'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            ✅ Concluídos ({completedReminders.length})
          </button>
        </div>

        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Mostrando {displayedReminders.length} lembrete{displayedReminders.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Reminders List */}
      {displayedReminders.length === 0 ? (
        <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-500 flex items-center justify-center">
            <Bell className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {filter === 'pending'
              ? 'Nenhum lembrete pendente!'
              : filter === 'completed'
              ? 'Nenhum lembrete concluído ainda.'
              : 'Nenhum lembrete cadastrado.'}
          </h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Clique no botão acima para adicionar um lembrete com horário, escolha de som do alarme e envio fácil pelo WhatsApp.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setFormMode('reminder');
              setShowAddForm(true);
            }}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Criar Primeiro Lembrete</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {displayedReminders.map((reminder) => {
            const effectiveStatus = getEffectiveStatus(reminder, currentTime);
            const isCompleted = effectiveStatus === 'completed';
            const isInProgress = effectiveStatus === 'in_progress';
            const isPending = effectiveStatus === 'pending';
            const matchingSound = ALARM_SOUND_OPTIONS.find((s) => s.id === reminder.soundType);
            const soundDisplay = reminder.customSoundName
              ? `🎵 ${reminder.customSoundName}`
              : matchingSound
              ? `${matchingSound.icon} ${matchingSound.name}`
              : '🔔 Bip Digital';

            return (
              <div
                key={reminder.id}
                className={`p-3.5 bg-white dark:bg-slate-900 rounded-2xl border transition shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                  isCompleted
                    ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/20'
                    : isInProgress
                    ? 'border-amber-300 dark:border-amber-700 bg-amber-50/30'
                    : 'border-purple-200/80 dark:border-purple-900/60 hover:border-indigo-300'
                }`}
              >
                {/* Left: Info */}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-xs font-bold truncate ${
                        isCompleted
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {reminder.title}
                    </span>

                    {isPending && (
                      <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 text-[10px] font-bold rounded-full">
                        🟣 Pendente
                      </span>
                    )}

                    {isInProgress && (
                      <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[10px] font-bold rounded-full">
                        🟡 Em Andamento
                      </span>
                    )}

                    {isCompleted && (
                      <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold rounded-full">
                        ✅ Concluído
                      </span>
                    )}

                    {/* Sound Badge */}
                    <span
                      className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold rounded-md flex items-center gap-1 border border-indigo-200/60 dark:border-indigo-800/60 cursor-pointer"
                      onClick={() => playSelectedAlarmSound(reminder.soundType, reminder.customSoundUrl)}
                      title="Clique para ouvir o som configurado deste lembrete"
                    >
                      <Volume2 className="w-2.5 h-2.5" />
                      <span>{soundDisplay}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 flex-wrap">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-indigo-500" />
                      <span>{reminder.date}</span>
                    </span>

                    {reminder.time && (
                      <span className="flex items-center gap-1 font-bold text-indigo-600 dark:text-indigo-400">
                        <Clock className="w-3 h-3" />
                        <span>{reminder.time}</span>
                      </span>
                    )}

                    {reminder.reminderMinutes !== undefined && reminder.reminderMinutes > 0 && (
                      <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 px-1.5 py-0.5 rounded">
                        Antecedência: {reminder.reminderMinutes} min
                      </span>
                    )}

                    {reminder.persistentNotification !== false ? (
                      <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                        <Pin className="w-2.5 h-2.5 text-indigo-500" />
                        <span>Barra 5G</span>
                      </span>
                    ) : (
                      <span className="text-[10px] bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 rounded flex items-center gap-0.5 font-semibold">
                        <Bell className="w-2.5 h-2.5 text-amber-600" />
                        <span>Flutuante (Ícone)</span>
                      </span>
                    )}
                  </div>

                  {reminder.notes && (
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-1">
                      {reminder.notes}
                    </p>
                  )}
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-1.5 flex-wrap self-end sm:self-center shrink-0">
                  {/* Status Toggle Button */}
                  {!isCompleted ? (
                    <>
                      {!isInProgress ? (
                        <button
                          type="button"
                          onClick={() => onToggleStatus(reminder.id, 'in_progress')}
                          className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 dark:bg-amber-950 dark:hover:bg-amber-900 text-amber-800 dark:text-amber-300 rounded-lg text-xs font-bold transition cursor-pointer"
                          title="Mover para Em Andamento (Amarelo - alarme continua ativo até Concluir)"
                        >
                          ▶ Iniciar (Amarelo)
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onToggleStatus(reminder.id, 'pending')}
                          className="px-2 py-1 bg-purple-100 hover:bg-purple-200 dark:bg-purple-950 dark:hover:bg-purple-900 text-purple-800 dark:text-purple-300 rounded-lg text-[11px] font-bold transition cursor-pointer"
                          title="Voltar para Pendente (Roxo)"
                        >
                          🟣 Pendente
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onToggleStatus(reminder.id, 'completed')}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1 transition cursor-pointer"
                        title="Marcar como Concluído"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Concluir</span>
                      </button>

                      {/* Adiar Menu */}
                      <button
                        type="button"
                        onClick={() => onSnoozeReminder(reminder.id, 15)}
                        className="px-2 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                        title="Adiar por 15 minutos"
                      >
                        <Timer className="w-3.5 h-3.5" />
                        <span>+15m</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onToggleStatus(reminder.id, 'pending')}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                      title="Reabrir Lembrete"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reabrir</span>
                    </button>
                  )}

                  {/* Test Sound Button */}
                  <button
                    type="button"
                    onClick={() => playSelectedAlarmSound(reminder.soundType, reminder.customSoundUrl)}
                    className="p-1.5 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 rounded-lg transition cursor-pointer"
                    title="Ouvir som deste lembrete"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>

                  {/* Send to WhatsApp */}
                  <button
                    type="button"
                    onClick={() => handleShareToWhatsApp(reminder)}
                    className="p-1.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 rounded-lg transition cursor-pointer"
                    title="Enviar Lembrete pelo WhatsApp"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>

                  {/* Google Calendar Intent for Native Android Alarm */}
                  <button
                    type="button"
                    onClick={() => handleOpenGoogleCalendar(reminder)}
                    className="p-1.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 rounded-lg transition cursor-pointer"
                    title="Adicionar ao Google Agenda / Celular para tocar com tela apagada"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                  </button>

                  {/* Native Android Alarm Clock Intent */}
                    {reminder.time && (
                      <button
                        type="button"
                        onClick={() =>
                          setAlarmModalData({
                            isOpen: true,
                            time: reminder.time || '08:00',
                            title: reminder.title || 'Lembrete Agenda HP',
                            dateStr: reminder.date
                          })
                        }
                        className="p-1.5 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 rounded-lg transition cursor-pointer flex items-center gap-1 text-[11px] font-bold"
                        title="Definir no Relógio / Despertador Nativo ou Calendário do Celular"
                      >
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        <span className="hidden sm:inline">Despertador</span>
                      </button>
                    )}

                  {/* Edit - directly in RemindersTab */}
                  <button
                    type="button"
                    onClick={() => handleStartEdit(reminder)}
                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 rounded-lg transition cursor-pointer"
                    title="Editar Lembrete e Trocar Som"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Deseja excluir este lembrete?')) {
                        onDeleteReminder(reminder.id);
                      }
                    }}
                    className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950 text-slate-400 hover:text-rose-600 rounded-lg transition cursor-pointer"
                    title="Excluir Lembrete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de Escolha e Garantia de Alarme no Celular */}
      <AndroidAlarmOptionsModal
        isOpen={alarmModalData.isOpen}
        onClose={() => setAlarmModalData((prev) => ({ ...prev, isOpen: false }))}
        time={alarmModalData.time}
        title={alarmModalData.title}
        dateStr={alarmModalData.dateStr}
      />
    </div>
  );
};
