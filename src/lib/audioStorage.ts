/**
 * Persistent Audio Storage using IndexedDB with Memory & LocalStorage sync.
 * Solves LocalStorage 5MB quota errors for uploaded MP3/WAV tracks from phone.
 */

export interface CustomAudioTrack {
  id: string;
  name: string;
  dataUrl: string;
  uploadedAt: number;
}

const DB_NAME = 'agenda_hp_audio_db';
const DB_VERSION = 1;
const STORE_NAME = 'tracks';
const LOCAL_STORAGE_FALLBACK_KEY = 'agenda_hp_custom_audio_tracks';

// In-memory cache for 0ms synchronous UI reads and fast alarm lookups
let inMemoryTracks: CustomAudioTrack[] = [];
let isInitialized = false;

function openDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      resolve(null);
      return;
    }
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        console.warn('Could not open IndexedDB for audio:', req.error);
        resolve(null);
      };
    } catch (e) {
      console.warn('IndexedDB open error:', e);
      resolve(null);
    }
  });
}

/**
 * Initializes and hydrates custom audio tracks from IndexedDB + LocalStorage into memory
 */
export async function initAudioStorage(): Promise<CustomAudioTrack[]> {
  // 1. Initial hydrate from LocalStorage for immediate dropdown names
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_FALLBACK_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && inMemoryTracks.length === 0) {
          inMemoryTracks = parsed;
        }
      }
    } catch {}
  }

  // 2. Hydrate from IndexedDB (the authoritative store that supports large MP3/WAV files)
  try {
    const db = await openDB();
    if (db) {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      const dbTracks = await new Promise<CustomAudioTrack[]>((resolve) => {
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });

      if (dbTracks.length > 0) {
        // IndexedDB tracks are authoritative with complete audio data
        const map = new Map<string, CustomAudioTrack>();
        dbTracks.forEach((t) => map.set(t.id, t));
        inMemoryTracks.forEach((t) => {
          if (!map.has(t.id)) map.set(t.id, t);
        });
        inMemoryTracks = Array.from(map.values()).sort((a, b) => b.uploadedAt - a.uploadedAt);
      } else if (inMemoryTracks.length > 0) {
        // Save existing in-memory tracks with data to DB
        const writeTx = db.transaction(STORE_NAME, 'readwrite');
        const writeStore = writeTx.objectStore(STORE_NAME);
        inMemoryTracks.forEach((t) => {
          if (t.dataUrl && t.dataUrl.length > 100) {
            writeStore.put(t);
          }
        });
      }
    }
  } catch (err) {
    console.warn('Failed to hydrate audio from IndexedDB:', err);
  }

  isInitialized = true;
  return inMemoryTracks;
}

// Auto-run on module load in browser
if (typeof window !== 'undefined') {
  initAudioStorage().catch(() => {});
}

/**
 * Synchronous get for UI dropdowns & instant playback
 */
export function getCustomAudioTracks(): CustomAudioTrack[] {
  if (!isInitialized && typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_FALLBACK_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && inMemoryTracks.length === 0) {
          inMemoryTracks = parsed;
        }
      }
    } catch {}
  }
  return inMemoryTracks;
}

/**
 * Find track by ID or by name
 */
export function findCustomAudioTrack(trackIdOrName: string): CustomAudioTrack | undefined {
  if (!trackIdOrName) return inMemoryTracks[0];
  const direct = inMemoryTracks.find((t) => t.id === trackIdOrName || t.name === trackIdOrName);
  if (direct) return direct;
  // If trackIdOrName starts with custom_ or is a saved track, return first matching track or any track with valid audio
  const byPrefix = inMemoryTracks.find((t) => t.id.startsWith(trackIdOrName) || trackIdOrName.startsWith(t.id));
  if (byPrefix) return byPrefix;
  if (trackIdOrName.startsWith('custom_') && inMemoryTracks.length > 0) {
    return inMemoryTracks[0];
  }
  return undefined;
}

/**
 * Asynchronously retrieve full dataUrl if not in memory
 */
export async function getTrackDataUrl(trackIdOrName: string): Promise<string | undefined> {
  if (!trackIdOrName) {
    return inMemoryTracks[0]?.dataUrl;
  }
  const mem = findCustomAudioTrack(trackIdOrName);
  if (mem && mem.dataUrl && mem.dataUrl.length > 100) {
    return mem.dataUrl;
  }
  try {
    const db = await openDB();
    if (db) {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      // Try by ID first
      let track = await new Promise<CustomAudioTrack | undefined>((resolve) => {
        const req = store.get(trackIdOrName);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(undefined);
      });
      // If not found by direct ID, search all stored tracks
      if (!track || !track.dataUrl) {
        const allTracks = await new Promise<CustomAudioTrack[]>((resolve) => {
          const req = store.getAll();
          req.onsuccess = () => resolve(req.result || []);
          req.onerror = () => resolve([]);
        });
        track = allTracks.find((t) => t.id === trackIdOrName || t.name === trackIdOrName) ||
          allTracks.find((t) => t.dataUrl && t.dataUrl.length > 100) ||
          allTracks[0];
      }
      if (track && track.dataUrl) {
        const idx = inMemoryTracks.findIndex((t) => t.id === track!.id);
        if (idx >= 0) {
          inMemoryTracks[idx] = track;
        } else {
          inMemoryTracks.push(track);
        }
        return track.dataUrl;
      }
    }
  } catch {}
  return mem?.dataUrl || inMemoryTracks[0]?.dataUrl;
}

/**
 * Saves or updates a custom audio track in memory, IndexedDB, and LocalStorage if size permits.
 */
export function saveCustomAudioTrack(name: string, dataUrl: string, existingId?: string): CustomAudioTrack {
  const id = existingId || `custom_${Date.now()}`;
  const cleanName = name.replace(/\.[^/.]+$/, '').trim().slice(0, 50) || 'Meu Toque';
  
  const track: CustomAudioTrack = {
    id,
    name: cleanName,
    dataUrl,
    uploadedAt: Date.now()
  };

  // 1. Immediately update in-memory cache with full audio
  inMemoryTracks = [track, ...inMemoryTracks.filter((t) => t.id !== id && t.name !== cleanName)].slice(0, 30);

  // 2. Persist to IndexedDB asynchronously (holds full multi-megabyte MP3/WAV safely)
  openDB().then((db) => {
    if (!db) return;
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(track);
    } catch (e) {
      console.warn('Error saving track to IndexedDB:', e);
    }
  }).catch(() => {});

  // 3. Persist metadata to LocalStorage for fast UI rendering on cold boot
  if (typeof window !== 'undefined') {
    try {
      const metaOnlyTracks = inMemoryTracks.map((t) => ({
        id: t.id,
        name: t.name,
        uploadedAt: t.uploadedAt,
        dataUrl: t.dataUrl.length < 50000 ? t.dataUrl : '' // only store small clips in localStorage to avoid quota errors
      }));
      localStorage.setItem(LOCAL_STORAGE_FALLBACK_KEY, JSON.stringify(metaOnlyTracks));
    } catch {}
  }

  return track;
}

/**
 * Delete a custom audio track
 */
export function deleteCustomAudioTrack(id: string): CustomAudioTrack[] {
  inMemoryTracks = inMemoryTracks.filter((t) => t.id !== id);

  openDB().then((db) => {
    if (!db) return;
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(id);
    } catch (e) {
      console.warn('Error deleting track from IndexedDB:', e);
    }
  }).catch(() => {});

  if (typeof window !== 'undefined') {
    try {
      const metaOnlyTracks = inMemoryTracks.map((t) => ({
        id: t.id,
        name: t.name,
        uploadedAt: t.uploadedAt,
        dataUrl: ''
      }));
      localStorage.setItem(LOCAL_STORAGE_FALLBACK_KEY, JSON.stringify(metaOnlyTracks));
    } catch {}
  }

  return inMemoryTracks;
}
