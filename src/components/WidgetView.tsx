import React, { useState } from 'react';
import { Appointment, AppointmentStatus } from '../types';
import {
  formatDateToISO,
  formatShortDatePT,
  WEEKDAYS_FULL_PT,
  WEEKDAYS_SHORT_PT,
  MONTH_NAMES_PT,
  getCalendarMatrix
} from '../lib/dateUtils';
import { getEffectiveStatus } from '../lib/colorUtils';
import {
  Calendar,
  Clock,
  CheckCircle2,
  Circle,
  PlayCircle,
  XCircle,
  Plus,
  Maximize2,
  Bell,
  ChevronLeft,
  ChevronRight,
  ListTodo,
  CalendarDays
} from 'lucide-react';

interface WidgetViewProps {
  appointments: Appointment[];
  currentTime: Date;
  onOpenFullApp: () => void;
  onOpenNewModal: (dateStr?: string) => void;
  onEditAppointment: (appt: Appointment) => void;
  onToggleStatus: (id: string, newStatus: AppointmentStatus) => void;
}

export const WidgetView: React.FC<WidgetViewProps> = ({
  appointments,
  currentTime,
  onOpenFullApp,
  onOpenNewModal,
  onEditAppointment,
  onToggleStatus,
}) => {
  const todayIso = formatDateToISO(currentTime);

  // Month navigation in widget
  const [widgetDate, setWidgetDate] = useState<Date>(new Date(currentTime));
  const [selectedDayIso, setSelectedDayIso] = useState<string>(todayIso);

  const year = widgetDate.getFullYear();
  const month = widgetDate.getMonth();

  const calendarMatrix = getCalendarMatrix(year, month);

  const handlePrevMonth = () => {
    setWidgetDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setWidgetDate(new Date(year, month + 1, 1));
  };

  const handleGoToday = () => {
    setWidgetDate(new Date(currentTime));
    setSelectedDayIso(todayIso);
  };

  // Time formatted
  const timeFormatted = currentTime.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  const selectedDateAppointments = appointments
    .filter((a) => a.date === selectedDayIso)
    .sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'));

  const pendingCount = selectedDateAppointments.filter(
    (a) => a.status === 'pending' || a.status === 'in_progress'
  ).length;
  const completedCount = selectedDateAppointments.filter(
    (a) => a.status === 'completed'
  ).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-start p-2 sm:p-5 font-sans">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-3 sm:p-5 shadow-2xl space-y-3.5">
        
        {/* Top Widget Bar */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-500/20">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold tracking-tight text-white">Agenda HP</span>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Widget Mensal
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onOpenNewModal(selectedDayIso)}
              title="Novo compromisso nesta data"
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1 transition active:scale-95 shadow-md shadow-indigo-600/30"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Novo</span>
            </button>
            <button
              onClick={onOpenFullApp}
              title="Voltar para a Agenda Completa"
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition active:scale-95 flex items-center gap-1 text-xs font-semibold border border-slate-700"
            >
              <Maximize2 className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">Completa</span>
            </button>
          </div>
        </div>

        {/* Live Clock Strip */}
        <div className="bg-slate-950 border border-slate-800/90 rounded-2xl px-3 py-2 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-400 animate-pulse" />
            <span className="font-mono font-bold text-white tracking-wide text-sm">
              {timeFormatted}
            </span>
          </div>
          <button
            onClick={handleGoToday}
            className="text-[11px] px-2 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20 border border-indigo-500/30 font-semibold"
          >
            Ir para Hoje
          </button>
        </div>

        {/* Monthly Grid Header (Month name & arrows) */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-2.5 space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold text-white capitalize flex items-center gap-1.5">
              <span>{MONTH_NAMES_PT[month]} {year}</span>
            </h3>
            <div className="flex items-center gap-1">
              <button
                onClick={handlePrevMonth}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition"
                title="Mês anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNextMonth}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition"
                title="Próximo mês"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Days of week header */}
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 uppercase">
            {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
              <div key={i} className={i === 0 || i === 6 ? 'text-rose-400' : 'text-slate-400'}>
                {d}
              </div>
            ))}
          </div>

          {/* Days cells matrix */}
          <div className="grid grid-cols-7 gap-1">
            {calendarMatrix.map((cell, idx) => {
              const isSelected = cell.dateString === selectedDayIso;
              const cellAppts = appointments.filter((a) => a.date === cell.dateString);
              const hasAppts = cellAppts.length > 0;
              const firstAppt = cellAppts[0];

              return (
                <button
                  key={idx}
                  onClick={() => setSelectedDayIso(cell.dateString)}
                  className={`relative flex flex-col items-center justify-between p-1 h-12 rounded-xl transition border text-left ${
                    isSelected
                      ? 'bg-indigo-600/30 border-indigo-500 ring-2 ring-indigo-400 text-white font-bold'
                      : cell.isToday
                      ? 'bg-emerald-950/40 border-emerald-500/80 text-emerald-300 font-bold'
                      : cell.isCurrentMonth
                      ? 'bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-200'
                      : 'bg-slate-950/40 border-transparent text-slate-600 hover:bg-slate-900'
                  }`}
                >
                  <div className="w-full flex items-center justify-between">
                    <span className={`text-[11px] leading-none ${
                      cell.isToday
                        ? 'bg-emerald-500 text-slate-950 px-1 py-0.5 rounded-full font-black text-[9px]'
                        : cell.isWeekend
                        ? 'text-rose-400 font-semibold'
                        : ''
                    }`}>
                      {cell.dayNumber}
                    </span>
                    {cellAppts.length > 1 && (
                      <span className="text-[8px] bg-slate-800 text-indigo-300 font-bold px-1 rounded">
                        +{cellAppts.length}
                      </span>
                    )}
                  </div>

                  {/* Visual pill for event */}
                  {hasAppts ? (
                    <div
                      className={`w-full text-[8px] px-1 py-0.5 rounded truncate font-medium ${
                        firstAppt.status === 'completed'
                          ? 'bg-emerald-900/60 text-emerald-300'
                          : 'bg-indigo-600 text-white'
                      }`}
                      title={firstAppt.title}
                    >
                      {firstAppt.time ? `${firstAppt.time} ` : ''}{firstAppt.title}
                    </div>
                  ) : (
                    <div className="h-2" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Agenda Header */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-1.5">
            <CalendarDays className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-bold text-white">
              {formatShortDatePT(selectedDayIso)}
              {selectedDayIso === todayIso && (
                <span className="ml-1.5 text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20">
                  Hoje
                </span>
              )}
            </span>
          </div>

          <div className="flex items-center gap-2 text-[10px]">
            <span className="text-amber-300 font-semibold">{pendingCount} pendente(s)</span>
            <span className="text-emerald-300 font-semibold">• {completedCount} feito(s)</span>
          </div>
        </div>

        {/* Appointments List for selected day */}
        <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
          {selectedDateAppointments.length === 0 ? (
            <div className="text-center py-5 bg-slate-950/60 rounded-2xl border border-dashed border-slate-800 space-y-1.5">
              <p className="text-xs text-slate-400">Nenhum compromisso marcado para este dia.</p>
              <button
                onClick={() => onOpenNewModal(selectedDayIso)}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold underline underline-offset-4"
              >
                + Adicionar neste dia
              </button>
            </div>
          ) : (
            selectedDateAppointments.map((appt) => {
              const effective = getEffectiveStatus(appt, currentTime);
              const isCompleted = appt.status === 'completed';
              const isInProgress = effective === 'in_progress';
              const isCancelled = appt.status === 'cancelled';

              return (
                <div
                  key={appt.id}
                  className={`p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2.5 ${
                    isCompleted
                      ? 'bg-emerald-950/20 border-emerald-800/40 text-slate-400'
                      : isInProgress
                      ? 'bg-amber-950/20 border-amber-800/50 text-slate-100'
                      : isCancelled
                      ? 'bg-rose-950/20 border-rose-800/40 opacity-70 text-slate-400'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-200'
                  }`}
                >
                  {/* Status Toggle Quick Button */}
                  <button
                    onClick={() => onToggleStatus(appt.id, isCompleted ? 'pending' : 'completed')}
                    title={isCompleted ? 'Marcar como Pendente' : 'Marcar como Concluído'}
                    className="p-0.5 rounded hover:bg-slate-800 transition shrink-0"
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : isInProgress ? (
                      <PlayCircle className="w-4 h-4 text-amber-400 animate-pulse" />
                    ) : isCancelled ? (
                      <XCircle className="w-4 h-4 text-rose-400" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-500 hover:text-indigo-400" />
                    )}
                  </button>

                  {/* Title and Time */}
                  <div
                    onClick={() => onEditAppointment(appt)}
                    className="flex-1 min-w-0 cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <p className={`text-xs font-semibold truncate ${
                        isCompleted ? 'line-through text-slate-500' : 'text-slate-100'
                      }`}>
                        {appt.title}
                      </p>
                      {appt.alarmEnabled && (
                        <Bell className="w-3 h-3 text-amber-400 shrink-0" />
                      )}
                    </div>
                    {appt.time && (
                      <span className="font-mono text-[10px] text-indigo-300 font-semibold">
                        {appt.time}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => onEditAppointment(appt)}
                    className="p-1 text-slate-500 hover:text-slate-300 transition"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="pt-1.5 border-t border-slate-800 text-center">
          <button
            onClick={onOpenFullApp}
            className="w-full py-2 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Abrir Agenda Completa com Todos os Recursos</span>
          </button>
        </div>

      </div>
    </div>
  );
};

