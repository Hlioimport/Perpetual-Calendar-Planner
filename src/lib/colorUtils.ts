import { AppointmentStatus, CategoryType, Appointment } from '../types';
import { normalizeDateStr } from './dateUtils';
import { getCategoryBadgeStyle as getModernCategoryBadgeStyle, getFullCategoryDisplay } from './categoryUtils';

/**
 * Returns true if an appointment's scheduled date/time is strictly in the future
 * relative to referenceDate (comparing local calendar date and optional HH:mm time).
 */
export const isAppointmentScheduledInFuture = (
  appt: { date: string; time?: string },
  referenceDate: Date = new Date()
): boolean => {
  try {
    const normDate = normalizeDateStr(appt.date);
    const [y, m, d] = normDate.split('-').map(Number);
    if (!y || !m || !d) return false;

    const todayY = referenceDate.getFullYear();
    const todayM = referenceDate.getMonth() + 1;
    const todayD = referenceDate.getDate();

    if (y > todayY) return true;
    if (y < todayY) return false;
    if (m > todayM) return true;
    if (m < todayM) return false;
    if (d > todayD) return true;
    if (d < todayD) return false;

    // Same calendar date: check time if provided
    if (appt.time && appt.time.trim()) {
      const [hours, minutes] = appt.time.split(':').map((v) => Number(v) || 0);
      const scheduledStart = new Date(y, m - 1, d, hours, minutes, 0, 0).getTime();
      return scheduledStart > referenceDate.getTime();
    }

    return false;
  } catch {
    return false;
  }
};

/**
 * Automatically determines the effective status of an appointment based on its scheduled date and time,
 * while strictly preserving manual user states (Concluído = Verde, Cancelado = Vermelho).
 * - Pendente (Roxo): automatizado para antes do horário marcado (e sempre para datas futuras).
 * - Em Andamento (Amarelo): automatizado ao chegar no horário marcado (permanece amarelo até ser concluído/cancelado manualmente).
 * - Concluído (Verde): acionado manualmente.
 * - Cancelado (Vermelho): acionado manualmente.
 */
export const getEffectiveStatus = (
  appt: {
    date: string;
    time?: string;
    durationMinutes?: number;
    status: AppointmentStatus;
  },
  referenceDate: Date = new Date()
): AppointmentStatus => {
  // If explicitly marked completed, cancelled, or in_progress, respect user's state
  if (appt.status === 'completed') return 'completed';
  if (appt.status === 'cancelled') return 'cancelled';
  if (appt.status === 'in_progress') return 'in_progress';

  try {
    const normDate = normalizeDateStr(appt.date);
    const [y, m, d] = normDate.split('-').map(Number);
    if (!y || !m || !d) return 'pending';

    // Any future calendar date MUST always be 'pending' (never 'in_progress')
    if (isAppointmentScheduledInFuture({ date: normDate, time: appt.time }, referenceDate)) {
      return 'pending';
    }

    const nowMs = referenceDate.getTime();

    if (appt.time && appt.time.trim()) {
      const [hours, minutes] = appt.time.split(':').map((v) => Number(v) || 0);
      const scheduledStart = new Date(y, m - 1, d, hours, minutes, 0, 0);
      const startMs = scheduledStart.getTime();

      // If scheduled time has arrived or passed -> Em Andamento (Amarelo)
      if (nowMs >= startMs) {
        return 'in_progress';
      }
      // If before scheduled start -> Pendente (Roxo)
      return 'pending';
    } else {
      // All-day appointment: check start of day
      const scheduledDayStart = new Date(y, m - 1, d, 0, 0, 0, 0).getTime();
      if (nowMs >= scheduledDayStart) {
        return 'in_progress';
      }
      return 'pending';
    }
  } catch {
    return 'pending';
  }
};

/**
 * Returns color classes strictly aligned with requirements:
 * - Cancelado = Vermelho
 * - Concluído = Verde
 * - Em andamento = Amarelo
 * - Pendente = Roxo
 */
export const getRowColorClasses = (status: AppointmentStatus, hasNotes?: boolean) => {
  switch (status) {
    case 'cancelled':
      return {
        bg: 'bg-rose-50/90 dark:bg-rose-950/40 hover:bg-rose-100/80 dark:hover:bg-rose-900/50',
        border: 'border-l-4 border-l-rose-500 border-rose-200/80 dark:border-rose-900/60',
        text: 'text-rose-950 dark:text-rose-200 line-through opacity-85',
        badge: 'bg-rose-100 text-rose-800 dark:bg-rose-900/70 dark:text-rose-200 border border-rose-300 dark:border-rose-800',
        chipBg: 'bg-rose-100/90 text-rose-900 dark:bg-rose-950/80 dark:text-rose-200 border-rose-300 dark:border-rose-800',
        dot: 'bg-rose-500',
        ring: 'ring-rose-400',
        label: 'Cancelado',
        colorName: 'Vermelho'
      };

    case 'completed':
      return {
        bg: 'bg-emerald-50/90 dark:bg-emerald-950/40 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50',
        border: 'border-l-4 border-l-emerald-500 border-emerald-200/80 dark:border-emerald-900/60',
        text: 'text-emerald-950 dark:text-emerald-200',
        badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/70 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800',
        chipBg: 'bg-emerald-100/90 text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800',
        dot: 'bg-emerald-500',
        ring: 'ring-emerald-400',
        label: 'Concluído',
        colorName: 'Verde'
      };

    case 'in_progress':
      return {
        bg: 'bg-amber-50/90 dark:bg-amber-950/40 hover:bg-amber-100/80 dark:hover:bg-amber-900/50',
        border: 'border-l-4 border-l-amber-500 border-amber-200/80 dark:border-amber-900/60',
        text: 'text-amber-950 dark:text-amber-100 font-medium',
        badge: 'bg-amber-100 text-amber-900 dark:bg-amber-900/70 dark:text-amber-200 border border-amber-300 dark:border-amber-800',
        chipBg: 'bg-amber-100/90 text-amber-950 dark:bg-amber-950/80 dark:text-amber-200 border-amber-300 dark:border-amber-800',
        dot: 'bg-amber-500',
        ring: 'ring-amber-400',
        label: 'Em Andamento',
        colorName: 'Amarelo'
      };

    case 'pending':
    default:
      return {
        bg: 'bg-purple-50/90 dark:bg-purple-950/40 hover:bg-purple-100/80 dark:hover:bg-purple-900/50',
        border: 'border-l-4 border-l-purple-500 border-purple-200/80 dark:border-purple-900/60',
        text: 'text-purple-950 dark:text-purple-100',
        badge: 'bg-purple-100 text-purple-800 dark:bg-purple-900/70 dark:text-purple-200 border border-purple-300 dark:border-purple-800',
        chipBg: 'bg-purple-100/90 text-purple-950 dark:bg-purple-950/80 dark:text-purple-200 border-purple-300 dark:border-purple-800',
        dot: 'bg-purple-500',
        ring: 'ring-purple-400',
        label: 'Pendente',
        colorName: 'Roxo'
      };
  }
};

/**
 * Returns summary of statuses present on a specific date for synchronized date indicators
 */
export const getDayStatusSummary = (appts: Appointment[], referenceDate: Date = new Date()) => {
  if (!appts || appts.length === 0) {
    return {
      statuses: [] as AppointmentStatus[],
      primaryStatus: null as AppointmentStatus | null,
      hasNotes: false,
      count: 0
    };
  }

  const effectiveStatuses = appts.map((a) => getEffectiveStatus(a, referenceDate));
  const uniqueStatuses = Array.from(new Set(effectiveStatuses));
  const hasNotes = appts.some((a) => a.notes && a.notes.trim().length > 0);

  // Priority order for day badge styling if multiple: in_progress (Yellow) > pending (Purple) > completed (Green) > cancelled (Red)
  let primaryStatus: AppointmentStatus = 'pending';
  if (uniqueStatuses.includes('in_progress')) {
    primaryStatus = 'in_progress';
  } else if (uniqueStatuses.includes('pending')) {
    primaryStatus = 'pending';
  } else if (uniqueStatuses.includes('completed')) {
    primaryStatus = 'completed';
  } else if (uniqueStatuses.includes('cancelled')) {
    primaryStatus = 'cancelled';
  }

  return {
    statuses: uniqueStatuses,
    primaryStatus,
    hasNotes,
    count: appts.length
  };
};

export const getCategoryBadgeStyle = (category: CategoryType) => {
  return getModernCategoryBadgeStyle(category);
};

export const getCategoryLabel = (category: CategoryType) => {
  const display = getFullCategoryDisplay(category);
  return `${display.emoji} ${display.subtitle}`;
};

export const STATUS_LEGEND = [
  { status: 'cancelled' as AppointmentStatus, label: 'Cancelado', color: 'Vermelho', dotClass: 'bg-rose-500', badgeClass: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800' },
  { status: 'completed' as AppointmentStatus, label: 'Concluído', color: 'Verde', dotClass: 'bg-emerald-500', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800' },
  { status: 'in_progress' as AppointmentStatus, label: 'Em Andamento', color: 'Amarelo', dotClass: 'bg-amber-500', badgeClass: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800' },
  { status: 'pending' as AppointmentStatus, label: 'Pendente', color: 'Roxo', dotClass: 'bg-purple-500', badgeClass: 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-800' }
];
