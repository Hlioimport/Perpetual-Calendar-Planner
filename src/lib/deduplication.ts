import { Appointment } from '../types';
import { normalizeDateStr } from './dateUtils';
import { isAppointmentScheduledInFuture } from './colorUtils';
import { db } from './firebase';
import { getLocalAppointments, saveLocalAppointments } from './db';
import { doc, deleteDoc, updateDoc } from 'firebase/firestore';

const APPOINTMENTS_COLLECTION = 'appointments';

/**
 * Normalizes title for bulletproof deduplication:
 * - Removes accents / diacritics (á -> a, ç -> c, etc.)
 * - Removes extra spaces, line breaks, leading/trailing punctuation
 * - Strips common recurrence / export tags added by Google Calendar or previous syncs
 */
export const normalizeTitleForDeduplication = (title: string | undefined | null): string => {
  if (!title) return '';
  return title
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove diacritics
    .replace(/\s*\(recorrência\s*(anual|mensal|semanal|diária)?\)/gi, '')
    .replace(/\s*\(recorrencia\s*(anual|mensal|semanal|diaria)?\)/gi, '')
    .replace(/\s*\(google\s*calendar\)/gi, '')
    .replace(/\s*\(cópia\)/gi, '')
    .replace(/\s*\(copia\)/gi, '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/[.,;:!?]+$/, '')
    .trim();
};

/**
 * Normalizes time string (e.g. "09:00:00" -> "09:00", "9:00" -> "09:00")
 */
export const normalizeTimeForDeduplication = (time: string | undefined | null): string => {
  if (!time) return '';
  const trimmed = time.trim();
  const match = trimmed.match(/^(\d{1,2}):(\d{2})(:(\d{2}))?$/);
  if (match) {
    const hh = match[1].padStart(2, '0');
    const mm = match[2];
    return `${hh}:${mm}`;
  }
  return trimmed;
};

export interface DuplicateGroup {
  key: string;
  normalizedTitle: string;
  date: string;
  items: Appointment[];
  primaryItem: Appointment;
}

/**
 * Identifies duplicate groups across an appointments list.
 * Two appointments are duplicates if:
 * 1. They share the same normalized date AND the same normalized title; OR
 * 2. They share the same normalized date AND exact same notes/summary.
 */
export const findDuplicateGroups = (appointments: Appointment[]): DuplicateGroup[] => {
  if (!Array.isArray(appointments) || appointments.length <= 1) return [];

  const groupsMap = new Map<string, Appointment[]>();

  for (const appt of appointments) {
    if (!appt || typeof appt !== 'object') continue;
    const normDate = normalizeDateStr(appt.date);
    const normTitle = normalizeTitleForDeduplication(appt.title);

    // Primary key is normalized date + normalized title
    let key = `${normDate}___${normTitle}`;

    // If title was empty or generic, use first 40 chars of notes
    if (!normTitle && appt.notes) {
      const normNotesKey = normalizeTitleForDeduplication(appt.notes.slice(0, 40));
      key = `${normDate}___notes_${normNotesKey}`;
    }

    if (!groupsMap.has(key)) {
      groupsMap.set(key, []);
    }
    groupsMap.get(key)!.push(appt);
  }

  const duplicateGroups: DuplicateGroup[] = [];

  for (const [key, items] of groupsMap.entries()) {
    if (items.length > 1) {
      // Pick the best primary item: prefer one with cloud ID, non-empty time, notes, and earlier creation
      const sorted = [...items].sort((a, b) => {
        if (!a) return 1;
        if (!b) return -1;
        // Prefer item with notes
        const aHasNotes = Boolean(a.notes && a.notes.trim().length > 0);
        const bHasNotes = Boolean(b.notes && b.notes.trim().length > 0);
        if (aHasNotes !== bHasNotes) return aHasNotes ? -1 : 1;

        // Prefer item with time
        const aHasTime = Boolean(a.time && a.time.trim().length > 0);
        const bHasTime = Boolean(b.time && b.time.trim().length > 0);
        if (aHasTime !== bHasTime) return aHasTime ? -1 : 1;

        // Prefer Firestore ID over local_offline_
        const aId = String(a.id || '');
        const bId = String(b.id || '');
        const aIsLocal = aId.startsWith('local_');
        const bIsLocal = bId.startsWith('local_');
        if (aIsLocal !== bIsLocal) return aIsLocal ? 1 : -1;

        // Prefer completed or in_progress over pending
        if (a.status !== b.status) {
          if (a.status === 'completed') return -1;
          if (b.status === 'completed') return 1;
        }

        return (a.createdAt || 0) - (b.createdAt || 0);
      });

      const primaryItem = sorted[0];
      if (!primaryItem) continue;
      const normTitle = normalizeTitleForDeduplication(primaryItem.title);
      const date = normalizeDateStr(primaryItem.date);

      duplicateGroups.push({
        key,
        normalizedTitle: normTitle || primaryItem.title || 'Compromisso',
        date,
        items,
        primaryItem
      });
    }
  }

  return duplicateGroups;
};

/**
 * Calculates total duplicate count (number of redundant items that will be removed)
 */
export const countDuplicatesInAppointments = (appointments: Appointment[]): number => {
  if (!Array.isArray(appointments) || appointments.length <= 1) return 0;
  const groups = findDuplicateGroups(appointments);
  return groups.reduce((acc, g) => acc + (g.items.length - 1), 0);
};

/**
 * Merges two notes texts avoiding redundancy and preserving formatting
 */
export const mergeNotesTexts = (existingNotes = '', incomingNotes = ''): string => {
  const a = (existingNotes || '').trim();
  const b = (incomingNotes || '').trim();

  if (!a) return b;
  if (!b) return a;
  if (a === b) return a;
  if (a.includes(b)) return a;
  if (b.includes(a)) return b;

  // Split both by lines and deduplicate lines
  const linesA = a.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const linesB = b.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const mergedLines = [...linesA];
  for (const line of linesB) {
    if (!mergedLines.includes(line)) {
      mergedLines.push(line);
    }
  }

  return mergedLines.join('\n');
};

/**
 * Deduplicates in-memory appointments list safely:
 * - Retains all notes without losing content
 * - Preserves times, alarms, categories, and active statuses
 */
export const deduplicateAppointmentsList = (
  list: Appointment[]
): { uniqueList: Appointment[]; duplicatesRemoved: number; groupsCount: number } => {
  if (!list || list.length <= 1) {
    return { uniqueList: list || [], duplicatesRemoved: 0, groupsCount: 0 };
  }

  const groups = findDuplicateGroups(list);
  if (groups.length === 0) {
    return { uniqueList: list, duplicatesRemoved: 0, groupsCount: 0 };
  }

  const removedIds = new Set<string>();
  const updatedPrimaryMap = new Map<string, Appointment>();

  for (const group of groups) {
    const primary = { ...group.primaryItem };

    for (const item of group.items) {
      if (item.id === primary.id) continue;

      removedIds.add(item.id);

      // Merge notes
      primary.notes = mergeNotesTexts(primary.notes, item.notes);

      // Merge time / alarm
      if (!primary.time && item.time) {
        primary.time = normalizeTimeForDeduplication(item.time);
        primary.alarmEnabled = Boolean(item.alarmEnabled);
      }

      // Preserve status if completed, or in_progress only when not scheduled in the future
      const isFuture = isAppointmentScheduledInFuture({
        date: normalizeDateStr(primary.date),
        time: primary.time
      });
      if (primary.status === 'pending') {
        if (item.status === 'completed') {
          primary.status = 'completed';
        } else if (item.status === 'in_progress' && !isFuture) {
          primary.status = 'in_progress';
        }
      } else if (primary.status === 'in_progress' && isFuture) {
        primary.status = 'pending';
      }

      // Preserve category if primary is 'outro' and duplicate has specific category
      if (primary.category === 'outro' && item.category && item.category !== 'outro') {
        primary.category = item.category;
      }
    }

    primary.updatedAt = Date.now();
    updatedPrimaryMap.set(primary.id, primary);
  }

  const uniqueList: Appointment[] = [];
  for (const appt of list) {
    if (removedIds.has(appt.id)) {
      continue;
    }
    if (updatedPrimaryMap.has(appt.id)) {
      uniqueList.push(updatedPrimaryMap.get(appt.id)!);
    } else {
      uniqueList.push(appt);
    }
  }

  return {
    uniqueList,
    duplicatesRemoved: removedIds.size,
    groupsCount: groups.length
  };
};

/**
 * Removes duplicate appointments from both localStorage and Firestore.
 */
export const removeDuplicateAppointmentsEverywhere = async (
  userId?: string,
  sourceList?: Appointment[]
): Promise<{ uniqueList: Appointment[]; duplicatesRemoved: number; totalRemaining: number }> => {
  const current = sourceList && sourceList.length > 0 ? sourceList : getLocalAppointments();
  const { uniqueList, duplicatesRemoved } = deduplicateAppointmentsList(current);

  if (duplicatesRemoved > 0) {
    // 1. Immediately update localStorage
    saveLocalAppointments(uniqueList);

    // 2. If logged in, execute cleanup in Firestore
    if (userId) {
      const keptIds = new Set(uniqueList.map((u) => u.id));
      const removedItems = current.filter((c) => !keptIds.has(c.id));

      // Delete removed duplicate documents
      for (const item of removedItems) {
        if (!item.id.startsWith('local_')) {
          deleteDoc(doc(db, APPOINTMENTS_COLLECTION, item.id)).catch((err) => {
            console.warn('Erro ao deletar documento duplicado no Firestore:', item.id, err);
          });
        }
      }

      // Update kept documents with consolidated notes and fields
      for (const kept of uniqueList) {
        if (!kept.id.startsWith('local_')) {
          updateDoc(doc(db, APPOINTMENTS_COLLECTION, kept.id), {
            notes: kept.notes || '',
            time: kept.time || '',
            alarmEnabled: Boolean(kept.alarmEnabled),
            status: kept.status || 'pending',
            category: kept.category || 'outro',
            updatedAt: Date.now()
          }).catch((err) => {
            console.warn('Erro ao atualizar documento unificado no Firestore:', kept.id, err);
          });
        }
      }
    }
  }

  return { uniqueList, duplicatesRemoved, totalRemaining: uniqueList.length };
};
