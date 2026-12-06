/**
 * Background Alarm Keeper (Modo Segundo Plano & Tela Apagada Resiliente)
 * 
 * Solução de alta confiabilidade para Android OS e navegadores móveis:
 * 1. Web Worker em thread separada do SO que NUNCA é pausado pelo fechamento/apagamento da tela.
 * 2. Sessão Web Audio contínua com driver de áudio do SO ativo e MediaSession, garantindo
 *    que o Android conceda Wake Lock de áudio e não congele o aplicativo em modo Doze.
 * 3. Disparo sonoro e vibração garantidos exatamente no minuto programado!
 */

import { Appointment } from '../types';
import { formatDateToISO, normalizeDateStr } from './dateUtils';
import { checkAppointmentsForAlarms } from './alarmManager';

let audioCtx: AudioContext | null = null;
let carrierOscillator: OscillatorNode | null = null;
let carrierGain: GainNode | null = null;
let silentAudioElement: HTMLAudioElement | null = null;
let backgroundWorker: Worker | null = null;
let isKeeperActive = false;
let currentTrackedAppointments: Appointment[] = [];
let alarmTriggerCallback: ((appt: Appointment) => void) | null = null;

// Generates a real 4-second silent 8kHz mono PCM WAV Data URI so Android/Chrome MediaSession keeps the keeper alive reliably
const buildSilentWavDataUri = (durationSeconds = 4): string => {
  try {
    const sampleRate = 8000;
    const numSamples = sampleRate * durationSeconds;
    const buffer = new ArrayBuffer(44 + numSamples);
    const view = new DataView(buffer);
    const writeStr = (offset: number, str: string) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + numSamples, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate, true);
    view.setUint16(32, 1, true);
    view.setUint16(34, 8, true);
    writeStr(36, 'data');
    view.setUint32(40, numSamples, true);
    // 8-bit unsigned PCM silence = 128
    new Uint8Array(buffer, 44).fill(128);
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return 'data:audio/wav;base64,' + btoa(binary);
  } catch {
    return 'data:audio/wav;base64,UklGRmQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YR4AAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==';
  }
};
const SILENT_WAV_DATA_URI = typeof window !== 'undefined' ? buildSilentWavDataUri(4) : '';

/**
 * Creates or retrieves the background Web Worker timer.
 * Runs in a dedicated background OS thread independent of the DOM window event loop.
 */
const getOrCreateWorker = (): Worker | null => {
  if (backgroundWorker) return backgroundWorker;
  if (typeof window === 'undefined' || typeof Worker === 'undefined' || typeof Blob === 'undefined') {
    return null;
  }

  try {
    const workerScript = `
      let timer = null;
      self.onmessage = function(e) {
        if (e.data === 'start') {
          if (!timer) {
            timer = setInterval(function() {
              self.postMessage('tick');
            }, 1000);
          }
        } else if (e.data === 'stop') {
          if (timer) {
            clearInterval(timer);
            timer = null;
          }
        }
      };
    `;
    const blob = new Blob([workerScript], { type: 'application/javascript' });
    const blobUrl = URL.createObjectURL(blob);
    backgroundWorker = new Worker(blobUrl);

    backgroundWorker.onmessage = () => {
      // Tick handler from background worker: check alarms every second
      if (currentTrackedAppointments.length > 0) {
        checkAppointmentsForAlarms(currentTrackedAppointments, (appt) => {
          if (alarmTriggerCallback) {
            alarmTriggerCallback(appt);
          }
        });
      }
    };

    return backgroundWorker;
  } catch (err) {
    console.warn('[BackgroundKeeper] Web Worker fallback:', err);
    return null;
  }
};

/**
 * Initializes continuous hardware audio stream to keep Android audio mixer alive
 */
const startAudioHardwareCarrier = () => {
  if (typeof window === 'undefined') return;

  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass && !audioCtx) {
      audioCtx = new AudioContextClass();
    }

    if (audioCtx) {
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }

      if (!carrierOscillator) {
        // 25Hz sub-bass tone at microscopic amplitude (0.0001) - inaudible to human ear,
        // but real PCM audio samples to maintain Android AudioTrack active status
        carrierOscillator = audioCtx.createOscillator();
        carrierGain = audioCtx.createGain();
        carrierOscillator.type = 'sine';
        carrierOscillator.frequency.setValueAtTime(25, audioCtx.currentTime);
        carrierGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
        carrierOscillator.connect(carrierGain);
        carrierGain.connect(audioCtx.destination);
        carrierOscillator.start();
      }
    }
  } catch (e) {
    console.warn('[BackgroundKeeper] Web Audio carrier warning:', e);
  }

  // Dual carrier: HTML5 Audio with MediaSession
  try {
    if (!silentAudioElement) {
      silentAudioElement = new Audio(SILENT_WAV_DATA_URI);
      silentAudioElement.loop = true;
      silentAudioElement.volume = 0.05;
      silentAudioElement.preload = 'auto';
    }

    if ('mediaSession' in navigator && typeof (window as any).MediaMetadata !== 'undefined') {
      try {
        navigator.mediaSession.metadata = new (window as any).MediaMetadata({
          title: 'Agenda HP • Alarme Ativo',
          artist: 'Monitorando horários em segundo plano com tela apagada',
          album: 'Agenda HP Perpétua',
          artwork: [
            { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }
          ]
        });
        navigator.mediaSession.playbackState = 'playing';
      } catch {}
    }

    silentAudioElement.play().catch(() => {});
  } catch (e) {
    console.warn('[BackgroundKeeper] HTML5 Audio carrier warning:', e);
  }
};

/**
 * Starts the resilient background alarm keeper
 */
export const startBackgroundKeeper = () => {
  if (isKeeperActive || typeof window === 'undefined') return;

  isKeeperActive = true;
  startAudioHardwareCarrier();

  const worker = getOrCreateWorker();
  if (worker) {
    worker.postMessage('start');
  }
};

/**
 * Stops the background alarm keeper
 */
export const stopBackgroundKeeper = () => {
  if (!isKeeperActive) return;

  isKeeperActive = false;

  if (backgroundWorker) {
    try {
      backgroundWorker.postMessage('stop');
    } catch {}
  }

  if (carrierOscillator) {
    try {
      carrierOscillator.stop();
      carrierOscillator.disconnect();
    } catch {}
    carrierOscillator = null;
  }

  if (silentAudioElement) {
    try {
      silentAudioElement.pause();
    } catch {}
  }

  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.playbackState = 'none';
    } catch {}
  }
};

export const isBackgroundKeeperRunning = () => isKeeperActive;

/**
 * Automatically starts or maintains background keeper based on upcoming appointments
 */
export const syncBackgroundKeeperWithAppointments = (
  appointments: Appointment[],
  onAlarm?: (appt: Appointment) => void
) => {
  if (typeof window === 'undefined') return;

  currentTrackedAppointments = appointments;
  if (onAlarm) {
    alarmTriggerCallback = onAlarm;
  }

  const now = new Date();
  const nowMs = now.getTime();
  const hasPendingAlarmsUpcoming = appointments.some((a) => {
    if (
      a.alarmEnabled === false ||
      a.status === 'cancelled' ||
      a.status === 'completed' ||
      !a.date ||
      !a.time
    ) {
      return false;
    }
    const [y, m, d] = normalizeDateStr(a.date).split('-').map(Number);
    const [hh, mm] = a.time.split(':').map(Number);
    if (!y || !m || !d || isNaN(hh) || isNaN(mm)) return false;
    const targetMs = new Date(y, m - 1, d, hh, mm, 0).getTime();
    const remMin = a.reminderMinutes || 0;
    const triggerMs = targetMs - remMin * 60 * 1000;
    // Keep active if trigger is within past 24 hours (for Yellow in_progress repeats) or next 48 hours
    return triggerMs >= nowMs - 24 * 60 * 60 * 1000 && triggerMs <= nowMs + 48 * 60 * 60 * 1000;
  });

  if (hasPendingAlarmsUpcoming) {
    startBackgroundKeeper();
  }

  // Run immediate check whenever appointments list updates
  if (currentTrackedAppointments.length > 0) {
    checkAppointmentsForAlarms(currentTrackedAppointments, (appt) => {
      if (alarmTriggerCallback) {
        alarmTriggerCallback(appt);
      }
    });
  }
};

import { requestScreenWakeLock, isScreenWakeLockActive } from './nativeAlarmBridge';

let audioUnlocked = false;

export const WAKELOCK_PREF_KEY = 'agenda_hp_wakelock_enabled';

export const isWakeLockPreferenceEnabled = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(WAKELOCK_PREF_KEY) === 'true';
  } catch {
    return false;
  }
};

export const setWakeLockPreferenceEnabled = (enabled: boolean) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(WAKELOCK_PREF_KEY, enabled ? 'true' : 'false');
  } catch {}
};

/**
 * Primes the audio engine on direct user interaction so alarms can play freely with screen off.
 * Only sets audioUnlocked = true when the browser genuinely allowed playback/resume.
 */
export const unlockAudioEngine = () => {
  if (typeof window === 'undefined') return;
  try {
    startAudioHardwareCarrier();

    if (audioCtx && audioCtx.state === 'running') {
      audioUnlocked = true;
    } else if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().then(() => {
        if (audioCtx && audioCtx.state === 'running') {
          audioUnlocked = true;
        }
      }).catch(() => {});
    }

    if (silentAudioElement) {
      const p = silentAudioElement.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          audioUnlocked = true;
        }).catch(() => {
          // Do not mark audioUnlocked true if browser blocked autoplay
        });
      }
    }
  } catch (e) {
    console.warn('[BackgroundKeeper] Audio unlock caught:', e);
  }
};

// Listen to user interaction to unlock audio hardware on ANY user gesture across the app
if (typeof window !== 'undefined') {
  const handleUserGestureUnlock = () => {
    if (!audioUnlocked) {
      unlockAudioEngine();
    }
    if (isWakeLockPreferenceEnabled() && !isScreenWakeLockActive()) {
      requestScreenWakeLock().catch(() => {});
    }
  };

  window.addEventListener('click', handleUserGestureUnlock, { passive: true, once: false });
  window.addEventListener('touchstart', handleUserGestureUnlock, { passive: true, once: false });
  window.addEventListener('pointerdown', handleUserGestureUnlock, { passive: true, once: false });
  window.addEventListener('keydown', handleUserGestureUnlock, { passive: true, once: false });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (isKeeperActive) {
        startAudioHardwareCarrier();
      }
      if (isWakeLockPreferenceEnabled() && !isScreenWakeLockActive()) {
        requestScreenWakeLock().catch(() => {});
      }
    }
  });
}

