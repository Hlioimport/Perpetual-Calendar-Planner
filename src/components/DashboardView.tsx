import React from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  Users,
  Plus,
  ArrowRight,
  Megaphone,
  Download,
  Share2,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { Appointment, AppointmentStatus } from '../types';
import { formatDateToISO } from '../lib/dateUtils';

interface DashboardViewProps {
  appointments: Appointment[];
  currentTime: Date;
  onNavigateToCalendar: () => void;
  onNavigateToMural: () => void;
  onNavigateToSolicitacoes: () => void;
  onNavigateToClientes: () => void;
  onNavigateToTarefas: () => void;
  onOpenNewAppointment: () => void;
  onEditAppointment: (appt: Appointment) => void;
  onToggleStatus: (id: string, newStatus: AppointmentStatus) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  appointments,
  currentTime,
  onNavigateToCalendar,
  onNavigateToMural,
  onNavigateToSolicitacoes,
  onNavigateToClientes,
  onNavigateToTarefas,
  onOpenNewAppointment,
  onEditAppointment,
  onToggleStatus
}) => {
  const todayIso = formatDateToISO(currentTime);

  const todayAppointments = appointments.filter((a) => a.date === todayIso);
  const pendingAppointments = appointments.filter((a) => a.status === 'pending');
  const completedAppointments = appointments.filter((a) => a.status === 'completed');

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6 animate-fade-in pb-16">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-slate-900 rounded-3xl p-5 sm:p-7 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-full bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-[11px] font-bold tracking-wider uppercase border border-white/20">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>ERP Corporativo • Plataforma Institucional</span>
          </div>
          <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight">
            Olá, Helio Pedro! Bem-vindo ao Painel Integrado
          </h2>
          <p className="text-xs sm:text-sm text-blue-100 max-w-2xl leading-relaxed">
            Acompanhe compromissos do dia, sincronização na nuvem protegida, gestão de tarefas e comunicados oficiais da empresa.
          </p>
          <div className="pt-2 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onOpenNewAppointment}
              className="px-4 py-2 bg-white text-blue-700 hover:bg-blue-50 font-bold rounded-xl text-xs flex items-center gap-2 shadow-sm transition transform active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-blue-700" />
              <span>Novo Agendamento</span>
            </button>
            <button
              type="button"
              onClick={onNavigateToCalendar}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl text-xs flex items-center gap-2 transition border border-white/20 cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-white" />
              <span>Abrir Calendário Perpétuo</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Metric Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Metric 1: Total */}
        <div
          onClick={onNavigateToCalendar}
          className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs hover:shadow-md transition cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Total Agendado
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {appointments.length}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Compromissos salvos
          </p>
        </div>

        {/* Metric 2: Hoje */}
        <div
          onClick={onNavigateToCalendar}
          className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs hover:shadow-md transition cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Hoje
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {todayAppointments.length}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Para a data de hoje
          </p>
        </div>

        {/* Metric 3: Pendentes */}
        <div
          onClick={onNavigateToTarefas}
          className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs hover:shadow-md transition cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Pendentes
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {pendingAppointments.length}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Aguardando conclusão
          </p>
        </div>

        {/* Metric 4: Concluídos */}
        <div
          onClick={onNavigateToCalendar}
          className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs hover:shadow-md transition cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Concluídos
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {completedAppointments.length}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Finalizados com sucesso
          </p>
        </div>

      </div>

      {/* Main Grid: Today's Agenda + Quick Navigation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Today's Schedule Card (Left 2 cols) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Compromissos de Hoje</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {currentTime.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
            <button
              type="button"
              onClick={onNavigateToCalendar}
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              <span>Ver no Calendário</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {todayAppointments.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                Nenhum compromisso agendado para hoje.
              </p>
              <p className="text-xs text-slate-400">
                Aproveite o dia livre ou crie um novo agendamento com alarme.
              </p>
              <button
                type="button"
                onClick={onOpenNewAppointment}
                className="mt-2 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition cursor-pointer"
              >
                + Adicionar Compromisso
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {todayAppointments.map((appt) => (
                <div
                  key={appt.id}
                  className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200/80 dark:border-slate-700 flex items-center justify-between gap-3 transition hover:border-blue-400"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleStatus(appt.id, appt.status === 'completed' ? 'pending' : 'completed')}
                      className={`w-6 h-6 rounded-lg flex items-center justify-center transition shrink-0 ${
                        appt.status === 'completed'
                          ? 'bg-emerald-500 text-white'
                          : 'bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-transparent hover:text-slate-400'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <div className="min-w-0">
                      <h4
                        onClick={() => onEditAppointment(appt)}
                        className={`text-xs font-bold text-slate-900 dark:text-white truncate cursor-pointer hover:text-blue-600 ${
                          appt.status === 'completed' ? 'line-through text-slate-400 dark:text-slate-500' : ''
                        }`}
                      >
                        {appt.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{appt.time || 'Sem horário'}</span>
                        {appt.category && (
                          <span className="text-[10px] bg-slate-200 dark:bg-slate-700 px-1.5 py-0.2 rounded font-medium">
                            {appt.category}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onEditAppointment(appt)}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline shrink-0"
                  >
                    Editar
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Hub Navigation (Right 1 col) */}
        <div className="space-y-4">
          
          {/* Mural Shortcut Card */}
          <div
            onClick={onNavigateToMural}
            className="p-4 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent dark:from-amber-950/40 dark:via-slate-800 dark:to-slate-800 rounded-2xl border border-amber-300 dark:border-amber-800/60 shadow-2xs hover:shadow-md transition cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                <Megaphone className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Mural de Avisos</span>
              </div>
              <span className="text-[10px] bg-amber-500 text-white font-bold px-2 py-0.5 rounded-full">
                Novo
              </span>
            </div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
              Agenda HP atualizada: Feriados Perpétuos, Cores de Fundo e Link Oficial
            </h4>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2">
              Confira as novidades do calendário perpétuo, datas comemorativas offline e orientações de APK.
            </p>
            <div className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1 pt-1">
              <span>Ler Comunicados</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Central de Solicitações Shortcut */}
          <div
            onClick={onNavigateToSolicitacoes}
            className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs hover:shadow-md transition cursor-pointer space-y-2"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
              <Download className="w-4 h-4" />
              <span>Central de Solicitações</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              Exportação do index.html autônomo, pacote ZIP offline, deduplicação e sincronização.
            </p>
            <div className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 pt-1">
              <span>Acessar Ferramentas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Clientes Shortcut */}
          <div
            onClick={onNavigateToClientes}
            className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs hover:shadow-md transition cursor-pointer space-y-2"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              <Users className="w-4 h-4" />
              <span>Gestão de Clientes</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              Cadastro e relacionamento de Cliente, Contato e Família em um só lugar.
            </p>
            <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 pt-1">
              <span>Gerenciar Clientes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
