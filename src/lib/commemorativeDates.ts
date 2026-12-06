import {
  CommemorativeCatalogItem,
  SavedCommemorativeEntry,
  GOOGLE_TASKS_COMMEMORATIVES_2026
} from './commemorativeCatalogData';
import { normalizeDateStr } from './dateUtils';

export type { CommemorativeCatalogItem, SavedCommemorativeEntry };
export { GOOGLE_TASKS_COMMEMORATIVES_2026 };

export const COMMEMORATIVE_STORAGE_KEY = 'agenda_hp_commemorative_calendar_v1';

export const normalizeCommemorativeKey = (name: string | undefined | null): string =>
  String(name || '')
    .trim()
    .replace(/º/g, 'o')
    .replace(/ª/g, 'a')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

// Datas móveis ou feriados oficiais já cobertos pelo módulo de feriados
const MOVING_EXCLUDED = new Set([
  'ano novo chines',
  'inicio da quaresma',
  'quarta feira de cinzas',
  'carnaval',
  'sexta feira santa',
  'sexta feira santa paixao de cristo',
  'pascoa',
  'domingo de pascoa',
  'dia de pentecostes',
  'inicio do inverno solsticio de inverno',
  'corpus christi'
]);

const HOLIDAY_DUPLICATE_EXCLUDED = new Set([
  'confraternizacao universal',
  'confraternizacao universal ano novo',
  'ano novo',
  'tiradentes',
  'dia de sao jorge',
  'dia do trabalho',
  'dia mundial do trabalho',
  'independencia do brasil',
  'nossa senhora aparecida',
  'finados',
  'dia dos mortos',
  'proclamacao da republica',
  'dia nacional da consciencia negra',
  'dia nacional de zumbi e da consciencia negra',
  'consciencia negra',
  'natal'
]);

// Eventos historicamente duplicados em datas erradas no catálogo antigo (migrados automaticamente)
const LEGACY_WRONG_DATE_EVENTS: Record<string, Set<string>> = {
  '01-12': new Set(['sao basilio magno']),
  '01-14': new Set(['aniversario de belem']),
  '01-16': new Set(['papa sao marvelo']),
  '02-05': new Set(['dia do amigo do facebook', 'dia mundial do cancer']),
  '04-11': new Set(['dia da engenharia']),
  '04-15': new Set(['dia mundial do cafe']),
  '04-17': new Set(['dia mundial do hemofilico']),
  '04-21': new Set(['dia do funcionario policial civil']),
  '04-23': new Set(['dia da contabilidade']),
  '04-27': new Set(['dia do sacerdote']),
  '05-19': new Set(['dia dos academicos de direito']),
  '05-27': new Set(['dia do servico de saude', 'dia do ceramista']),
  '05-31': new Set(['dia mundial de combate ao fumo']),
  '06-03': new Set(['dia de sao tome']),
  '06-04': new Set([
    'dia de santa isabel',
    'dia da independencia dos estados unidos',
    'dia internacional do cooperativismo'
  ]),
  '06-21': new Set(['dia do midia']),
  '06-23': new Set(['dia mundial do desporto olimpico']),
  '08-04': new Set(['dia do sacerdote']),
  '10-02': new Set([
    'dia internacional da musica',
    'dia do vereador',
    'dia de santa teresinha',
    'dia internacional das pessoas idosas'
  ]),
  '10-18': new Set(['dia do pintor parede']),
  '10-19': new Set(['dia do profissional de tecnologia da informacao']),
  '11-02': new Set(['dia dos mortos']),
  '11-06': new Set([
    'dia do designer grafico',
    'dia do radioamador',
    'dia do protetico',
    'dia nacional da lingua portuguesa',
    'dia do tecnico em eletronica'
  ])
};

const LEGACY_RENAMES: Record<string, string> = {
  '02-11|dia da internet segura': 'Dia da Internet Segura',
  '02-17|dia mundial do gato': 'Dia Mundial do Gato',
  '03-08|dia internacional da mulher 8 de marco': 'Dia Internacional da Mulher',
  '04-01|dia da mentira 1o de abril': 'Dia da Mentira',
  '05-03|dia nacional do ex combatente': 'Dia Nacional do Ex-Combatente',
  '05-12|dia do engenheiro militar': 'Dia do Engenheiro Militar',
  '05-31|dia mundial sem tabaco': 'Dia Mundial Sem Tabaco',
  '06-14|dia universal de deus': 'Dia Universal de Deus',
  '06-15|dia mundial da consciencializacao da violencia contra a pessoa idosa':
    'Dia Mundial de Conscientização da Violência contra a Pessoa Idosa',
  '07-06|dia da criacao do ibge': 'Dia da Criação do IBGE',
  '08-04|dia do padre': 'Dia do Padre (Sacerdote)',
  '10-19|dia do profissional de informatica':
    'Dia do Profissional de Tecnologia da Informação (Informática)'
};

const isGoogleTasksEntry = (entry: { source?: string; scope?: string }): boolean =>
  /google tasks/i.test(`${String(entry.source || '')} ${String(entry.scope || '')}`);

export const splitCommemorativeParts = (name: string | undefined | null): string[] =>
  String(name || '')
    .split(/\s*·\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

export const sanitizeCommemorativeEntries = (
  list: SavedCommemorativeEntry[]
): SavedCommemorativeEntry[] => {
  if (!Array.isArray(list)) return [];

  const result: SavedCommemorativeEntry[] = [];
  const seenEventsByMonthDay = new Map<string, Set<string>>();
  const googleEntryIndexByMonthDay = new Map<string, number>();
  const seenGoogleGlobalEvents = new Set<string>();

  for (const raw of list) {
    if (
      !raw ||
      !/^\d{2}-\d{2}$/.test(raw.monthDay || '') ||
      !raw.name ||
      !raw.name.trim() ||
      Number(raw.startYear) < 1900
    ) {
      continue;
    }

    const md = raw.monthDay;
    const fromGoogleTasks = isGoogleTasksEntry(raw);
    const wrongForDay = fromGoogleTasks ? LEGACY_WRONG_DATE_EVENTS[md] : undefined;

    if (!seenEventsByMonthDay.has(md)) {
      seenEventsByMonthDay.set(md, new Set<string>());
    }
    const daySeen = seenEventsByMonthDay.get(md)!;

    const cleanParts: string[] = [];
    for (const part of splitCommemorativeParts(raw.name)) {
      let key = normalizeCommemorativeKey(part);
      if (!key) continue;

      if (fromGoogleTasks) {
        if (MOVING_EXCLUDED.has(key) || HOLIDAY_DUPLICATE_EXCLUDED.has(key)) continue;
        if (wrongForDay?.has(key)) continue;
      }

      const renamed = LEGACY_RENAMES[`${md}|${key}`];
      const finalText = renamed || part;
      key = normalizeCommemorativeKey(finalText);
      if (!key) continue;

      // Impede duplicata no mesmo dia (mesmo entre entradas separadas)
      if (daySeen.has(key)) continue;
      // Para entradas do catálogo Google Tasks, garante unicidade global entre datas diferentes
      if (fromGoogleTasks && seenGoogleGlobalEvents.has(key)) continue;

      daySeen.add(key);
      if (fromGoogleTasks) {
        seenGoogleGlobalEvents.add(key);
      }
      cleanParts.push(finalText);
    }

    if (cleanParts.length === 0) continue;

    // Mescla entradas do mesmo dia vindas do Google Tasks para evitar múltiplos cartões duplicados
    if (fromGoogleTasks && googleEntryIndexByMonthDay.has(md)) {
      const existingIdx = googleEntryIndexByMonthDay.get(md)!;
      const existing = result[existingIdx];
      const mergedParts = [...splitCommemorativeParts(existing.name), ...cleanParts];
      const isYearly = existing.recurrence === 'yearly' || raw.recurrence === 'yearly';
      const minStartYear = Math.min(Number(existing.startYear) || 2026, Number(raw.startYear) || 2026);
      result[existingIdx] = {
        ...existing,
        name: mergedParts.join(' · '),
        startYear: minStartYear,
        recurrence: isYearly ? 'yearly' : 'once',
        endYear: isYearly ? null : minStartYear
      };
      continue;
    }

    const sanitizedEntry: SavedCommemorativeEntry = {
      ...raw,
      name: cleanParts.join(' · '),
      startYear: Number(raw.startYear) || 2026,
      recurrence: raw.recurrence === 'yearly' ? 'yearly' : 'once',
      endYear: raw.recurrence === 'yearly' ? null : Number(raw.endYear || raw.startYear || 2026)
    };

    if (fromGoogleTasks) {
      googleEntryIndexByMonthDay.set(md, result.length);
    }
    result.push(sanitizedEntry);
  }

  return result;
};

export const getSavedCommemoratives = (): SavedCommemorativeEntry[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(COMMEMORATIVE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const sanitized = sanitizeCommemorativeEntries(parsed);
    // Migra e persiste automaticamente caso duplicatas ou datas antigas tenham sido removidas
    if (sanitized.length !== parsed.length || JSON.stringify(sanitized) !== JSON.stringify(parsed)) {
      try {
        localStorage.setItem(COMMEMORATIVE_STORAGE_KEY, JSON.stringify(sanitized));
      } catch {
        // Ignore storage write errors in restricted mode
      }
    }
    return sanitized;
  } catch {
    return [];
  }
};

export const saveCommemoratives = (list: SavedCommemorativeEntry[]): SavedCommemorativeEntry[] => {
  const sanitized = sanitizeCommemorativeEntries(list);
  if (typeof window !== 'undefined') {
    localStorage.setItem(COMMEMORATIVE_STORAGE_KEY, JSON.stringify(sanitized));
  }
  return sanitized;
};

export const getSavedCommemorativeMatch = (
  candidate: { monthDay: string; name: string; events?: string[]; scope?: string; source?: string },
  savedList: SavedCommemorativeEntry[]
): SavedCommemorativeEntry | null => {
  const targetName = normalizeCommemorativeKey(candidate.name);
  const exact = savedList.find(
    (z) => z.monthDay === candidate.monthDay && normalizeCommemorativeKey(z.name) === targetName
  );
  if (exact) return exact;

  // Fallback por eventos individuais no mesmo dia (cobre listas salvas antes da limpeza de sinônimos/duplicatas)
  const candEventKeys = new Set(
    (candidate.events && candidate.events.length > 0
      ? candidate.events
      : splitCommemorativeParts(candidate.name)
    )
      .map(normalizeCommemorativeKey)
      .filter(Boolean)
  );
  if (candEventKeys.size === 0) return null;

  return (
    savedList.find((z) => {
      if (z.monthDay !== candidate.monthDay) return false;
      const savedKeys = splitCommemorativeParts(z.name)
        .map(normalizeCommemorativeKey)
        .filter(Boolean);
      return savedKeys.some((k) => candEventKeys.has(k));
    }) || null
  );
};

export const isCommemorativeSaved = (
  candidate: { monthDay: string; name: string; events?: string[] },
  savedList: SavedCommemorativeEntry[]
): boolean => {
  return Boolean(getSavedCommemorativeMatch(candidate, savedList));
};

/**
 * Checks whether a saved commemorative entry applies to a given YYYY-MM-DD date,
 * matching perpetual recurrence logic:
 * - monthDay === MM-DD
 * - year >= startYear
 * - recurrence === 'yearly' OR year <= (endYear || startYear)
 * And guarantees zero duplicate commemorative event names on the same day.
 */
export const getCommemorativesForDate = (
  dateStr: string,
  savedList: SavedCommemorativeEntry[]
): SavedCommemorativeEntry[] => {
  if (!savedList || savedList.length === 0) return [];
  const norm = normalizeDateStr(dateStr);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(norm)) return [];
  const year = Number(norm.slice(0, 4));
  const monthDay = norm.slice(5);

  const result: SavedCommemorativeEntry[] = [];
  const seenEventKeys = new Set<string>();

  for (const item of savedList) {
    if (item.monthDay !== monthDay) continue;
    const startYr = Number(item.startYear || 1900);
    const endYr = Number(item.endYear || startYr);
    if (year < startYr) continue;
    if (item.recurrence !== 'yearly' && year > endYr) continue;

    const uniqueParts: string[] = [];
    for (const part of splitCommemorativeParts(item.name)) {
      const key = normalizeCommemorativeKey(part);
      if (!key || seenEventKeys.has(key)) continue;
      seenEventKeys.add(key);
      uniqueParts.push(part);
    }

    if (uniqueParts.length > 0) {
      result.push({
        ...item,
        name: uniqueParts.join(' · ')
      });
    }
  }

  return result;
};

export const buildSavedEntryFromCandidate = (
  candidate: CommemorativeCatalogItem,
  repeatAnnual: boolean
): SavedCommemorativeEntry => {
  const baseYear = Number(String(candidate.date || `2026-${candidate.monthDay}`).slice(0, 4)) || 2026;
  const dedupedParts: string[] = [];
  const seen = new Set<string>();
  const rawParts =
    candidate.events && candidate.events.length > 0
      ? candidate.events
      : splitCommemorativeParts(candidate.name);

  for (const part of rawParts) {
    const key = normalizeCommemorativeKey(part);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    dedupedParts.push(part.trim());
  }

  const groupName = dedupedParts.join(' · ');
  return {
    id: `COM-${candidate.date || `${baseYear}-${candidate.monthDay}`}-${Math.random().toString(36).slice(2, 8)}`,
    monthDay: candidate.monthDay,
    name: groupName,
    scope: candidate.scope || 'Google Tasks · datas comemorativas 2026',
    source: candidate.source || 'Google Tasks — tarefa datada em 2026',
    startYear: baseYear,
    endYear: repeatAnnual ? null : baseYear,
    recurrence: repeatAnnual ? 'yearly' : 'once'
  };
};

export const splitCommemorativeNames = (entry: SavedCommemorativeEntry): string[] => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of splitCommemorativeParts(entry.name)) {
    const key = normalizeCommemorativeKey(part);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(part);
  }
  return out;
};
