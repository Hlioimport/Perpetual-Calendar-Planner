import React, { useState, useEffect, useRef } from 'react';
import { Appointment, AlarmSoundType } from '../types';
import {
  Bell,
  Volume2,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  Smartphone,
  WifiOff,
  ShieldCheck,
  Sparkles,
  Pin,
  Music,
  Check,
  Upload,
  FileMusic,
  Trash2,
  Timer,
  ShieldAlert,
  Play,
  Monitor,
  Cpu,
  Sun
} from 'lucide-react';
import {
  playSelectedAlarmSound,
  ALARM_SOUND_OPTIONS,
  getDefaultAlarmSound,
  setDefaultAlarmSound,
  getCustomAudioTracks,
  saveCustomAudioTrack,
  deleteCustomAudioTrack,
  CustomAudioTrack
} from '../lib/alarmSound';
import {
  requestAlarmPermissions,
  getNotificationPermissionStatus,
  testAlarmSound,
  testDelayedAlarm,
  testWindowsDesktopToast
} from '../lib/alarmManager';
import {
  startBackgroundKeeper,
  isWakeLockPreferenceEnabled,
  setWakeLockPreferenceEnabled
} from '../lib/backgroundAlarmKeeper';
import {
  getNativeBridgeDiagnostics,
  testNativeAlarmBridge,
  requestScreenWakeLock,
  releaseScreenWakeLock,
  isScreenWakeLockActive,
  checkNativeExactAlarmStatus,
  openNativeExactAlarmSettings,
  stopAllNativeAlarms,
  getNativeScheduledAlarms,
  getDetailedNativePermissionStatus,
  NativeBridgeDiagnostics,
  NativePermissionStatusReport
} from '../lib/nativeAlarmBridge';

interface AlarmSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointments: Appointment[];
}

export const AlarmSettingsModal: React.FC<AlarmSettingsModalProps> = ({
  isOpen,
  onClose,
  appointments
}) => {
  const [permissionStatus, setPermissionStatus] = useState<'granted' | 'denied' | 'default'>('default');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);
  const [testingDelayed, setTestingDelayed] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [currentDefaultSound, setCurrentDefaultSound] = useState<AlarmSoundType>('digital');
  const [customTracks, setCustomTracks] = useState<CustomAudioTrack[]>([]);
  const [diagnostics, setDiagnostics] = useState<NativeBridgeDiagnostics | null>(null);
  const [wakeLockActive, setWakeLockActive] = useState<boolean>(false);
  const [exactAlarmStatus, setExactAlarmStatus] = useState<'granted' | 'denied' | 'unsupported'>('unsupported');
  const [nativeScheduledCount, setNativeScheduledCount] = useState<number>(0);
  const [detailedPermStatus, setDetailedPermStatus] = useState<NativePermissionStatusReport | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPermissionStatus(getNotificationPermissionStatus());
      setCurrentDefaultSound(getDefaultAlarmSound());
      setCustomTracks(getCustomAudioTracks());
      setDiagnostics(getNativeBridgeDiagnostics());
      setWakeLockActive(isWakeLockPreferenceEnabled() || isScreenWakeLockActive());
      checkNativeExactAlarmStatus().then(setExactAlarmStatus).catch(() => {});
      getNativeScheduledAlarms().then((list) => setNativeScheduledCount(list.length)).catch(() => {});
      getDetailedNativePermissionStatus().then(setDetailedPermStatus).catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleRequestPermission = async () => {
    const granted = await requestAlarmPermissions();
    setPermissionStatus(granted ? 'granted' : 'denied');
    if (granted) {
      setFeedback('🎉 Permissão de notificações concedida com sucesso!');
      playSelectedAlarmSound(currentDefaultSound);
    } else {
      setFeedback('Permissão negada. O alarme tocará pelo som sintetizado e pela barra superior do app.');
    }
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('audio/') && !file.name.match(/\.(mp3|wav|ogg|m4a|aac|flac)$/i)) {
      setFeedback('Por favor, escolha um arquivo de áudio válido (.mp3, .wav, .m4a)');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const cleanName = file.name.replace(/\.[^/.]+$/, '');
      const saved = saveCustomAudioTrack(cleanName, dataUrl);
      const updated = getCustomAudioTracks();
      setCustomTracks(updated);
      setCurrentDefaultSound(saved.id);
      setDefaultAlarmSound(saved.id);
      setFeedback(`📁 Som do celular "${saved.name}" adicionado com sucesso!`);
      playSelectedAlarmSound(saved.id, dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteCustomTrack = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = deleteCustomAudioTrack(id);
    setCustomTracks(updated);
    if (currentDefaultSound === id) {
      setCurrentDefaultSound('digital');
      setDefaultAlarmSound('digital');
    }
    setFeedback('Toque personalizado removido.');
  };

  const handleTestSelected = (sound: AlarmSoundType) => {
    playSelectedAlarmSound(sound);
    const customMatch = customTracks.find((t) => t.id === sound);
    const name = customMatch ? customMatch.name : ALARM_SOUND_OPTIONS.find((s) => s.id === sound)?.name;
    setFeedback(`🔔 Tocando prévia: ${name}`);
  };

  const handleSelectDefaultSound = (sound: AlarmSoundType) => {
    setCurrentDefaultSound(sound);
    setDefaultAlarmSound(sound);
    handleTestSelected(sound);
  };

  const handleTestChime = async () => {
    setTesting(true);
    setFeedback('🔔 Disparando alarme com notificação persistente na barra...');
    await testAlarmSound();
    setTimeout(() => {
      setTesting(false);
    }, 1200);
  };

  const handleTestDelayedScreenOff = async () => {
    setTestingDelayed(true);
    setCountdown(5);
    setFeedback('⏱️ Alarme programado para daqui a 5 segundos! BLOQUEIE ou APAGUE a tela do celular agora para testar!');

    // Start background keeper audio track so Android does not sleep the tab
    startBackgroundKeeper();

    // Trigger single unified delayed alarm (sound + vibration + notification, zero echo)
    await testDelayedAlarm(5, currentDefaultSound);

    let cur = 5;
    const interval = setInterval(() => {
      cur -= 1;
      setCountdown(cur);
      if (cur <= 0) {
        clearInterval(interval);
        setTestingDelayed(false);
        setCountdown(null);
        setFeedback('🔔 O alarme disparou! Toque em "Concluir" para finalizar ou "Em Andamento" para pausar o toque atual.');
      }
    }, 1000);
  };

  const handleTestNativeBridge = async () => {
    playSelectedAlarmSound('bip', undefined, true);
    const res = await testNativeAlarmBridge(5);
    setFeedback(`${res.supported ? '✅' : 'ℹ️'} [${res.engine}] ${res.message}`);
    setDiagnostics(getNativeBridgeDiagnostics());
    checkNativeExactAlarmStatus().then(setExactAlarmStatus).catch(() => {});
    getNativeScheduledAlarms().then((list) => setNativeScheduledCount(list.length)).catch(() => {});
    getDetailedNativePermissionStatus().then(setDetailedPermStatus).catch(() => {});
  };

  const handleStopAllNative = async () => {
    const ok = await stopAllNativeAlarms();
    setFeedback(
      ok
        ? '🔕 Todos os alarmes sonoros ativos do serviço nativo foram silenciados.'
        : 'ℹ️ Nenhum toque nativo ativo em execução no momento.'
    );
  };

  const handleRequestExactAlarmSetting = async () => {
    const opened = await openNativeExactAlarmSettings();
    if (opened) {
      setFeedback('⚙️ Abrindo configurações de "Alarmes e Lembretes Exatos" do Android. Ative para a Agenda HP!');
    }
    setTimeout(() => {
      checkNativeExactAlarmStatus().then(setExactAlarmStatus).catch(() => {});
      getDetailedNativePermissionStatus().then(setDetailedPermStatus).catch(() => {});
    }, 1500);
  };

  const handleTestWindowsToast = async () => {
    const res = await testWindowsDesktopToast();
    setPermissionStatus(getNotificationPermissionStatus());
    setDiagnostics(getNativeBridgeDiagnostics());
    setFeedback(`${res.ok ? '✅' : '⚠️'} ${res.message}`);
  };

  const handleToggleWakeLock = async () => {
    if (wakeLockActive) {
      await releaseScreenWakeLock();
      setWakeLockPreferenceEnabled(false);
      setWakeLockActive(false);
      setFeedback('🌙 Modo Sentinela desativado. A tela voltará a apagar normalmente.');
    } else {
      const ok = await requestScreenWakeLock();
      setWakeLockPreferenceEnabled(true);
      setWakeLockActive(ok);
      if (ok) {
        setFeedback('☀️ Modo Sentinela ativo! A tela permanecerá acesa enquanto o app estiver aberto para garantir disparo 100% no horário.');
      } else {
        setFeedback('⚠️ Seu navegador ou janela atual não permitiu travar a tela acesa automaticamente.');
      }
    }
  };

  // Filter upcoming appointments with alarm enabled (both Pendente & Em Andamento stay active)
  const upcomingAlarms = appointments
    .filter((a) => a.alarmEnabled !== false && a.status !== 'cancelled' && a.status !== 'completed' && a.time)
    .sort((a, b) => (a.date + a.time!).localeCompare(b.date + b.time!))
    .slice(0, 8);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/75 backdrop-blur-sm transition-opacity overflow-hidden">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] max-h-[92dvh] overflow-hidden my-auto animate-fade-in">
        
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Central de Alarmes & Notificações
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Toques do celular, sons nativos e notificação fixada na barra
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition shrink-0"
            aria-label="Fechar"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">
          
          {/* Status Card */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Notificações na Barra do Celular (Android / Windows):
              </span>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                  permissionStatus === 'granted'
                    ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300'
                    : 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300'
                }`}
              >
                {permissionStatus === 'granted' ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Ativado no Sistema</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Requer Ativação</span>
                  </>
                )}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {permissionStatus !== 'granted' && (
                <button
                  type="button"
                  onClick={handleRequestPermission}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Permitir Notificações no Celular</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleTestChime}
                disabled={testing}
                className="px-3.5 py-2 bg-slate-200/80 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
              >
                <Volume2 className="w-4 h-4 text-indigo-500" />
                <span>{testing ? 'Disparando...' : 'Testar Alarme Completo'}</span>
              </button>
            </div>
          </div>

          {/* Destaque: Notificação Fixada até 'Em Andamento' */}
          <div className="p-3.5 bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/90 dark:border-indigo-800/90 rounded-2xl flex items-start gap-3">
            <Pin className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <strong className="block text-indigo-950 dark:text-indigo-200 font-bold">
                Alarme Contínuo (Pendente &amp; Em Andamento)
              </strong>
              <p className="text-[11px] text-indigo-900/90 dark:text-indigo-300 leading-relaxed">
                Tanto no modo <strong>🟣 Pendente</strong> quanto em <strong>🟡 Em Andamento</strong>, o alarme permanece ativo até você excluir ou marcar como <strong>🟢 Concluído</strong>. Na opção <strong>📌 Fixado</strong> fica na barra superior; em <strong>💬 Simples / Flutuante</strong> aparece no contador do ícone do sino e em aviso flutuante na tela.
              </p>
            </div>
          </div>

          {/* NOVO: CARREGAR SOM DO CELULAR / DOWNLOADS */}
          <div className="p-3.5 bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-800/70 rounded-2xl space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <FileMusic className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Sons do Telefone (Downloads / Músicas):</span>
              </span>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs transition"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>+ Carregar Arquivo de Som</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac"
                onChange={handleAudioUpload}
                className="hidden"
              />
            </div>

            {customTracks.length > 0 ? (
              <div className="space-y-1.5 pt-1">
                {customTracks.map((track) => {
                  const isSelected = currentDefaultSound === track.id;
                  return (
                    <div
                      key={track.id}
                      onClick={() => handleSelectDefaultSound(track.id)}
                      className={`p-2.5 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition ${
                        isSelected
                          ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-500 text-emerald-950 dark:text-emerald-100 font-semibold shadow-2xs'
                          : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base">🎵</span>
                        <div className="min-w-0">
                          <span className="block truncate font-bold">{track.name}</span>
                          <span className="text-[10px] text-slate-500 block">Arquivo carregado do celular</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 ml-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTestSelected(track.id);
                          }}
                          className="px-2 py-1 bg-white dark:bg-slate-700 hover:bg-indigo-50 text-[11px] rounded-lg border border-slate-200 dark:border-slate-600 text-indigo-600 dark:text-indigo-300 flex items-center gap-1"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>Ouvir</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleDeleteCustomTrack(track.id, e)}
                          title="Excluir arquivo de áudio"
                          className="p-1 text-slate-400 hover:text-rose-500 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                            <Check className="w-3 h-3" />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Você pode carregar arquivos de áudio (.mp3, .wav, .m4a) que estejam nos seus downloads ou músicas do telefone para usar como alarme.
              </p>
            )}
          </div>

          {/* Escolha do Toque Padrão da Agenda */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Music className="w-4 h-4 text-indigo-500" />
                <span>Toques Sintetizados Integrados:</span>
              </h4>
              <span className="text-[10px] text-slate-500">100% offline</span>
            </div>

            <div className="space-y-1.5">
              {ALARM_SOUND_OPTIONS.map((opt) => {
                const isSelected = currentDefaultSound === opt.id;
                return (
                  <div
                    key={opt.id}
                    onClick={() => handleSelectDefaultSound(opt.id)}
                    className={`p-2.5 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition ${
                      isSelected
                        ? 'bg-indigo-50 dark:bg-indigo-950/70 border-indigo-500 text-indigo-950 dark:text-indigo-100 font-semibold shadow-2xs'
                        : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-base">{opt.icon}</span>
                      <div className="min-w-0">
                        <span className="block truncate">{opt.name}</span>
                        <span className="text-[10px] opacity-75 block truncate font-normal">
                          {opt.description}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTestSelected(opt.id);
                        }}
                        title="Ouvir prévia"
                        className="px-2 py-1 bg-white dark:bg-slate-700 hover:bg-indigo-50 text-[11px] rounded-lg border border-slate-200 dark:border-slate-600 text-indigo-600 dark:text-indigo-300 flex items-center gap-1"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>Ouvir</span>
                      </button>

                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {feedback && (
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-200 rounded-xl text-xs font-medium flex items-center gap-2 animate-fade-in">
              <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          {/* Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/60 rounded-xl flex items-start gap-2.5 text-xs text-emerald-950 dark:text-emerald-200">
              <WifiOff className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-semibold">100% Offline & Sintetizado</strong>
                <span className="text-[11px] text-emerald-800 dark:text-emerald-300">
                  Os tons são gerados pela Web Audio API do celular, sem precisar de internet.
                </span>
              </div>
            </div>

            <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-900/60 rounded-xl flex items-start gap-2.5 text-xs text-indigo-950 dark:text-indigo-200">
              <Smartphone className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-semibold">Segundo Plano & Tela Apagada</strong>
                <span className="text-[11px] text-indigo-800 dark:text-indigo-300">
                  O Service Worker monitora os horários mesmo com o app minimizado no bolso.
                </span>
              </div>
            </div>
          </div>

          {/* Card Especial: Como Despertar com a Tela Apagada no Xiaomi / Android */}
          <div className="p-3.5 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-indigo-500/10 border border-amber-300 dark:border-amber-700/60 rounded-2xl space-y-2.5 text-xs text-slate-800 dark:text-slate-200">
            <div className="flex items-center justify-between">
              <span className="font-bold flex items-center gap-1.5 text-amber-900 dark:text-amber-200">
                <Smartphone className="w-4 h-4 text-amber-600" />
                <span>Alarme com a Tela Apagada (Descanso)</span>
              </span>
              <span className="px-2 py-0.5 bg-amber-200/80 dark:bg-amber-950 text-amber-900 dark:text-amber-300 font-bold text-[10px] rounded-full">
                Xiaomi / Android
              </span>
            </div>

            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              Nos celulares Xiaomi (MIUI/HyperOS) e Android modernos, o sistema congela aplicativos em segundo plano para poupar bateria. Para garantir que o alarme toque no horário mesmo com a tela bloqueada:
            </p>

            <div className="p-2.5 bg-white/80 dark:bg-slate-900/80 rounded-xl space-y-2 text-[11px] border border-amber-200 dark:border-slate-700">
              <div className="font-bold text-amber-800 dark:text-amber-300">
                Checklist Xiaomi (HyperOS / MIUI) &amp; Samsung Galaxy (One UI):
              </div>
              <div className="flex items-start gap-1.5">
                <span className="font-bold text-amber-700 dark:text-amber-400 shrink-0">1.</span>
                <span><strong>Inicialização automática (Xiaomi):</strong> Segurança / Permissões &gt; Inicialização automática &gt; ative <strong>Agenda HP</strong>.</span>
              </div>
              <div className="flex items-start gap-1.5">
                <span className="font-bold text-amber-700 dark:text-amber-400 shrink-0">2.</span>
                <span><strong>Bateria sem restrições:</strong> Config. &gt; Apps &gt; Agenda HP &gt; Bateria &gt; selecione <strong>&quot;Sem restrições / Não restrito&quot;</strong>.</span>
              </div>
              <div className="flex items-start gap-1.5">
                <span className="font-bold text-amber-700 dark:text-amber-400 shrink-0">3.</span>
                <span><strong>Suspensão profunda (Samsung):</strong> Assistência do Aparelho &gt; Bateria &gt; Limites de uso em segundo plano &gt; adicione em <strong>&quot;Nunca suspender&quot;</strong>.</span>
              </div>
              <div className="flex items-start gap-1.5">
                <span className="font-bold text-amber-700 dark:text-amber-400 shrink-0">4.</span>
                <span><strong>Alarmes e lembretes exatos + Notificações:</strong> Libere <strong>&quot;Alarmes e lembretes&quot;</strong>, <strong>&quot;Exibir na tela de bloqueio&quot;</strong> e <strong>&quot;Permitir som&quot;</strong>.</span>
              </div>
            </div>

            {/* Botão de Teste com Tela Apagada */}
            <div className="pt-1">
              <button
                type="button"
                onClick={handleTestDelayedScreenOff}
                disabled={testingDelayed}
                className="w-full py-2.5 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer"
              >
                <Timer className="w-4 h-4" />
                <span>
                  {countdown !== null
                    ? `⏱️ Bloqueie a tela agora! Tocará em ${countdown}s...`
                    : '⏱️ Testar Alarme em 5s (Bloqueie a Tela para Testar)'}
                </span>
              </button>
            </div>
          </div>

          {/* Card Diagnóstico Multi-Plataforma (Android Bridge & Windows Toast) */}
          {diagnostics && (
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold flex items-center gap-1.5 text-slate-900 dark:text-white">
                  <Cpu className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Diagnóstico Multi-Plataforma (Android / Windows)</span>
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                    diagnostics.hasAgendaAlarmPlugin
                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                      : diagnostics.canWakeCpuScreenOff
                      ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                      : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {diagnostics.hasAgendaAlarmPlugin
                    ? 'Despertador Nativo OK'
                    : diagnostics.canWakeCpuScreenOff
                    ? 'Ponte Nativa Ativa'
                    : 'Modo Web / PWA'}
                </span>
              </div>

              <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1">
                <div className="font-bold text-slate-800 dark:text-slate-100 text-[11px]">
                  Ambiente detectado: {diagnostics.platformLabel}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  {diagnostics.summary}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">Despertador Nativo:</span>
                  <span className={`font-bold ${diagnostics.hasAgendaAlarmPlugin ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600'}`}>
                    {diagnostics.hasAgendaAlarmPlugin
                      ? `Ativo (${nativeScheduledCount})`
                      : diagnostics.hasKotlinAndroidAlarm
                      ? 'WebView Kotlin'
                      : 'Somente APK Nativo'}
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">Alarme Exato:</span>
                  <span
                    className={`font-bold ${
                      exactAlarmStatus === 'granted'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : exactAlarmStatus === 'denied'
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-500'
                    }`}
                  >
                    {exactAlarmStatus === 'granted'
                      ? 'Autorizado'
                      : exactAlarmStatus === 'denied'
                      ? 'Bloqueado'
                      : 'N/A (Web)'}
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">Service Worker:</span>
                  <span className={`font-bold ${diagnostics.hasServiceWorker ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600'}`}>
                    {diagnostics.hasServiceWorker ? 'Ativo Offline' : 'Indisponível'}
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">Bateria / Sistema:</span>
                  <span
                    className={`font-bold ${
                      detailedPermStatus?.batteryOptimizationIgnored
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : diagnostics.notificationPermission === 'granted'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-600'
                    }`}
                  >
                    {detailedPermStatus
                      ? detailedPermStatus.batteryOptimizationIgnored
                        ? 'Sem Restrição'
                        : 'Verificar Bateria'
                      : diagnostics.notificationPermission === 'granted'
                      ? 'Toast Liberado'
                      : 'Requer Permissão'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleTestNativeBridge}
                  className="py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[11px] font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Testar Ponte Nativa (Kotlin/Capacitor)</span>
                </button>

                <button
                  type="button"
                  onClick={handleTestWindowsToast}
                  className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-[11px] font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Monitor className="w-3.5 h-3.5 text-sky-400" />
                  <span>Testar Toast no Windows / Desktop</span>
                </button>
              </div>

              {diagnostics.canWakeCpuScreenOff && (
                <button
                  type="button"
                  onClick={handleStopAllNative}
                  className="w-full py-2 px-3 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-900 dark:text-white rounded-xl text-[11px] font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5 text-rose-500" />
                  <span>🔕 Silenciar Todos os Alarmes Ativos (ForegroundService)</span>
                </button>
              )}

              {exactAlarmStatus === 'denied' && (
                <button
                  type="button"
                  onClick={handleRequestExactAlarmSetting}
                  className="w-full py-2 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[11px] font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>⚠️ Autorizar &quot;Alarmes e Lembretes Exatos&quot; no Android</span>
                </button>
              )}

              {diagnostics.hasWakeLock && (
                <button
                  type="button"
                  onClick={handleToggleWakeLock}
                  className={`w-full py-2 px-3 rounded-xl text-[11px] font-bold transition flex items-center justify-center gap-1.5 border cursor-pointer ${
                    wakeLockActive
                      ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-400 text-amber-900 dark:text-amber-200'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
                  }`}
                >
                  <Sun className={`w-3.5 h-3.5 ${wakeLockActive ? 'text-amber-600' : 'text-slate-400'}`} />
                  <span>
                    {wakeLockActive
                      ? '☀️ Modo Sentinela ATIVO (Mantém tela acesa p/ alarmes)'
                      : '☀️ Ativar Modo Sentinela (Impedir tela de dormir c/ app aberto)'}
                  </span>
                </button>
              )}
            </div>
          )}

          {/* Scheduled Alarms List */}
          <div>
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center justify-between">
              <span>Próximos Alarmes Agendados:</span>
              <span className="text-[11px] font-normal text-slate-500">
                {upcomingAlarms.length} programado(s)
              </span>
            </h4>

            {upcomingAlarms.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl text-center">
                Nenhum compromisso com alarme agendado no momento.
              </p>
            ) : (
              <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
                {upcomingAlarms.map((appt) => (
                  <div
                    key={appt.id}
                    className="p-2.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between"
                  >
                    <div className="truncate max-w-[240px]">
                      <span className="font-semibold text-slate-900 dark:text-white block truncate">
                        {appt.title}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <span>{appt.date}</span>
                        <span className="text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {appt.time}
                        </span>
                        <span className="text-indigo-600 font-medium">
                          {appt.persistentNotification !== false ? '📌 Fixado' : '💬 Flutuante (Ícone)'}
                        </span>
                      </span>
                    </div>

                    <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded-md text-[10px] font-bold">
                      🔔 Ativo
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
          >
            Concluir
          </button>
        </div>

      </div>
    </div>
  );
};
