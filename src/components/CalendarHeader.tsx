import React from 'react';
import { Plus, Calendar as CalendarIcon, ListFilter, Search, FileText, LayoutGrid, ArrowDownToLine, Sparkles, Bell, Flag, Star } from 'lucide-react';
import { MONTH_NAMES_PT } from '../lib/dateUtils';
import { CalendarViewType, FilterOptions } from '../types';

import { CATEGORY_GROUPS } from '../lib/categoryUtils';

interface CalendarHeaderProps {
  currentDate: Date;
  onPrevMonth?: () => void;
  onNextMonth?: () => void;
  onToday?: () => void;
  onYearChange: (year: number) => void;
  onMonthChange: (month: number) => void;
  view: CalendarViewType;
  onViewChange: (v: CalendarViewType) => void;
  onOpenNewAppointment: () => void;
  onOpenWidget?: () => void;
  onOpenDeduplicationModal?: () => void;
  duplicateCount?: number;
  remindersCount?: number;
  onDownloadIndexHtml?: () => void;
  filterOptions: FilterOptions;
  onFilterChange: (filters: FilterOptions) => void;
  totalAppointmentsCount: number;
  onOpenAlarmModal?: () => void;
  onOpenNewAlarm?: () => void;
  onOpenHolidaysModal?: () => void;
  onOpenCommemorativesModal?: () => void;
  commemorativesCount?: number;
}

export const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  currentDate,
  onYearChange,
  onMonthChange,
  view,
  onViewChange,
  onOpenNewAppointment,
  onOpenWidget,
  onOpenDeduplicationModal,
  duplicateCount = 0,
  remindersCount = 0,
  onDownloadIndexHtml,
  filterOptions,
  onFilterChange,
  onOpenAlarmModal,
  onOpenNewAlarm,
  onOpenHolidaysModal,
  onOpenCommemorativesModal,
  commemorativesCount = 0
}) => {
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  // Generate range of years starting from 2025 onwards (2025 to 2055)
  const years = Array.from({ length: 31 }, (_, i) => 2025 + i);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
      
      {/* Primary Row: Month Navigation + Action Bar Side-by-Side */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        
        {/* Month & Year Selectors and Action Button */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Month & Year Selectors */}
          <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700">
            <select
              value={currentMonth}
              onChange={(e) => onMonthChange(Number(e.target.value))}
              className="bg-transparent font-bold text-slate-900 dark:text-white text-base sm:text-lg focus:outline-none cursor-pointer border-b border-transparent hover:border-indigo-500 py-0.5"
            >
              {MONTH_NAMES_PT.map((m, idx) => (
                <option key={m} value={idx} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                  {m}
                </option>
              ))}
            </select>

            <select
              value={currentYear}
              onChange={(e) => onYearChange(Number(e.target.value))}
              className="bg-transparent font-bold text-indigo-600 dark:text-indigo-400 text-base sm:text-lg focus:outline-none cursor-pointer border-b border-transparent hover:border-indigo-500 py-0.5"
            >
              {years.map((y) => (
                <option key={y} value={y} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* Botão Principal + Alarme no Topo (Interface Completa de Cadastros, Antecedência e Disparo Offline) */}
          <button
            type="button"
            onClick={() => {
              if (onOpenNewAlarm) {
                onOpenNewAlarm();
              } else if (onOpenNewAppointment) {
                onOpenNewAppointment();
              }
            }}
            title="Criar Novo Alarme Completo (Horário, Antecedência, Som & Disparo Offline)"
            className="px-3.5 py-2 rounded-xl text-xs font-black shadow-md flex items-center gap-1.5 transition transform hover:-translate-y-0.5 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-amber-500/30 ring-2 ring-amber-300 active:scale-95 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span className="font-extrabold">+ Alarme</span>
          </button>

          {/* Botão Independente Widget no lugar de '+ Novo' */}
          <button
            onClick={() => {
              if (onOpenWidget) {
                onOpenWidget();
              } else {
                onViewChange(view === 'widget' ? 'month' : 'widget');
              }
            }}
            title="Alternar para o Modo Widget Compacto"
            className={`px-4 py-2 rounded-xl text-xs font-semibold shadow-md flex items-center gap-1.5 transition transform hover:-translate-y-0.5 ${
              view === 'widget'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-purple-500/30 ring-2 ring-purple-400/40'
                : 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white shadow-indigo-500/20'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span className="font-bold">Widget</span>
          </button>

          {/* Botão Dourado de Download Direto do index.html */}
          <button
            type="button"
            onClick={() => {
              if (onDownloadIndexHtml) {
                onDownloadIndexHtml();
              }
            }}
            title="Baixar Projeto Completo como index.html (Arquivo Único Offline para AppMint / APK)"
            className="px-3.5 py-2 rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 transition transform hover:-translate-y-0.5 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-amber-500/30 ring-2 ring-amber-300 active:scale-95 cursor-pointer shrink-0"
          >
            <ArrowDownToLine className="w-4 h-4 text-slate-950 stroke-[2.5]" />
            <span className="font-extrabold">Baixar index.html</span>
          </button>

          {/* Botão de Limpeza Diretamente ao Lado de Baixar index.html */}
          {onOpenDeduplicationModal && (
            <button
              type="button"
              onClick={onOpenDeduplicationModal}
              title={
                duplicateCount > 0
                  ? `Detectamos ${duplicateCount} duplicata(s)! Clique para limpar e unificar agora.`
                  : 'Central de Limpeza e Unificação de Duplicatas'
              }
              className={`px-3.5 py-2 rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 transition transform hover:-translate-y-0.5 active:scale-95 cursor-pointer shrink-0 ${
                duplicateCount > 0
                  ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 font-black shadow-amber-500/30 ring-2 ring-amber-300 animate-pulse'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold shadow-emerald-500/25 ring-2 ring-emerald-400/40'
              }`}
            >
              <Sparkles
                className={`w-4 h-4 shrink-0 ${
                  duplicateCount > 0 ? 'text-slate-950 stroke-[2.5]' : 'text-emerald-100'
                }`}
              />
              <span className="font-extrabold">Limpeza</span>
              {duplicateCount > 0 ? (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-rose-600 text-white leading-tight">
                  {duplicateCount}
                </span>
              ) : (
                <span className="text-[10px] font-normal opacity-90 hidden sm:inline">/ Duplicados</span>
              )}
            </button>
          )}

          {/* Botão de Feriados Nacionais, Estaduais e Municipais ao Lado de Limpeza */}
          {onOpenHolidaysModal && (
            <button
              type="button"
              onClick={onOpenHolidaysModal}
              title="Importar Feriados Nacionais, Estaduais e Municipais para a Agenda"
              className="px-3.5 py-2 rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 transition transform hover:-translate-y-0.5 active:scale-95 cursor-pointer shrink-0 bg-blue-600 hover:bg-blue-700 text-white font-extrabold shadow-blue-500/25 ring-2 ring-blue-400/40"
            >
              <Flag className="w-4 h-4 text-blue-100 shrink-0" />
              <span className="font-extrabold">Feriados</span>
            </button>
          )}

          {/* Botão de Datas Comemorativas Offline (Google Tasks 2026) */}
          {onOpenCommemorativesModal && (
            <button
              type="button"
              onClick={onOpenCommemorativesModal}
              title="Catálogo Offline de Datas Comemorativas (Google Tasks 2026)"
              className="px-3.5 py-2 rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 transition transform hover:-translate-y-0.5 active:scale-95 cursor-pointer shrink-0 bg-purple-600 hover:bg-purple-700 text-white font-extrabold shadow-purple-500/25 ring-2 ring-purple-400/40"
            >
              <Star className="w-4 h-4 text-purple-100 shrink-0" />
              <span className="font-extrabold">Comemorativas</span>
              {commemorativesCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-white text-purple-700 leading-tight tabular-nums">
                  {commemorativesCount}
                </span>
              )}
            </button>
          )}
        </div>

        {/* View Switches (Mês / Agenda Clean / Lembretes) */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700 gap-1 overflow-x-auto no-scrollbar">
          <button
            onClick={() => onViewChange('month')}
            title="Visualização Mensal do Calendário Perpétuo"
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              view === 'month'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>Mês</span>
          </button>

          <button
            onClick={() => onViewChange('agenda')}
            title="Lista Limpa e Direta de Compromissos"
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              view === 'agenda'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <ListFilter className="w-3.5 h-3.5" />
            <span>Agenda Clean</span>
          </button>

          <button
            onClick={() => onViewChange('reminders')}
            title="Aba Dedicada de Lembretes e Alertas Rápidos"
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              view === 'reminders'
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-sm font-bold shadow-amber-500/20'
                : 'text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-300'
            }`}
          >
            <Bell className={`w-3.5 h-3.5 ${view === 'reminders' ? 'text-white' : 'text-amber-500'}`} />
            <span>Lembretes</span>
            {remindersCount > 0 && (
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black leading-tight ${
                view === 'reminders' ? 'bg-white text-amber-700' : 'bg-amber-500 text-slate-950'
              }`}>
                {remindersCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
        {/* Search input */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar compromissos ou anotações..."
            value={filterOptions.searchTerm}
            onChange={(e) => onFilterChange({ ...filterOptions, searchTerm: e.target.value })}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          {/* Category Filter */}
          <select
            value={filterOptions.category}
            onChange={(e) => onFilterChange({ ...filterOptions, category: e.target.value })}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-slate-700 dark:text-slate-200 focus:outline-none max-w-[200px] truncate"
          >
            <option value="all">Todas as Categorias</option>
            {CATEGORY_GROUPS.map((group) => (
              <optgroup key={group.title} label={`${group.emoji} ${group.title}`}>
                {group.items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.badgeName} {item.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={filterOptions.status}
            onChange={(e) => onFilterChange({ ...filterOptions, status: e.target.value })}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="all">Todos os Status</option>
            <option value="pending">🟣 Pendente (Roxo)</option>
            <option value="in_progress">🟡 Em Andamento (Amarelo)</option>
            <option value="completed">🟢 Concluído (Verde)</option>
            <option value="cancelled">🔴 Cancelado (Vermelho)</option>
          </select>

          {/* Toggle Only with Notes */}
          <button
            type="button"
            onClick={() => onFilterChange({ ...filterOptions, onlyWithNotes: !filterOptions.onlyWithNotes })}
            className={`px-3 py-1.5 rounded-xl border font-medium flex items-center gap-1.5 transition ${
              filterOptions.onlyWithNotes
                ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800'
                : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Com Anotações</span>
          </button>
        </div>
      </div>

    </div>
  );
};
