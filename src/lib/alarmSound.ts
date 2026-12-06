/**
 * Web Audio API & Synthesized Sound Engine for Alarms & Bips
 * 100% Offline, synthesized sound waves with auto-resume, pre-generated WAV fallbacks,
 * and direct device integration that rings reliably even when suspended or offline.
 */
import { AlarmSoundType } from '../types';

let audioCtx: AudioContext | null = null;
let isAudioUnlocked = false;
let unlockedAudioPlayer: HTMLAudioElement | null = null;

// Tiny silent WAV base64 to prime HTML5 Audio elements during user gesture
const SILENT_PRIME_WAV =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

/**
 * Initializes and unlocks AudioContext and HTML5 Audio on any user gesture
 */
export const initAudioUnlock = () => {
  if (typeof window === 'undefined') return;

  const unlock = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        if (!audioCtx) {
          audioCtx = new AudioContextClass();
        }
        if (audioCtx && audioCtx.state === 'suspended') {
          audioCtx.resume().then(() => {
            if (audioCtx?.state === 'running') {
              isAudioUnlocked = true;
            }
          }).catch(() => {});
        } else if (audioCtx && audioCtx.state === 'running') {
          isAudioUnlocked = true;
        }
      }

      // Prime persistent HTML5 Audio Element so mobile WebViews permit background/delayed alarms
      if (!unlockedAudioPlayer) {
        unlockedAudioPlayer = new Audio();
        unlockedAudioPlayer.preload = 'auto';
        unlockedAudioPlayer.volume = 1.0;
      }
      if (!isAudioUnlocked) {
        unlockedAudioPlayer.src = SILENT_PRIME_WAV;
        unlockedAudioPlayer
          .play()
          .then(() => {
            unlockedAudioPlayer?.pause();
            isAudioUnlocked = true;
          })
          .catch(() => {});
      }
    } catch (e) {
      console.warn('Could not auto-unlock audio engine:', e);
    }
  };

  ['touchstart', 'touchend', 'pointerdown', 'mousedown', 'keydown', 'click'].forEach((evt) => {
    window.addEventListener(evt, unlock, { passive: true });
  });

  // Re-verify AudioContext when returning from background / screen off
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (audioCtx && audioCtx.state === 'suspended') {
        isAudioUnlocked = false;
        audioCtx.resume().catch(() => {});
      }
    }
  });
};

// Start listening immediately on mount
if (typeof window !== 'undefined') {
  initAudioUnlock();
}

const getAudioContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
};

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

/**
 * Synthesizes a raw PCM WAV base64 string completely in-memory (100% offline)
 */
function createCustomWavDataUri(sampleRate: number, durationSec: number, generator: (t: number) => number): string {
  try {
    const numSamples = Math.floor(sampleRate * durationSec);
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);

    // RIFF chunk descriptor
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeString(view, 8, 'WAVE');

    // fmt sub-chunk
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM format
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true); // 16-bit

    // data sub-chunk
    writeString(view, 36, 'data');
    view.setUint32(40, numSamples * 2, true);

    // Write samples
    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      const sample = Math.max(-1, Math.min(1, generator(t)));
      const intSample = Math.max(-32768, Math.min(32767, Math.floor(sample * 32767)));
      view.setInt16(44 + i * 2, intSample, true);
    }

    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return 'data:audio/wav;base64,' + btoa(binary);
  } catch (err) {
    console.warn('WAV synthesis error:', err);
    return '';
  }
}

// Cache of pre-synthesized WAV URIs for instantaneous playback without delay
const WAV_CACHE: Partial<Record<AlarmSoundType, string>> = {};

/**
 * Returns a high-quality, pre-synthesized offline WAV data URI for any alarm sound type
 */
export const getWavDataUriForSound = (soundType: AlarmSoundType): string => {
  if (WAV_CACHE[soundType]) {
    return WAV_CACHE[soundType]!;
  }

  const sampleRate = 22050;
  let uri = '';

  if (soundType === 'digital') {
    // Classic Digital Despertador: 4 sharp bursts (beep-beep-beep-beep)
    uri = createCustomWavDataUri(sampleRate, 0.9, (t) => {
      // 4 pulses: 0..0.12, 0.22..0.34, 0.44..0.56, 0.66..0.78
      const pulseIndex = Math.floor(t / 0.22);
      const pulseT = t - pulseIndex * 0.22;
      if (pulseIndex < 4 && pulseT < 0.12) {
        const env = Math.min(1, pulseT / 0.01) * (1 - pulseT / 0.12);
        // Square-ish wave for authentic digital alarm sound
        const tone1 = Math.sin(2 * Math.PI * 1760 * t);
        const tone2 = Math.sin(2 * Math.PI * 3520 * t) * 0.3;
        return (tone1 + tone2) * env * 0.75;
      }
      return 0;
    });
  } else if (soundType === 'chime') {
    // Melodic ascending chime arpeggio (C6, E6, G6, C7)
    uri = createCustomWavDataUri(sampleRate, 1.2, (t) => {
      const notes = [1046.5, 1318.51, 1567.98, 2093.0];
      let val = 0;
      notes.forEach((freq, idx) => {
        const start = idx * 0.12;
        if (t >= start) {
          const noteT = t - start;
          const env = Math.exp(-noteT * 3.5);
          val += Math.sin(2 * Math.PI * freq * noteT) * env * 0.45;
        }
      });
      return val;
    });
  } else if (soundType === 'bip') {
    // Executive Double Bip
    uri = createCustomWavDataUri(sampleRate, 0.4, (t) => {
      if (t < 0.12) {
        const env = 1 - t / 0.12;
        return Math.sin(2 * Math.PI * 1046.5 * t) * env * 0.6;
      } else if (t >= 0.16 && t < 0.32) {
        const noteT = t - 0.16;
        const env = 1 - noteT / 0.16;
        return Math.sin(2 * Math.PI * 1318.51 * noteT) * env * 0.7;
      }
      return 0;
    });
  } else if (soundType === 'bell') {
    // Church / Temple Bell with rich metallic overtones
    uri = createCustomWavDataUri(sampleRate, 1.5, (t) => {
      const baseFreq = 587.33; // D5
      const env = Math.exp(-t * 2.2);
      const fundamental = Math.sin(2 * Math.PI * baseFreq * t);
      const overtone1 = Math.sin(2 * Math.PI * (baseFreq * 2.76) * t) * 0.4;
      const overtone2 = Math.sin(2 * Math.PI * (baseFreq * 5.4) * t) * 0.2;
      return (fundamental + overtone1 + overtone2) * env * 0.7;
    });
  } else if (soundType === 'marimba') {
    // Melodious modern mobile marimba tone
    uri = createCustomWavDataUri(sampleRate, 1.0, (t) => {
      const notes = [1318.51, 1661.22, 1975.53, 2637.02];
      let val = 0;
      notes.forEach((freq, idx) => {
        const start = idx * 0.14;
        if (t >= start) {
          const noteT = t - start;
          const env = Math.exp(-noteT * 7.0);
          val += Math.sin(2 * Math.PI * freq * noteT) * env * 0.5;
        }
      });
      return val;
    });
  } else {
    // Native high priority siren/pulse beep
    uri = createCustomWavDataUri(sampleRate, 0.8, (t) => {
      const mod = Math.sin(2 * Math.PI * 8 * t) * 0.5 + 0.5;
      const freq = 1200 + mod * 600;
      const env = Math.min(1, t / 0.05) * Math.max(0, 1 - t / 0.8);
      return Math.sin(2 * Math.PI * freq * t) * env * 0.7;
    });
  }

  WAV_CACHE[soundType] = uri;
  return uri;
};

/**
 * Plays a short, crisp digital "Bip-Bip" confirmation/reminder
 */
export const playShortBip = () => {
  let played = false;

  try {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'running') {
      const now = ctx.currentTime;
      // Beep 1
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(1046.5, now);
      gain1.gain.setValueAtTime(0, now);
      gain1.gain.linearRampToValueAtTime(0.4, now + 0.02);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.12);

      // Beep 2
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1318.51, now + 0.14);
      gain2.gain.setValueAtTime(0, now + 0.14);
      gain2.gain.linearRampToValueAtTime(0.45, now + 0.16);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.14);
      osc2.stop(now + 0.32);

      played = true;
    }
  } catch {}

  // Fallback to pre-synthesized WAV Audio if Web Audio was not running
  if (!played && typeof Audio !== 'undefined') {
    try {
      const uri = getWavDataUriForSound('bip');
      if (uri) {
        const snd = new Audio(uri);
        snd.volume = 1.0;
        snd.play().catch(() => {});
      }
    } catch {}
  }

  // Haptic feedback
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate([80, 50, 120]);
    } catch {}
  }
};

import {
  CustomAudioTrack,
  getCustomAudioTracks,
  saveCustomAudioTrack,
  deleteCustomAudioTrack,
  findCustomAudioTrack,
  getTrackDataUrl
} from './audioStorage';

export type { CustomAudioTrack };
export { getCustomAudioTracks, saveCustomAudioTrack, deleteCustomAudioTrack, findCustomAudioTrack, getTrackDataUrl };

export const ALARM_SOUND_OPTIONS: { id: AlarmSoundType; name: string; description: string; icon: string }[] = [
  { id: 'digital', name: 'Alarme Digital (Despertador)', description: 'Toque clássico e sonoro de despertador digital', icon: '⏰' },
  { id: 'chime', name: 'Carrilhão & Harpa Suave', description: 'Acordes harmônicos e agradáveis', icon: '🎵' },
  { id: 'bip', name: 'Bip Duplo Executivo', description: 'Dois pulsos rápidos e discretos de notificação', icon: '⚡' },
  { id: 'bell', name: 'Sino Ressonante', description: 'Toque de sino metálico com eco persistente', icon: '🔔' },
  { id: 'marimba', name: 'Marimba Tropical', description: 'Melodia alegre e moderna estilo smartphone', icon: '🎶' },
  { id: 'native', name: 'Vibração & Tom Nativo', description: 'Vibração contínua e bip padrão do sistema', icon: '📱' }
];

export const getDefaultAlarmSound = (): AlarmSoundType => {
  if (typeof window === 'undefined') return 'digital';
  try {
    const saved = localStorage.getItem('agenda_hp_default_alarm_sound') as AlarmSoundType;
    if (saved) {
      return saved;
    }
  } catch {}
  return 'digital';
};

export const setDefaultAlarmSound = (sound: AlarmSoundType) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('agenda_hp_default_alarm_sound', sound);
  } catch {}
};

// Cache of decoded Web Audio buffers for custom uploaded MP3/WAV files
const decodedAudioBufferCache = new Map<string, AudioBuffer>();
let activeBufferSource: AudioBufferSourceNode | null = null;

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Pre-decodes a custom audio data URL into a Web Audio API buffer so it plays instantly with zero autoplay latency
 */
export async function predecodeCustomAudio(dataUrl: string, key?: string): Promise<AudioBuffer | null> {
  const ctx = getAudioContext();
  if (!ctx || !dataUrl || !dataUrl.includes(',')) return null;
  const cacheKey = key || dataUrl.slice(0, 100);
  if (decodedAudioBufferCache.has(cacheKey)) {
    return decodedAudioBufferCache.get(cacheKey)!;
  }
  try {
    const base64Data = dataUrl.split(',')[1];
    const arrayBuffer = base64ToArrayBuffer(base64Data);
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
    decodedAudioBufferCache.set(cacheKey, audioBuffer);
    return audioBuffer;
  } catch (err) {
    console.warn('[AlarmSound] decodeAudioData error (falling back to HTML5 Audio):', err);
    return null;
  }
}

let lastAlarmSoundTime = 0;
let activeAudioElement: HTMLAudioElement | null = null;
let isBufferPlaying = false;

/**
 * Checks if a custom audio track is still actively playing (prevents echo/restarting mid-track)
 */
const isAudioCurrentlyPlaying = (): boolean => {
  if (isBufferPlaying) return true;
  if (activeAudioElement && !activeAudioElement.paused && !activeAudioElement.ended) {
    return true;
  }
  return false;
};

/**
 * Plays the chosen alarm sound type with dual-channel reliability (Web Audio + HTML5 Audio fallback)
 */
export const playSelectedAlarmSound = (
  soundType: AlarmSoundType = 'digital',
  customSoundUrl?: string,
  force = false,
  skipIfPlaying = false
) => {
  if (skipIfPlaying && isAudioCurrentlyPlaying()) {
    return;
  }

  const nowMs = Date.now();
  // Anti-echo protection: 350ms for forced user preview, 1200ms for background checks
  const minInterval = force ? 350 : 1200;
  if (nowMs - lastAlarmSoundTime < minInterval) {
    return;
  }
  lastAlarmSoundTime = nowMs;

  // Stop any previously playing elements cleanly before starting a new pulse
  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
    } catch {}
    activeAudioElement = null;
  }
  if (activeBufferSource) {
    try {
      activeBufferSource.onended = null;
      activeBufferSource.stop();
      activeBufferSource.disconnect();
    } catch {}
    activeBufferSource = null;
    isBufferPlaying = false;
  }

  // 1. Check for custom audio file from user's phone / downloads (WAV / MP3)
  if (customSoundUrl || soundType.startsWith('custom_')) {
    let urlToPlay = customSoundUrl;
    if (!urlToPlay && soundType.startsWith('custom_')) {
      const match = findCustomAudioTrack(soundType);
      if (match && match.dataUrl && match.dataUrl.length > 50) {
        urlToPlay = match.dataUrl;
      }
    }

    if (urlToPlay) {
      let customPlayed = false;

      // A. Try Web Audio buffer playback (Bypasses all mobile autoplay restrictions once ctx is unlocked)
      const ctx = getAudioContext();
      const cacheKey = soundType || urlToPlay.slice(0, 100);
      const cachedBuffer = decodedAudioBufferCache.get(cacheKey) || decodedAudioBufferCache.get(urlToPlay.slice(0, 100));

      if (ctx && cachedBuffer) {
        try {
          if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
          }
          const source = ctx.createBufferSource();
          source.buffer = cachedBuffer;
          source.connect(ctx.destination);
          isBufferPlaying = true;
          source.onended = () => {
            isBufferPlaying = false;
            if (activeBufferSource === source) {
              activeBufferSource = null;
            }
          };
          source.start(0);
          activeBufferSource = source;
          customPlayed = true;
        } catch (e) {
          isBufferPlaying = false;
          console.warn('[AlarmSound] Web Audio buffer play error:', e);
        }
      } else if (urlToPlay.startsWith('data:audio/')) {
        // Predecode in background for subsequent loop triggers ONLY when not already playing via HTML5
        predecodeCustomAudio(urlToPlay, cacheKey).catch(() => {});
      }

      // B. Fallback to HTML5 Audio element ONLY if Web Audio didn't play (prevents double playback echo)
      if (!customPlayed && typeof Audio !== 'undefined') {
        try {
          if (!unlockedAudioPlayer) {
            unlockedAudioPlayer = new Audio();
            unlockedAudioPlayer.preload = 'auto';
          }
          unlockedAudioPlayer.src = urlToPlay;
          unlockedAudioPlayer.volume = 1.0;
          unlockedAudioPlayer.currentTime = 0;
          unlockedAudioPlayer.loop = false;
          activeAudioElement = unlockedAudioPlayer;

          const playPromise = unlockedAudioPlayer.play();
          if (playPromise !== undefined) {
            playPromise
              .then(() => {
                customPlayed = true;
              })
              .catch((err) => {
                console.warn('[AlarmSound] HTML5 Audio play error:', err);
                if (!customPlayed) {
                  playSynthesizedTone(soundType);
                }
              });
          }
        } catch (err) {
          console.warn('[AlarmSound] unlockedAudioPlayer exception:', err);
          if (!customPlayed) {
            playSynthesizedTone(soundType);
          }
        }
      }

      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([400, 150, 400, 150, 600]);
      }
      return;
    } else if (soundType.startsWith('custom_')) {
      // Audio not in memory yet: asynchronously retrieve from IndexedDB
      getTrackDataUrl(soundType).then((asyncUrl) => {
        if (asyncUrl) {
          playSelectedAlarmSound(soundType, asyncUrl, true, skipIfPlaying);
        }
      });
      return;
    }
  }

  // 2. Play standard synthesized tone (guaranteed audible sound)
  playSynthesizedTone(soundType);
};

/**
 * Synthesizes and plays the tone with immediate HTML5 Audio fallback
 */
function playSynthesizedTone(soundType: AlarmSoundType) {
  let playedWithWebAudio = false;
  const ctx = getAudioContext();

  // Map any custom or unknown sound type to a crisp, audible tone so it NEVER plays silence!
  const effectiveType: AlarmSoundType =
    soundType === 'chime' || soundType === 'bip' || soundType === 'bell' || soundType === 'marimba' || soundType === 'native'
      ? soundType
      : 'digital';

  if (ctx) {
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    // CRITICAL: Only use Web Audio oscillators if ctx is genuinely 'running'!
    // On Android WebView after screen sleep, ctx.state can stay 'suspended', producing silence.
    if (ctx.state === 'running') {
      try {
        const now = ctx.currentTime;

        if (effectiveType === 'digital') {
          [0, 0.22, 0.44, 0.66].forEach((offset) => {
            const start = now + offset;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(1760, start);
            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(0.5, start + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.12);
          });
          playedWithWebAudio = true;
        } else if (effectiveType === 'chime') {
          const notes = [1046.5, 1318.51, 1567.98, 2093.0];
          notes.forEach((freq, idx) => {
            const start = now + idx * 0.12;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(0.5, start + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.4);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.4);
          });
          playedWithWebAudio = true;
        } else if (effectiveType === 'bip') {
          playShortBip();
          playedWithWebAudio = true;
        } else if (effectiveType === 'bell') {
          const baseFreq = 587.33;
          const osc = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(baseFreq, now);
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(baseFreq * 2.76, now);
          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.7, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
          osc.connect(gain);
          osc2.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc2.start(now);
          osc.stop(now + 1.2);
          osc2.stop(now + 1.2);
          playedWithWebAudio = true;
        } else if (effectiveType === 'marimba') {
          const marimbaNotes = [1318.51, 1661.22, 1975.53, 2637.02];
          marimbaNotes.forEach((freq, idx) => {
            const start = now + idx * 0.14;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(0.6, start + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.25);
          });
          playedWithWebAudio = true;
        } else if (effectiveType === 'native') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(1480, now);
          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.6, now + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.5);
          playedWithWebAudio = true;
        }
      } catch (err) {
        console.warn('Web Audio playback error:', err);
      }
    }
  }

  // HTML5 Audio fallback reusing pre-unlocked audio player first (bypasses WebView autoplay lock after sleep)
  if (!playedWithWebAudio && typeof Audio !== 'undefined') {
    try {
      const wavUri = getWavDataUriForSound(effectiveType);
      if (wavUri) {
        if (unlockedAudioPlayer) {
          unlockedAudioPlayer.src = wavUri;
          unlockedAudioPlayer.volume = 1.0;
          unlockedAudioPlayer.currentTime = 0;
          unlockedAudioPlayer.loop = false;
          activeAudioElement = unlockedAudioPlayer;
          unlockedAudioPlayer.play().catch(() => {
            const snd = new Audio(wavUri);
            snd.volume = 1.0;
            activeAudioElement = snd;
            snd.play().catch(() => {});
          });
        } else {
          const snd = new Audio(wavUri);
          snd.volume = 1.0;
          activeAudioElement = snd;
          snd.play().catch(() => {});
        }
      }
    } catch (e) {
      console.warn('HTML5 Audio fallback error:', e);
    }
  }

  // Device vibration pattern based on sound type
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      if (effectiveType === 'digital') {
        navigator.vibrate([300, 100, 300, 100, 300, 100, 500]);
      } else if (effectiveType === 'native') {
        navigator.vibrate([600, 200, 600, 200, 1000]);
      } else {
        navigator.vibrate([250, 100, 250, 100, 350]);
      }
    } catch {}
  }
}

/**
 * Plays an alarm chime sequence for scheduled appointment alarms
 */
export const playAlarmChime = () => {
  playSelectedAlarmSound('chime', undefined, true);
};

let continuousAlarmInterval: any = null;
let currentAlarmingApptId: string | null = null;
let alarmSessionToken = 0;

export const startContinuousAlarm = (
  soundType: AlarmSoundType = 'digital',
  customSoundUrl?: string,
  apptId?: string
) => {
  if (continuousAlarmInterval) {
    if (apptId) currentAlarmingApptId = apptId;
    return;
  }

  const sessionToken = ++alarmSessionToken;
  currentAlarmingApptId = apptId || 'active';

  // If custom sound url is not in appointment, resolve from IndexedDB
  if (!customSoundUrl && soundType.startsWith('custom_')) {
    getTrackDataUrl(soundType).then((resolvedUrl) => {
      // If alarm was already silenced while loading from IndexedDB, abort
      if (sessionToken !== alarmSessionToken) return;
      const urlToUse = resolvedUrl || customSoundUrl;
      playSelectedAlarmSound(soundType, urlToUse, false, false);
      if (continuousAlarmInterval) clearInterval(continuousAlarmInterval);
      continuousAlarmInterval = setInterval(() => {
        // skipIfPlaying = true ensures long MP3/WAV tracks finish without echoing over themselves
        playSelectedAlarmSound(soundType, urlToUse, true, true);
      }, 3500);
    });
    return;
  }

  // Play single initial tone
  playSelectedAlarmSound(soundType, customSoundUrl, false, false);

  // Repeat ringing every 3.5 seconds until user marks 'Em Andamento' or dismisses
  continuousAlarmInterval = setInterval(() => {
    playSelectedAlarmSound(soundType, customSoundUrl, true, true);
  }, 3500);
};

export const stopContinuousAlarm = () => {
  alarmSessionToken++;
  if (continuousAlarmInterval) {
    clearInterval(continuousAlarmInterval);
    continuousAlarmInterval = null;
  }
  if (activeBufferSource) {
    try {
      activeBufferSource.onended = null;
      activeBufferSource.stop();
      activeBufferSource.disconnect();
    } catch {}
    activeBufferSource = null;
  }
  isBufferPlaying = false;
  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
    } catch {}
    activeAudioElement = null;
  }
  if (unlockedAudioPlayer) {
    try {
      unlockedAudioPlayer.pause();
      unlockedAudioPlayer.currentTime = 0;
    } catch {}
  }
  currentAlarmingApptId = null;
  lastAlarmSoundTime = 0;
};

export const isAlarmRinging = () => Boolean(continuousAlarmInterval);
