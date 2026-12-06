import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  onSnapshot,
  getDocs,
  setDoc,
  serverTimestamp,
  orderBy,
  or
} from 'firebase/firestore';
import { db } from './firebase';
import { Appointment, AgendaShare } from '../types';
import { normalizeDateStr } from './dateUtils';

const APPOINTMENTS_COLLECTION = 'appointments';
const SHARES_COLLECTION = 'agenda_shares';
const LOCAL_STORAGE_KEY = 'agenda_perpetua_local_appointments';
const SEED_FLAG_KEY = 'agenda_perpetua_seeded_v1';

// Helper for checking if sample seed was already loaded
export const isSeedInitialized = (): boolean => {
  try {
    return localStorage.getItem(SEED_FLAG_KEY) === 'true';
  } catch {
    return false;
  }
};

export const markSeedInitialized = () => {
  try {
    localStorage.setItem(SEED_FLAG_KEY, 'true');
  } catch (err) {
    console.error('Error marking seed initialized', err);
  }
};

// Helper for local storage guest mode or offline backup
export const getLocalAppointments = (): Appointment[] => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && typeof item === 'object' && typeof item.id === 'string');
  } catch {
    return [];
  }
};

export const saveLocalAppointments = (items: Appointment[]) => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    try {
      // Se estourar a cota de 5MB do LocalStorage, salva sem os bytes pesados de áudio
      // (o áudio completo fica 100% seguro e preservado no IndexedDB)
      const safeItems = items.map((a) => {
        if (a.customSoundUrl && a.customSoundUrl.length > 50000) {
          return { ...a, customSoundUrl: undefined };
        }
        return a;
      });
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(safeItems));
    } catch (e) {
      console.warn('Could not save local appointments to localStorage:', e);
    }
  }
};

// Real-time listener for user's appointments (own + shared)
export const subscribeToAppointments = (
  userId: string,
  userEmail: string | null,
  activeAgendaUid: string | null, // null = own agenda, string = shared user's agenda
  onData: (appointments: Appointment[]) => void,
  onError?: (error: Error) => void
) => {
  if (!userId) {
    // Guest mode
    const localData = getLocalAppointments();
    onData(localData);
    return () => {};
  }

  const targetUid = activeAgendaUid || userId;

  try {
    const collRef = collection(db, APPOINTMENTS_COLLECTION);
    
    // Query for appointments belonging to targetUid
    const q = query(
      collRef,
      where('userId', '==', targetUid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        // Map unique documents
        const seenIds = new Set<string>();
        const items: Appointment[] = [];

        snapshot.docs.forEach((d) => {
          if (!seenIds.has(d.id)) {
            seenIds.add(d.id);
            const docData = d.data() as Omit<Appointment, 'id'>;
            const normDate = normalizeDateStr(docData.date);
            items.push({
              id: d.id,
              ...docData,
              status: docData.status || 'pending',
              date: normDate
            });
          }
        });

        // Sort by date and time
        items.sort((a, b) => {
          const dateComp = a.date.localeCompare(b.date);
          if (dateComp !== 0) return dateComp;
          return (a.time || '').localeCompare(b.time || '');
        });

        // Cache Firestore items locally for instant offline fallback
        if (!activeAgendaUid || activeAgendaUid === userId) {
          saveLocalAppointments(items);
        }

        onData(items);
      },
      (err) => {
        console.error('Firestore subscription error:', err);
        if (onError) onError(err);
        onData(getLocalAppointments());
      }
    );

    return unsubscribe;
  } catch (e) {
    console.error('Failed to set up Firestore listener:', e);
    onData(getLocalAppointments());
    return () => {};
  }
};

/**
 * Synchronizes local guest/offline appointments to Firestore once user signs in / connects online
 * ONLY syncs user-created offline items (local_offline_), NOT temporary sample demo items.
 */
export const syncLocalToCloud = async (userId: string, userEmail: string): Promise<number> => {
  if (!userId || !userEmail) return 0;
  
  const localItems = getLocalAppointments();
  // Only upload real offline items created by user, never sample demo items
  const pendingSync = localItems.filter((item) => item.id.startsWith('local_offline_'));
  
  if (pendingSync.length === 0) return 0;

  let syncedCount = 0;
  const remainingLocal = localItems.filter((item) => !item.id.startsWith('local_offline_'));

  for (const item of pendingSync) {
    try {
      const { id, ...dataToUpload } = item;
      await addDoc(collection(db, APPOINTMENTS_COLLECTION), {
        ...dataToUpload,
        userId,
        userEmail,
        updatedAt: Date.now()
      });
      syncedCount++;
    } catch (e) {
      console.error('Failed to sync appointment to cloud:', item, e);
      // Keep in local if failed
      remainingLocal.push(item);
    }
  }

  saveLocalAppointments(remainingLocal);
  return syncedCount;
};

export const addAppointment = async (
  userId: string,
  userEmail: string,
  data: Omit<Appointment, 'id' | 'userId' | 'userEmail' | 'createdAt' | 'updatedAt'>
): Promise<string> => {
  const now = Date.now();
  const normalizedDate = normalizeDateStr(data.date);
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  
  const rawApptData: any = {
    ...data,
    date: normalizedDate,
    userId: userId || '',
    userEmail: userEmail || '',
    createdAt: now,
    updatedAt: now,
    status: data.status || 'pending',
    category: data.category || 'lembrete',
    sharedWithEmails: data.sharedWithEmails || []
  };

  // Strip any undefined keys so Firestore setDoc never rejects with unsupported undefined fields
  const newApptData: any = {};
  Object.keys(rawApptData).forEach((k) => {
    if (rawApptData[k] !== undefined) {
      newApptData[k] = rawApptData[k];
    }
  });

  // If user is not logged in or is completely offline, generate local item instantly
  if (!userId || !isOnline) {
    const local = getLocalAppointments();
    const id = 'local_offline_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8);
    const item: Appointment = { id, ...newApptData };
    saveLocalAppointments([...local, item]);
    return id;
  }

  // Pre-generate ID so UI can close immediately without awaiting network
  const collRef = collection(db, APPOINTMENTS_COLLECTION);
  const newDocRef = doc(collRef);
  const docId = newDocRef.id;

  // Immediately persist locally
  const local = getLocalAppointments();
  saveLocalAppointments([...local.filter((item) => item.id !== docId), { id: docId, ...newApptData }]);

  // Background Cloud Set (non-blocking for UI)
  const cloudApptData = { ...newApptData };
  if (cloudApptData.customSoundUrl && cloudApptData.customSoundUrl.length > 200000) {
    delete cloudApptData.customSoundUrl;
  }

  setDoc(newDocRef, cloudApptData).catch((err) => {
    console.warn('Background Firestore save queued for sync:', err);
  });

  return docId;
};

export const updateAppointment = async (
  id: string,
  userId: string,
  data: Partial<Appointment>
): Promise<void> => {
  if (!id || id.trim() === '') return;

  const rawData: any = {
    ...data,
    ...(data.date ? { date: normalizeDateStr(data.date) } : {}),
    updatedAt: Date.now()
  };

  // Strip any undefined keys
  const sanitizedData: any = {};
  Object.keys(rawData).forEach((k) => {
    if (rawData[k] !== undefined) {
      sanitizedData[k] = rawData[k];
    }
  });

  // Always update local cache immediately so UI responds in 0ms
  const local = getLocalAppointments();
  const updated = local.map((item) =>
    item.id === id ? { ...item, ...sanitizedData } : item
  );
  saveLocalAppointments(updated);

  if (userId && !id.startsWith('local_')) {
    try {
      const cloudUpdateData = { ...sanitizedData };
      if (cloudUpdateData.customSoundUrl && cloudUpdateData.customSoundUrl.length > 200000) {
        delete cloudUpdateData.customSoundUrl;
      }
      const docRef = doc(db, APPOINTMENTS_COLLECTION, id);
      updateDoc(docRef, cloudUpdateData).catch((err) => {
        console.warn('Background Firestore update queued/fallback:', err);
      });
    } catch (err) {
      console.warn('Background Firestore update setup error:', err);
    }
  }
};

export const deleteAppointment = async (id: string, userId: string): Promise<void> => {
  // ALWAYS remove from local cache immediately
  const local = getLocalAppointments();
  saveLocalAppointments(local.filter((item) => item.id !== id));

  if (userId && !id.startsWith('local_')) {
    const docRef = doc(db, APPOINTMENTS_COLLECTION, id);
    deleteDoc(docRef).catch((err) => {
      console.warn('Background Firestore delete queued:', err);
    });
  }
};

/**
 * Re-export robust deduplication utilities
 */
export {
  normalizeTitleForDeduplication,
  normalizeTimeForDeduplication,
  findDuplicateGroups,
  countDuplicatesInAppointments,
  mergeNotesTexts,
  deduplicateAppointmentsList,
  removeDuplicateAppointmentsEverywhere
} from './deduplication';

import {
  deduplicateAppointmentsList,
  removeDuplicateAppointmentsEverywhere
} from './deduplication';

/**
 * Deduplicates a list of appointments in memory:
 * Matches on normalized date and title with accent/punctuation tolerance.
 * Merges notes into the kept appointment so NO notes are lost.
 */
export const deduplicateAppointments = (
  list: Appointment[]
): { uniqueList: Appointment[]; duplicatesRemoved: number } => {
  const result = deduplicateAppointmentsList(list);
  return {
    uniqueList: result.uniqueList,
    duplicatesRemoved: result.duplicatesRemoved
  };
};

/**
 * Cleans all duplicate appointments from localStorage and Firestore.
 * Safely merges notes and details so no notes or times are lost.
 */
export const removeDuplicateAppointments = async (
  userId?: string,
  sourceList?: Appointment[]
): Promise<{ uniqueList: Appointment[]; duplicatesRemoved: number; totalRemaining: number }> => {
  return await removeDuplicateAppointmentsEverywhere(userId, sourceList);
};

// Agenda Sharing API
export const createShareInvitation = async (
  ownerUid: string,
  ownerEmail: string,
  targetEmail: string
) => {
  const cleanTargetEmail = targetEmail.trim().toLowerCase();
  if (cleanTargetEmail === ownerEmail.toLowerCase()) {
    throw new Error('Você não pode compartilhar sua agenda com você mesmo.');
  }

  const coll = collection(db, SHARES_COLLECTION);
  const q = query(
    coll,
    where('ownerUid', '==', ownerUid),
    where('sharedWithEmail', '==', cleanTargetEmail)
  );

  const existing = await getDocs(q);
  if (!existing.empty) {
    throw new Error(`A agenda já está compartilhada com ${cleanTargetEmail}.`);
  }

  await addDoc(coll, {
    ownerUid,
    ownerEmail,
    sharedWithEmail: cleanTargetEmail,
    status: 'accepted', // Auto-accept so user immediately gains access when invited
    createdAt: Date.now()
  });
};

export const subscribeToSharedAgendas = (
  userEmail: string | null,
  userId: string | null,
  onData: (shares: AgendaShare[]) => void
) => {
  if (!userEmail && !userId) {
    onData([]);
    return () => {};
  }

  try {
    const coll = collection(db, SHARES_COLLECTION);
    
    // We listen to shares where user is either owner or sharedWithEmail
    const cleanEmail = (userEmail || '').toLowerCase();
    
    const q = query(
      coll,
      where('sharedWithEmail', '==', cleanEmail)
    );

    return onSnapshot(q, (snapshot) => {
      const shares: AgendaShare[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AgendaShare, 'id'>)
      }));
      onData(shares);
    }, (err) => {
      console.error('Error fetching shared agendas:', err);
      onData([]);
    });
  } catch (err) {
    console.error('Failed to setup shared agenda listener:', err);
    onData([]);
    return () => {};
  }
};

export const removeShare = async (shareId: string) => {
  const docRef = doc(db, SHARES_COLLECTION, shareId);
  await deleteDoc(docRef);
};
