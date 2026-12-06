/**
 * Native Alarm Bridge (Capacitor AgendaAlarmPlugin + Kotlin WebAppInterface + LocalNotifications + Cordova)
 *
 * Conecta o Web App / PWA da Agenda HP diretamente ao despertador nativo Android:
 * 1. AgendaAlarm (Plugin Capacitor nativo com AlarmManager.setAlarmClock + AlarmPlaybackService ForegroundService + MediaPlayer)
 * 2. window.AndroidAlarm (Ponte @JavascriptInterface para WebView Kotlin)
 * 3. Capacitor LocalNotifications / Cordova (fallbacks)
 * 4. Notificações Toast / Web + Service Worker (Navegadores e Windows)
 */
import { Appointment } from '../types';
import { normalizeDateStr } from './dateUtils';

export interface AgendaAlarmSchedulePayload {
  id: number;
  alarmKey: string;
  apptId: string;
  title: string;
  message: string;
  triggerAtMs: number;
  status: string;
  alarmType: 'reminder' | 'exact';
  persistentNotification: boolean;
  soundType: string;
}

export interface NativePermissionStatusReport {
  notifications: string;
  exactAlarm: string;
  batteryOptimizationIgnored?: boolean;
  manufacturer?: string;
  nativeAlarmServiceReady: boolean;
}

export interface NativeBridgeDiagnostics {
  platform:
    | 'android-capacitor-native-alarm'
    | 'android-kotlin-bridge'
    | 'android-capacitor'
    | 'android-cordova'
    | 'android-web'
    | 'windows-pwa'
    | 'windows-browser'
    | 'other';
  platformLabel: string;
  hasAgendaAlarmPlugin: boolean;
  hasKotlinAndroidAlarm: boolean;
  hasCapacitorLocalNotifications: boolean;
  hasCordovaLocalNotifications: boolean;
  hasServiceWorker: boolean;
  hasWakeLock: boolean;
  notificationPermission: 'granted' | 'denied' | 'default' | 'unsupported';
  isStandalonePwa: boolean;
  isOfflineReady: boolean;
  canWakeCpuScreenOff: boolean;
  manufacturerHint: 'xiaomi' | 'samsung' | 'android' | 'windows' | 'other';
  summary: string;
}

declare global {
  interface Window {
    AndroidAlarm?: {
      setSystemAlarm?: (timeInMillis: number, message: string, alarmKey?: string) => boolean | void;
      setExactAlarm?: (id: number, timeInMillis: number, title: string, message: string, apptId?: string) => boolean | void;
      cancelSystemAlarm?: (id: number) => void;
      stopAlarm?: (apptId?: string) => void;
      hasExactAlarmPermission?: () => boolean;
      openExactAlarmSettings?: () => void;
      getScheduledAlarmsCount?: () => number;
    };
    Capacitor?: {
      isNativePlatform?: () => boolean;
      Plugins?: {
        AgendaAlarm?: {
          schedule?: (options: AgendaAlarmSchedulePayload) => Promise<{
            ok: boolean;
            error?: string;
            exactAlarmGranted?: boolean;
          }>;
          cancel?: (options: { apptId?: string; alarmKey?: string }) => Promise<{
            ok: boolean;
            cancelledCount?: number;
          }>;
          stop?: (options?: { apptId?: string }) => Promise<{ ok: boolean }>;
          stopAll?: () => Promise<{ ok: boolean }>;
          getPermissionStatus?: () => Promise<NativePermissionStatusReport>;
          requestExactAlarmPermission?: () => Promise<{ opened: boolean }>;
          rescheduleAll?: (options: { alarms: AgendaAlarmSchedulePayload[] }) => Promise<{
            ok: boolean;
            scheduledCount: number;
            failedCount: number;
            error?: string;
          }>;
          getScheduledAlarms?: () => Promise<{
            alarms: Array<{
              alarmKey: string;
              apptId: string;
              title: string;
              triggerAtMs: number;
              status: string;
            }>;
          }>;
          addListener?: (
            eventName: string,
            listenerFunc: (data: any) => void
          ) => Promise<{ remove: () => void }> | { remove: () => void };
        };
        LocalNotifications?: {
          checkPermissions?: () => Promise<{ display: string }>;
          requestPermissions?: () => Promise<{ display: string }>;
          checkExactNotificationSetting?: () => Promise<{ exact_alarm: string }>;
          changeExactNotificationSetting?: () => Promise<{ exact_alarm: string }>;
          createChannel?: (channel: any) => Promise<void>;
          deleteChannel?: (channel: { id: string }) => Promise<void>;
          registerActionTypes?: (options: { types: any[] }) => Promise<void>;
          addListener?: (
            eventName: string,
            listenerFunc: (data: any) => void
          ) => Promise<{ remove: () => void }> | { remove: () => void };
          schedule?: (options: { notifications: any[] }) => Promise<any>;
          cancel?: (options: { notifications: { id: number }[] }) => Promise<void>;
        };
      };
    };
    cordova?: {
      plugins?: {
        notification?: {
          local?: {
            schedule?: (options: any) => void;
            cancel?: (id: number) => void;
            hasPermission?: (cb: (granted: boolean) => void) => void;
            requestPermission?: (cb: (granted: boolean) => void) => void;
          };
        };
      };
    };
  }
}

/**
 * Generates a deterministic positive 32-bit integer ID from an appointment ID + suffix
 * so Android AlarmManager / Capacitor / Cordova can update or cancel exact alarms cleanly.
 */
export function hashStringToIntId(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash | 0) % 2000000000 || 1;
}

export function hasAgendaAlarmNativePlugin(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.Capacitor?.Plugins?.AgendaAlarm?.schedule);
}

export function hasKotlinAndroidAlarmBridge(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.AndroidAlarm &&
      (typeof window.AndroidAlarm.setExactAlarm === 'function' ||
        typeof window.AndroidAlarm.setSystemAlarm === 'function')
  );
}

export function hasCapacitorLocalNotifications(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.Capacitor?.Plugins?.LocalNotifications?.schedule);
}

export function hasCordovaLocalNotifications(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.cordova?.plugins?.notification?.local?.schedule);
}

export function isWindowsDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Windows|Win32|Win64|WOW64/i.test(navigator.userAgent || '');
}

export function isAndroidDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android/i.test(navigator.userAgent || '');
}

export function detectManufacturerHint(): 'xiaomi' | 'samsung' | 'android' | 'windows' | 'other' {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent || '';
  if (/Xiaomi|Redmi|POCO|MIUI|HyperOS|M2\d{3}|2\d{3}1\d/i.test(ua)) return 'xiaomi';
  if (/Samsung|SM-[A-Z0-9]+|Galaxy/i.test(ua)) return 'samsung';
  if (/Android/i.test(ua)) return 'android';
  if (/Windows|Win32|Win64|WOW64/i.test(ua)) return 'windows';
  return 'other';
}

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return (
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      (window.navigator as any)?.standalone === true
    );
  } catch {
    return false;
  }
}

/**
 * Returns full real-time diagnostics of the current runtime environment
 */
export function getNativeBridgeDiagnostics(): NativeBridgeDiagnostics {
  const hasNativePlugin = hasAgendaAlarmNativePlugin();
  const hasKotlin = hasKotlinAndroidAlarmBridge();
  const hasCap = hasCapacitorLocalNotifications();
  const hasCord = hasCordovaLocalNotifications();
  const hasSW = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
  const hasWakeLock = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  const standalone = isStandalonePwa();
  const isWin = isWindowsDevice();
  const isAnd = isAndroidDevice();
  const manufacturerHint = detectManufacturerHint();

  let notifPerm: 'granted' | 'denied' | 'default' | 'unsupported' = 'unsupported';
  if (typeof window !== 'undefined' && 'Notification' in window) {
    notifPerm = Notification.permission as 'granted' | 'denied' | 'default';
  }

  let platform: NativeBridgeDiagnostics['platform'] = 'other';
  let platformLabel = 'Navegador Web';
  let summary = '';

  if (hasNativePlugin) {
    platform = 'android-capacitor-native-alarm';
    platformLabel = 'Android APK • Despertador Nativo AgendaAlarm (ForegroundService + AlarmClock)';
    summary =
      'Motor nativo completo ativo! AlarmManager.setAlarmClock + ForegroundService reproduzem o toque real em loop mesmo com tela bloqueada, app fechado, offline ou após reiniciar o aparelho.';
  } else if (hasKotlin) {
    platform = 'android-kotlin-bridge';
    platformLabel = 'Android APK • Ponte Nativa Kotlin (AndroidAlarm)';
    summary =
      'Ponte Kotlin ativa! Os alarmes acionam diretamente o AlarmManager + AlarmPlaybackService nativo do Android mesmo offline e com tela apagada.';
  } else if (hasCap) {
    platform = 'android-capacitor';
    platformLabel = 'Android APK • Capacitor LocalNotifications';
    summary =
      'Plugin LocalNotifications detectado. Para áudio contínuo de despertador independente da WebView, compile o APK pelo fluxo Capacitor do repositório com o plugin AgendaAlarm.';
  } else if (hasCord) {
    platform = 'android-cordova';
    platformLabel = 'Android APK • Cordova Local Notifications';
    summary = 'Plugin Cordova detectado! Os alarmes são registrados nativamente no sistema Android.';
  } else if (isAnd) {
    platform = 'android-web';
    platformLabel = standalone
      ? 'Android PWA Instalado (Chrome/Edge — Sem Serviço Nativo)'
      : 'Navegador Android / WebView Genérico (AppMint/Chrome)';
    summary =
      'Rodando em WebView/Navegador sem o módulo nativo compilado. O navegador/AppMint congela áudio JS quando a tela apaga; para despertador contínuo com tela desligada, gere o APK nativo Capacitor deste projeto.';
  } else if (isWin) {
    platform = standalone ? 'windows-pwa' : 'windows-browser';
    platformLabel = standalone ? 'Windows App Instalado (PWA Edge/Chrome)' : 'Windows Navegador (Chrome/Edge)';
    summary =
      notifPerm === 'granted'
        ? 'Notificações Toast do Windows autorizadas! Mantenha o app aberto/minimizado (ou em segundo plano no Edge/Chrome) e o Assistente de Foco desativado.'
        : 'Autorize as notificações para receber alertas Toast nativos na Central de Ações do Windows.';
  } else {
    platformLabel = standalone ? 'App Web Instalado (PWA)' : 'Navegador Web Desktop';
    summary = 'Alertas sonoros e notificações web ativos enquanto o navegador estiver em execução.';
  }

  return {
    platform,
    platformLabel,
    hasAgendaAlarmPlugin: hasNativePlugin,
    hasKotlinAndroidAlarm: hasKotlin,
    hasCapacitorLocalNotifications: hasCap,
    hasCordovaLocalNotifications: hasCord,
    hasServiceWorker: hasSW,
    hasWakeLock,
    notificationPermission: notifPerm,
    isStandalonePwa: standalone,
    isOfflineReady: hasSW,
    canWakeCpuScreenOff: hasNativePlugin || hasKotlin || hasCap || hasCord,
    manufacturerHint,
    summary
  };
}

const CAPACITOR_ALARM_CHANNEL_ID = 'agenda_hp_alarm_channel_v3';
let capacitorChannelReady = false;

async function ensureCapacitorChannel() {
  if (capacitorChannelReady || !hasCapacitorLocalNotifications()) return;
  try {
    const plugin = window.Capacitor!.Plugins!.LocalNotifications!;
    if (plugin.checkPermissions && plugin.requestPermissions) {
      const perm = await plugin.checkPermissions();
      if (perm?.display !== 'granted') {
        await plugin.requestPermissions();
      }
    }

    if (plugin.deleteChannel) {
      await plugin.deleteChannel({ id: 'agenda_hp_alarm_channel' }).catch(() => {});
      await plugin.deleteChannel({ id: 'agenda_hp_alarm_channel_v2' }).catch(() => {});
    }

    if (plugin.createChannel) {
      await plugin.createChannel({
        id: CAPACITOR_ALARM_CHANNEL_ID,
        name: 'Alarmes Agenda HP (Despertador)',
        description: 'Alarmes sonoros prioritários de compromissos e lembretes da Agenda HP',
        importance: 5,
        visibility: 1,
        vibration: true,
        lights: true,
        lightColor: '#F59E0B'
      });
    }

    if (plugin.registerActionTypes) {
      await plugin
        .registerActionTypes({
          types: [
            {
              id: 'AGENDA_ALARM_ACTIONS',
              actions: [
                { id: 'in_progress', title: '🟡 Em Andamento' },
                { id: 'complete', title: '✅ Concluir' },
                { id: 'open', title: '📅 Abrir Agenda' }
              ]
            },
            {
              id: 'AGENDA_ALARM_IN_PROGRESS_ACTIONS',
              actions: [
                { id: 'complete', title: '✅ Concluir' },
                { id: 'open', title: '📅 Abrir Agenda' }
              ]
            }
          ]
        })
        .catch(() => {});
    }

    capacitorChannelReady = true;
  } catch (err) {
    console.warn('[NativeBridge] Capacitor channel setup warning:', err);
  }
}

export async function getDetailedNativePermissionStatus(): Promise<NativePermissionStatusReport | null> {
  if (typeof window === 'undefined') return null;
  try {
    const plugin = window.Capacitor?.Plugins?.AgendaAlarm;
    if (plugin?.getPermissionStatus) {
      return await plugin.getPermissionStatus();
    }
  } catch {}
  return null;
}

export async function getNativeScheduledAlarms(): Promise<
  Array<{ alarmKey: string; apptId: string; title: string; triggerAtMs: number; status: string }>
> {
  if (typeof window === 'undefined') return [];
  try {
    const plugin = window.Capacitor?.Plugins?.AgendaAlarm;
    if (plugin?.getScheduledAlarms) {
      const res = await plugin.getScheduledAlarms();
      return Array.isArray(res?.alarms) ? res.alarms : [];
    }
  } catch {}
  return [];
}

export async function checkNativeExactAlarmStatus(): Promise<'granted' | 'denied' | 'unsupported'> {
  if (typeof window === 'undefined') return 'unsupported';
  try {
    const agendaPlugin = window.Capacitor?.Plugins?.AgendaAlarm;
    if (agendaPlugin?.getPermissionStatus) {
      const status = await agendaPlugin.getPermissionStatus();
      if (status?.exactAlarm === 'granted') return 'granted';
      if (status?.exactAlarm) return 'denied';
    }
    if (window.AndroidAlarm?.hasExactAlarmPermission) {
      return window.AndroidAlarm.hasExactAlarmPermission() ? 'granted' : 'denied';
    }
    const checkFn = window.Capacitor?.Plugins?.LocalNotifications?.checkExactNotificationSetting;
    if (checkFn) {
      const res = await checkFn();
      if (res?.exact_alarm === 'granted') return 'granted';
      if (res?.exact_alarm) return 'denied';
    }
  } catch {}
  return 'unsupported';
}

export async function openNativeExactAlarmSettings(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    const agendaPlugin = window.Capacitor?.Plugins?.AgendaAlarm;
    if (agendaPlugin?.requestExactAlarmPermission) {
      const res = await agendaPlugin.requestExactAlarmPermission();
      return Boolean(res?.opened);
    }
    if (window.AndroidAlarm?.openExactAlarmSettings) {
      window.AndroidAlarm.openExactAlarmSettings();
      return true;
    }
    const changeFn = window.Capacitor?.Plugins?.LocalNotifications?.changeExactNotificationSetting;
    if (changeFn) {
      await changeFn();
      return true;
    }
  } catch {}
  return false;
}

/**
 * Silences only the active ringing ForegroundService sound without deleting future schedules
 */
export async function stopNativeAlarmPlayback(apptId?: string): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  let stopped = false;
  try {
    const agendaPlugin = window.Capacitor?.Plugins?.AgendaAlarm;
    if (agendaPlugin?.stop) {
      const res = await agendaPlugin.stop(apptId ? { apptId } : {});
      stopped = Boolean(res?.ok);
    }
  } catch {}
  try {
    if (window.AndroidAlarm?.stopAlarm) {
      window.AndroidAlarm.stopAlarm(apptId || '');
      stopped = true;
    }
  } catch {}
  return stopped;
}

/**
 * Silences ALL active ringing native alarms immediately
 */
export async function stopAllNativeAlarms(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  let stopped = false;
  try {
    const agendaPlugin = window.Capacitor?.Plugins?.AgendaAlarm;
    if (agendaPlugin?.stopAll) {
      const res = await agendaPlugin.stopAll();
      stopped = Boolean(res?.ok);
    }
  } catch {}
  try {
    if (window.AndroidAlarm?.stopAlarm) {
      window.AndroidAlarm.stopAlarm('');
      stopped = true;
    }
  } catch {}
  return stopped;
}

let nativeListenersAttached = false;

/**
 * Registers native Capacitor AgendaAlarm & LocalNotifications listeners so arriving, snoozed,
 * silenced, or completed native alarm actions synchronize immediately back to React state.
 */
export function initNativeAlarmListeners(callbacks: {
  onNotificationReceived?: (apptId?: string, alarmType?: 'reminder' | 'exact') => void;
  onActionInProgress?: (apptId: string) => void;
  onActionCompleted?: (apptId: string) => void;
  onActionSnoozed?: (apptId: string, minutes?: number) => void;
  onActionStopped?: (apptId?: string) => void;
  onOpenAppointment?: (apptId?: string, date?: string) => void;
}) {
  if (nativeListenersAttached || typeof window === 'undefined') return;
  const agendaPlugin = window.Capacitor?.Plugins?.AgendaAlarm;
  const localPlugin = window.Capacitor?.Plugins?.LocalNotifications;
  if (!agendaPlugin?.addListener && !localPlugin?.addListener) return;

  nativeListenersAttached = true;

  if (agendaPlugin?.addListener) {
    try {
      agendaPlugin.addListener('alarmTriggered', (data: any) => {
        if (callbacks.onNotificationReceived) {
          callbacks.onNotificationReceived(
            data?.apptId,
            data?.alarmType === 'reminder' ? 'reminder' : 'exact'
          );
        }
      });
      agendaPlugin.addListener('alarmStopped', (data: any) => {
        if (callbacks.onActionStopped) {
          callbacks.onActionStopped(data?.apptId);
        }
      });
      agendaPlugin.addListener('alarmSnoozed', (data: any) => {
        if (data?.apptId && callbacks.onActionSnoozed) {
          callbacks.onActionSnoozed(data.apptId, Number(data?.minutes) || 5);
        } else if (callbacks.onActionStopped) {
          callbacks.onActionStopped(data?.apptId);
        }
      });
      agendaPlugin.addListener('alarmCompleted', (data: any) => {
        if (data?.apptId && callbacks.onActionCompleted) {
          callbacks.onActionCompleted(data.apptId);
        }
      });
      agendaPlugin.addListener('alarmInProgress', (data: any) => {
        if (data?.apptId && callbacks.onActionInProgress) {
          callbacks.onActionInProgress(data.apptId);
        }
      });
    } catch (err) {
      console.warn('[NativeBridge] AgendaAlarm listener attach warning:', err);
    }
  }

  if (localPlugin?.addListener) {
    try {
      localPlugin.addListener('localNotificationReceived', (notification: any) => {
        const extra = notification?.extra || {};
        if (callbacks.onNotificationReceived) {
          callbacks.onNotificationReceived(
            extra.apptId,
            extra.alarmType === 'rem' ? 'reminder' : 'exact'
          );
        }
      });

      localPlugin.addListener('localNotificationActionPerformed', (event: any) => {
        const actionId = event?.actionId;
        const extra = event?.notification?.extra || {};
        const apptId = extra.apptId;
        if (actionId === 'complete' && apptId && callbacks.onActionCompleted) {
          callbacks.onActionCompleted(apptId);
        } else if (actionId === 'in_progress' && apptId && callbacks.onActionInProgress) {
          callbacks.onActionInProgress(apptId);
        } else if (callbacks.onOpenAppointment) {
          callbacks.onOpenAppointment(apptId, extra.date);
        }
      });
    } catch (err) {
      console.warn('[NativeBridge] Capacitor LocalNotifications listener attach warning:', err);
    }
  }
}

const NATIVE_BURST_OFFSETS_SEC = [20, 45, 90, 180, 300];

interface NativeTriggerTarget {
  idSuffix: string;
  alarmType: 'reminder' | 'exact';
  triggerMs: number;
  label: string;
  isRepeat?: boolean;
}

/**
 * Computes exact trigger timestamp(s) for an appointment (reminder + exact time + optional legacy repeat bursts).
 * Both 'pending' (Purple) and 'in_progress' (Yellow) remain armed!
 */
function getFutureTriggerTargets(
  appt: Appointment,
  includeRepeatBursts = true
): NativeTriggerTarget[] {
  if (
    !appt ||
    !appt.date ||
    !appt.time ||
    appt.alarmEnabled === false ||
    appt.status === 'completed' ||
    appt.status === 'cancelled'
  ) {
    return [];
  }

  const normDate = normalizeDateStr(appt.date);
  const [y, m, d] = normDate.split('-').map(Number);
  const [hh, mm] = appt.time.split(':').map(Number);
  if (!y || !m || !d || isNaN(hh) || isNaN(mm)) return [];

  const targetMs = new Date(y, m - 1, d, hh, mm, 0, 0).getTime();
  const nowMs = Date.now();
  const targets: NativeTriggerTarget[] = [];

  if (appt.reminderMinutes && appt.reminderMinutes > 0) {
    const remMs = targetMs - appt.reminderMinutes * 60 * 1000;
    if (remMs > nowMs - 30000) {
      targets.push({
        idSuffix: 'rem',
        alarmType: 'reminder',
        triggerMs: Math.max(nowMs + 1500, remMs),
        label: `⏰ Lembrete (${appt.reminderMinutes} min antes): ${appt.title} (${appt.time})`
      });
    }
  }

  if (targetMs > nowMs - 30000) {
    targets.push({
      idSuffix: 'exact',
      alarmType: 'exact',
      triggerMs: Math.max(nowMs + 1500, targetMs),
      label: `🚨 Alarme Agenda HP: ${appt.title} (${appt.time})`
    });
  }

  // Only add synthetic bursts for legacy LocalNotifications mode; real AlarmPlaybackService loops continuously natively!
  if (includeRepeatBursts) {
    const within48hFuture = targetMs <= nowMs + 48 * 60 * 60 * 1000;
    const within12hPast = targetMs >= nowMs - 12 * 60 * 60 * 1000;
    if (within48hFuture && within12hPast) {
      NATIVE_BURST_OFFSETS_SEC.forEach((offsetSec, idx) => {
        let burstMs = targetMs + offsetSec * 1000;
        if (burstMs <= nowMs + 5000 && targetMs <= nowMs) {
          burstMs = nowMs + (idx + 1) * 90 * 1000;
        }
        if (burstMs > nowMs + 2000) {
          targets.push({
            idSuffix: `burst_${idx + 1}`,
            alarmType: 'exact',
            triggerMs: burstMs,
            label: `🔔 Alarme Ativo (${appt.time}): ${appt.title}`,
            isRepeat: true
          });
        }
      });
    }
  }

  return targets;
}

function buildAgendaAlarmPayloads(appt: Appointment): AgendaAlarmSchedulePayload[] {
  // Real native service plays looping MediaPlayer audio continuously -> no synthetic repeat bursts needed
  const targets = getFutureTriggerTargets(appt, false);
  return targets.map((t) => {
    const alarmKey = `${appt.id}_${t.idSuffix}`;
    return {
      id: hashStringToIntId(alarmKey),
      alarmKey,
      apptId: appt.id,
      title:
        t.alarmType === 'reminder'
          ? `⏰ Lembrete (${appt.reminderMinutes} min antes): ${appt.title}`
          : `🚨 ${appt.title}`,
      message: `${appt.time}${appt.notes ? ' • ' + appt.notes : ''}`,
      triggerAtMs: t.triggerMs,
      status: appt.status || 'pending',
      alarmType: t.alarmType,
      persistentNotification: appt.persistentNotification !== false,
      soundType: appt.soundType || 'digital'
    };
  });
}

/**
 * Schedules a single appointment's alarms into AgendaAlarmPlugin (preferred), Kotlin Bridge,
 * Capacitor LocalNotifications, or Cordova.
 * Always cancels stale schedules if appointment is disabled/completed/cancelled or before editing!
 */
export async function scheduleAppointmentInNativeBridge(
  appt: Appointment,
  includeRepeatBursts = true
): Promise<boolean> {
  if (typeof window === 'undefined' || !appt?.id) return false;

  // Cancel any stale triggers when disabled/completed/cancelled OR before re-arming edited time
  await cancelAppointmentInNativeBridge(appt.id, false);

  if (
    !appt.date ||
    !appt.time ||
    appt.alarmEnabled === false ||
    appt.status === 'completed' ||
    appt.status === 'cancelled'
  ) {
    return false;
  }

  let scheduled = false;

  // 1. Real Native Capacitor Plugin: AgendaAlarm (AlarmManager.setAlarmClock + ForegroundService)
  if (hasAgendaAlarmNativePlugin()) {
    try {
      const plugin = window.Capacitor!.Plugins!.AgendaAlarm!;
      const payloads = buildAgendaAlarmPayloads(appt);
      if (payloads.length === 0) return false;

      for (const payload of payloads) {
        const res = await plugin.schedule!(payload);
        if (res?.ok) {
          scheduled = true;
        } else if (res?.error) {
          console.warn('[NativeBridge] AgendaAlarm.schedule error:', res.error);
        }
      }
      return scheduled;
    } catch (err) {
      console.warn('[NativeBridge] AgendaAlarm plugin error:', err);
    }
  }

  const targets = getFutureTriggerTargets(appt, includeRepeatBursts);
  if (targets.length === 0) return false;

  // 2. Kotlin WebView Bridge: window.AndroidAlarm.setExactAlarm / setSystemAlarm
  if (hasKotlinAndroidAlarmBridge()) {
    try {
      for (const t of targets.filter((item) => !item.isRepeat)) {
        const numericId = hashStringToIntId(`${appt.id}_${t.idSuffix}`);
        if (typeof window.AndroidAlarm!.setExactAlarm === 'function') {
          const ok = window.AndroidAlarm!.setExactAlarm(
            numericId,
            t.triggerMs,
            appt.title || 'Alarme Agenda HP',
            t.label,
            appt.id
          );
          if (ok !== false) scheduled = true;
        } else if (typeof window.AndroidAlarm!.setSystemAlarm === 'function') {
          const ok = window.AndroidAlarm!.setSystemAlarm(t.triggerMs, t.label, `${appt.id}_${t.idSuffix}`);
          if (ok !== false) scheduled = true;
        }
      }
    } catch (err) {
      console.warn('[NativeBridge] AndroidAlarm bridge error:', err);
    }
  }

  // 3. Capacitor LocalNotifications Fallback
  if (hasCapacitorLocalNotifications()) {
    try {
      await ensureCapacitorChannel();
      const isPersistent = appt.persistentNotification !== false;
      const modeLabel = isPersistent
        ? '📌 Fixado na Barra • Toque em Concluir ao finalizar'
        : '💬 Alerta Flutuante • Ativo até Concluir';
      const actionType = appt.status === 'in_progress' ? 'AGENDA_ALARM_IN_PROGRESS_ACTIONS' : 'AGENDA_ALARM_ACTIONS';

      const notifications = targets.map((t) => ({
        id: hashStringToIntId(`${appt.id}_${t.idSuffix}`),
        title:
          t.idSuffix === 'rem'
            ? `⏰ Lembrete (${appt.reminderMinutes} min antes): ${appt.title}`
            : t.isRepeat
            ? `🔔 Alarme Ativo: ${appt.title}`
            : `🚨 Alarme Agora: ${appt.title}`,
        body: `Horário: ${appt.time}${appt.notes ? ' • ' + appt.notes : ''}\n${modeLabel}`,
        schedule: {
          at: new Date(t.triggerMs),
          allowWhileIdle: true
        },
        channelId: CAPACITOR_ALARM_CHANNEL_ID,
        ongoing: isPersistent,
        autoCancel: !isPersistent,
        actionTypeId: actionType,
        extra: {
          apptId: appt.id,
          date: appt.date,
          alarmType: t.idSuffix === 'rem' ? 'rem' : 'exact'
        }
      }));
      await window.Capacitor!.Plugins!.LocalNotifications!.schedule!({ notifications });
      scheduled = true;
    } catch (err) {
      console.warn('[NativeBridge] Capacitor LocalNotifications error:', err);
    }
  }

  // 4. Cordova Local Notifications Fallback
  if (hasCordovaLocalNotifications()) {
    try {
      const localPlugin = window.cordova!.plugins!.notification!.local!;
      for (const t of targets.filter((item) => !item.isRepeat)) {
        localPlugin.schedule!({
          id: hashStringToIntId(`${appt.id}_${t.idSuffix}`),
          title: `🚨 Agenda HP: ${appt.title}`,
          text: t.label,
          trigger: { at: new Date(t.triggerMs) },
          foreground: true,
          wakeup: true,
          priority: 2,
          vibrate: true
        });
        scheduled = true;
      }
    } catch (err) {
      console.warn('[NativeBridge] Cordova LocalNotifications error:', err);
    }
  }

  return scheduled;
}

/**
 * Cancels scheduled native alarms (and optionally stops active playback) when completed, cancelled, edited, or deleted.
 */
export async function cancelAppointmentInNativeBridge(
  apptId: string,
  stopPlayback = true
): Promise<boolean> {
  if (typeof window === 'undefined' || !apptId) return false;
  let handled = false;

  if (hasAgendaAlarmNativePlugin()) {
    try {
      const plugin = window.Capacitor!.Plugins!.AgendaAlarm!;
      const res = await plugin.cancel!({ apptId });
      if (stopPlayback && plugin.stop) {
        await plugin.stop({ apptId }).catch(() => {});
      }
      handled = Boolean(res?.ok);
    } catch {}
  }

  const suffixes = ['exact', 'rem', ...NATIVE_BURST_OFFSETS_SEC.map((_, idx) => `burst_${idx + 1}`)];
  const ids = suffixes.map((s) => hashStringToIntId(`${apptId}_${s}`));

  if (window.AndroidAlarm?.cancelSystemAlarm) {
    try {
      ids.forEach((id) => window.AndroidAlarm!.cancelSystemAlarm!(id));
      if (stopPlayback && window.AndroidAlarm.stopAlarm) {
        window.AndroidAlarm.stopAlarm(apptId);
      }
      handled = true;
    } catch {}
  }

  if (window.Capacitor?.Plugins?.LocalNotifications?.cancel) {
    try {
      await window.Capacitor.Plugins.LocalNotifications.cancel({
        notifications: ids.map((id) => ({ id }))
      });
      handled = true;
    } catch {}
  }

  if (window.cordova?.plugins?.notification?.local?.cancel) {
    try {
      ids.forEach((id) => window.cordova!.plugins!.notification!.local!.cancel!(id));
      handled = true;
    } catch {}
  }

  return handled;
}

/**
 * Syncs all upcoming pending/in_progress alarms atomically to the native bridge
 * and cancels any completed/cancelled items on legacy bridges.
 */
export async function syncAllAlarmsToNativeBridge(appointments: Appointment[]): Promise<number> {
  const hasNative = hasAgendaAlarmNativePlugin();
  const hasKotlin = hasKotlinAndroidAlarmBridge();
  const hasCap = hasCapacitorLocalNotifications();
  const hasCord = hasCordovaLocalNotifications();

  if (!hasNative && !hasKotlin && !hasCap && !hasCord) {
    return 0;
  }

  const nowMs = Date.now();
  const limitMs = nowMs + 90 * 24 * 60 * 60 * 1000; // Next 90 days for native OS persistence

  const eligible = appointments
    .filter(
      (a) =>
        a.alarmEnabled !== false &&
        a.status !== 'completed' &&
        a.status !== 'cancelled' &&
        Boolean(a.date) &&
        Boolean(a.time)
    )
    .sort((a, b) => `${normalizeDateStr(a.date)}T${a.time}`.localeCompare(`${normalizeDateStr(b.date)}T${b.time}`));

  // Preferred: Atomic reconciliation inside AgendaAlarmPlugin
  if (hasNative) {
    try {
      const payloads: AgendaAlarmSchedulePayload[] = [];
      for (const appt of eligible) {
        for (const p of buildAgendaAlarmPayloads(appt)) {
          if (p.triggerAtMs <= limitMs) {
            payloads.push(p);
          }
        }
      }
      const res = await window.Capacitor!.Plugins!.AgendaAlarm!.rescheduleAll!({ alarms: payloads });
      return res?.scheduledCount || 0;
    } catch (err) {
      console.warn('[NativeBridge] AgendaAlarm.rescheduleAll error:', err);
    }
  }

  // Legacy bridges: explicitly cancel completed/cancelled/disabled appointments first
  const inactive = appointments.filter(
    (a) => a.alarmEnabled === false || a.status === 'completed' || a.status === 'cancelled'
  );
  for (const item of inactive) {
    await cancelAppointmentInNativeBridge(item.id, false);
  }

  let count = 0;
  const legacyLimitMs = nowMs + 30 * 24 * 60 * 60 * 1000;
  let burstSchedulesUsed = 0;

  for (const appt of eligible) {
    const allowBursts = burstSchedulesUsed < 8;
    const targets = getFutureTriggerTargets(appt, allowBursts);
    const hasUpcoming = targets.some((t) => t.triggerMs <= legacyLimitMs);
    if (hasUpcoming) {
      const ok = await scheduleAppointmentInNativeBridge(appt, allowBursts);
      if (ok) {
        count++;
        if (allowBursts && targets.some((t) => t.isRepeat)) {
          burstSchedulesUsed++;
        }
      }
    }
  }

  return count;
}

/**
 * Triggers a test via AgendaAlarmPlugin / Kotlin AndroidAlarm / Capacitor / Cordova or reports availability
 */
export async function testNativeAlarmBridge(delaySeconds: number = 5): Promise<{
  supported: boolean;
  engine: string;
  message: string;
}> {
  const triggerAt = Date.now() + delaySeconds * 1000;
  const msg = `🔔 Teste Despertador Nativo Agenda HP (+${delaySeconds}s)`;

  if (hasAgendaAlarmNativePlugin()) {
    try {
      const plugin = window.Capacitor!.Plugins!.AgendaAlarm!;
      const testKey = 'agenda_hp_native_test_exact';
      const res = await plugin.schedule!({
        id: hashStringToIntId(testKey),
        alarmKey: testKey,
        apptId: 'agenda_hp_native_test',
        title: '🚨 Teste Despertador Nativo (Agenda HP)',
        message: msg,
        triggerAtMs: triggerAt,
        status: 'pending',
        alarmType: 'exact',
        persistentNotification: true,
        soundType: 'digital'
      });
      if (res?.ok) {
        return {
          supported: true,
          engine: 'Capacitor AgendaAlarm (Nativo Real)',
          message: `Despertador nativo agendado para ${delaySeconds}s! Bloqueie a tela ou feche o app — o ForegroundService tocará o áudio contínuo do sistema.`
        };
      }
      return {
        supported: false,
        engine: 'Capacitor AgendaAlarm (Permissão)',
        message:
          res?.error ||
          'Permissão de Alarme Exato necessária nas configurações do Android para disparar com precisão.'
      };
    } catch (e: any) {
      return {
        supported: false,
        engine: 'Capacitor AgendaAlarm (Erro)',
        message: `Erro no plugin nativo: ${e?.message || e}`
      };
    }
  }

  if (hasKotlinAndroidAlarmBridge()) {
    try {
      const testId = hashStringToIntId('agenda_hp_kotlin_test');
      let ok: boolean | void = false;
      if (typeof window.AndroidAlarm!.setExactAlarm === 'function') {
        ok = window.AndroidAlarm!.setExactAlarm(testId, triggerAt, '🚨 Teste Despertador Agenda HP', msg, 'agenda_hp_kotlin_test');
      } else if (typeof window.AndroidAlarm!.setSystemAlarm === 'function') {
        ok = window.AndroidAlarm!.setSystemAlarm(triggerAt, msg, 'agenda_hp_kotlin_test');
      }
      if (ok === false) {
        return {
          supported: false,
          engine: 'Kotlin AndroidAlarm (Permissão Exata)',
          message: 'Permissão de Alarmes Exatos não concedida no Android. Clique em Autorizar Alarmes Exatos.'
        };
      }
      return {
        supported: true,
        engine: 'Kotlin AndroidAlarm',
        message: `Comando enviado para AndroidAlarm (+${delaySeconds}s)! Bloqueie a tela para testar.`
      };
    } catch (e: any) {
      return {
        supported: false,
        engine: 'Kotlin AndroidAlarm (Erro)',
        message: `Ponte encontrada mas falhou ao invocar: ${e?.message || e}`
      };
    }
  }

  if (hasCapacitorLocalNotifications()) {
    try {
      await ensureCapacitorChannel();
      await window.Capacitor!.Plugins!.LocalNotifications!.schedule!({
        notifications: [
          {
            id: 999888777,
            title: '🚨 Teste Alarme Nativo (Capacitor v3)',
            body: 'Disparo direto via AlarmManager no canal prioritário v3! Toque em Concluir quando finalizar.',
            schedule: { at: new Date(triggerAt), allowWhileIdle: true },
            channelId: CAPACITOR_ALARM_CHANNEL_ID,
            ongoing: true,
            autoCancel: false,
            actionTypeId: 'AGENDA_ALARM_ACTIONS'
          }
        ]
      });
      return {
        supported: true,
        engine: 'Capacitor LocalNotifications',
        message: `Notificação nativa agendada para ${delaySeconds}s no canal prioritário v3! Apague a tela para testar.`
      };
    } catch (e: any) {
      return {
        supported: false,
        engine: 'Capacitor (Erro)',
        message: `Erro no Capacitor: ${e?.message || e}`
      };
    }
  }

  if (hasCordovaLocalNotifications()) {
    try {
      window.cordova!.plugins!.notification!.local!.schedule!({
        id: 999888777,
        title: '🚨 Teste Alarme Nativo (Cordova)',
        text: msg,
        trigger: { at: new Date(triggerAt) },
        foreground: true,
        wakeup: true
      });
      return {
        supported: true,
        engine: 'Cordova LocalNotifications',
        message: `Alarme agendado para ${delaySeconds}s via Cordova!`
      };
    } catch (e: any) {
      return {
        supported: false,
        engine: 'Cordova (Erro)',
        message: `Erro no Cordova: ${e?.message || e}`
      };
    }
  }

  return {
    supported: false,
    engine: 'Web / PWA Sandbox',
    message:
      'Nenhuma ponte nativa (AgendaAlarm Capacitor ou Kotlin window.AndroidAlarm) está compilada neste navegador/AppMint. Gere o APK nativo via GitHub Actions ou Android Studio.'
  };
}

/**
 * Screen Wake Lock Manager (prevents PC/Phone screen sleep when user activates Keep-Awake Alarm Guard)
 */
let activeWakeLockSentinel: any = null;

export async function requestScreenWakeLock(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return false;
  try {
    if (activeWakeLockSentinel && !activeWakeLockSentinel.released) {
      return true;
    }
    activeWakeLockSentinel = await (navigator as any).wakeLock.request('screen');
    activeWakeLockSentinel.addEventListener?.('release', () => {
      activeWakeLockSentinel = null;
    });
    return true;
  } catch {
    return false;
  }
}

export async function releaseScreenWakeLock(): Promise<void> {
  try {
    if (activeWakeLockSentinel) {
      await activeWakeLockSentinel.release();
      activeWakeLockSentinel = null;
    }
  } catch {}
}

export function isScreenWakeLockActive(): boolean {
  return Boolean(activeWakeLockSentinel && !activeWakeLockSentinel.released);
}
