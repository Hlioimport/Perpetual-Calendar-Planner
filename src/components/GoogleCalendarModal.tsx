import React, { useState } from 'react';
import { Appointment, UserProfile } from '../types';
import {
  fetchGoogleCalendarEvents,
  pushAppointmentToGoogleCalendar,
  generateGoogleCalendarUrl,
  exportAppointmentsToIcs,
  parseCalendarFile
} from '../lib/googleCalendar';
import { countDuplicatesInAppointments } from '../lib/deduplication';
import { generateBrazilianCommemorativeAppointments } from '../lib/brazilianHolidays';
import { getGoogleAccessToken, loginWithGoogle } from '../lib/auth';
import {
  Calendar as CalendarIcon,
  X,
  ExternalLink,
  Download,
  Upload,
  Check,
  Sparkles,
  Clock,
  RefreshCw,
  ArrowDownCircle,
  ArrowUpCircle,
  LogIn,
  CheckCircle2,
  AlertCircle,
  Flag,
  FileText,
  HelpCircle,
  FolderArchive
} from 'lucide-react';

interface GoogleCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointments: Appointment[];
  currentUser: UserProfile | null;
  onImportAppointments: (newAppts: Partial<Appointment>[]) => void;
  onCleanDuplicates?: () => Promise<void> | void;
}

export const GoogleCalendarModal: React.FC<GoogleCalendarModalProps> = ({
  isOpen,
  onClose,
  appointments,
  currentUser,
  onImportAppointments,
  onCleanDuplicates
}) => {
  const [activeTab, setActiveTab] = useState<'direct' | 'export' | 'import'>('direct');
  const [importedEvents, setImportedEvents] = useState<Partial<Appointment>[]>([]);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [detectedCalendars, setDetectedCalendars] = useState<string[]>([]);

  // Count duplicate items in current agenda using robust normalization
  const duplicateCountInAppointments = React.useMemo(() => {
    return countDuplicatesInAppointments(appointments);
  }, [appointments]);

  if (!isOpen) return null;

  const handleDirectSyncPull = async () => {
    setIsLoading(true);
    setStatusMessage({ text: 'Buscando eventos da sua conta Google Agenda...', type: 'info' });

    try {
      let token = getGoogleAccessToken();
      if (!token) {
        // Trigger popup to get fresh token with scopes
        const res = await loginWithGoogle();
        token = res.accessToken;
      }

      if (!token) {
        throw new Error('Permissão da conta Google necessária para sincronizar.');
      }

      const events = await fetchGoogleCalendarEvents(token);
      if (events.length === 0) {
        setStatusMessage({ text: 'Nenhum evento ou anotação encontrado nas suas agendas Google.', type: 'info' });
      } else {
        const withNotesCount = events.filter((e) => e.notes && e.notes.trim().length > 0).length;
        onImportAppointments(events);
        setStatusMessage({
          text: `🎉 Sucesso! ${events.length} compromisso(s) sincronizados com deduplicação automática (${withNotesCount} contêm anotações detalhadas)!`,
          type: 'success'
        });
      }
    } catch (err: any) {
      console.error('Erro na sincronização direta:', err);
      setStatusMessage({
        text: err.message || 'Não foi possível sincronizar com o Google Agenda.',
        type: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSyncBrazilianHolidays = () => {
    const holidays = generateBrazilianCommemorativeAppointments([2025, 2026, 2027]);
    onImportAppointments(holidays);
    setStatusMessage({
      text: `🎉 Sucesso! ${holidays.length} datas comemorativas e feriados brasileiros (2025 a 2027) foram sincronizados com anotações explicativas completas!`,
      type: 'success'
    });
  };

  const handleDirectSyncPush = async () => {
    if (appointments.length === 0) {
      setStatusMessage({ text: 'Nenhum compromisso cadastrado para enviar.', type: 'info' });
      return;
    }

    const confirmed = window.confirm(
      `Deseja enviar ${appointments.length} compromisso(s) da sua Agenda Perpétua para o seu Google Agenda?`
    );
    if (!confirmed) return;

    setIsLoading(true);
    setStatusMessage({ text: 'Enviando compromissos para o seu Google Agenda...', type: 'info' });

    try {
      let token = getGoogleAccessToken();
      if (!token) {
        const res = await loginWithGoogle();
        token = res.accessToken;
      }

      if (!token) {
        throw new Error('Permissão da conta Google necessária para sincronizar.');
      }

      let sentCount = 0;
      for (const appt of appointments) {
        try {
          await pushAppointmentToGoogleCalendar(token, appt);
          sentCount++;
        } catch (e) {
          console.warn('Erro ao enviar compromisso individual:', e);
        }
      }

      setStatusMessage({
        text: `🎉 Concluído! ${sentCount} compromisso(s) foram adicionados ao seu Google Agenda!`,
        type: 'success'
      });
    } catch (err: any) {
      console.error('Erro ao enviar para Google Agenda:', err);
      setStatusMessage({
        text: err.message || 'Erro ao sincronizar com o Google Agenda.',
        type: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    setIsLoading(true);
    setStatusMessage({ text: 'Processando arquivo de calendário...', type: 'info' });

    try {
      const { events, calendarCount, calendarNames } = await parseCalendarFile(file);
      if (events.length > 0) {
        setImportedEvents(events);
        setDetectedCalendars(calendarNames);
        const withNotes = events.filter((e) => e.notes && e.notes.trim().length > 0).length;
        setStatusMessage({
          text: `Encontrados ${events.length} evento(s) em ${calendarCount} agenda(s) (${calendarNames.slice(0, 3).join(', ')}${calendarNames.length > 3 ? '...' : ''})! ${withNotes} contêm anotações detalhadas.`,
          type: 'info'
        });
      } else {
        setStatusMessage({ text: 'Nenhum evento válido encontrado no arquivo selecionado.', type: 'error' });
      }
    } catch (err: any) {
      console.error('Erro ao ler arquivo de calendário:', err);
      setStatusMessage({
        text: err.message || 'Erro ao processar arquivo. Certifique-se de que é um .ics ou .zip válido.',
        type: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmImport = () => {
    if (importedEvents.length > 0) {
      onImportAppointments(importedEvents);
      setStatusMessage({
        text: `🎉 ${importedEvents.length} compromisso(s) processados com sucesso! Itens existentes tiveram suas anotações mescladas e duplicatas foram evitadas.`,
        type: 'success'
      });
      setImportedEvents([]);
      setTimeout(() => {
        onClose();
      }, 1400);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/70 backdrop-blur-sm transition-opacity overflow-hidden">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] max-h-[92dvh] overflow-hidden my-auto animate-fade-in">
        
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <div className="w-9 h-9 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                Sincronizar com Google Agenda
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Sincronismo direto via sua Conta Google conectada
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition shrink-0"
            aria-label="Fechar"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Sticky Tabs Navigation */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 shrink-0 bg-slate-50/50 dark:bg-slate-900/50">
          <button
            onClick={() => setActiveTab('direct')}
            className={`flex-1 py-2.5 text-xs font-bold transition border-b-2 flex items-center justify-center gap-1.5 ${
              activeTab === 'direct'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sincronização Direta</span>
          </button>
          <button
            onClick={() => setActiveTab('export')}
            className={`flex-1 py-2.5 text-xs font-bold transition border-b-2 ${
              activeTab === 'export'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            Exportar (.ics)
          </button>
          <button
            onClick={() => setActiveTab('import')}
            className={`flex-1 py-2.5 text-xs font-bold transition border-b-2 ${
              activeTab === 'import'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            Importar (.ics)
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">
          {/* Duplicate Warning and Clean Action */}
          {duplicateCountInAppointments > 0 && (
            <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs shadow-2xs">
              <div className="flex items-center gap-2.5 text-amber-900 dark:text-amber-200 min-w-0">
                <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                <div className="min-w-0">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Detectamos {duplicateCountInAppointments} compromisso(s) duplicado(s) na sua agenda.
                  </span>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                    Unifique os itens replicados agora mesmo. Nenhuma anotação será perdida.
                  </p>
                </div>
              </div>
              {onCleanDuplicates && (
                <button
                  type="button"
                  onClick={async () => {
                    await onCleanDuplicates();
                  }}
                  className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white rounded-xl font-bold text-xs shrink-0 transition cursor-pointer flex items-center gap-1.5 ml-auto"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                  <span>Limpar e Mesclar Duplicados</span>
                </button>
              )}
            </div>
          )}

          {/* Feedback Alert */}
          {statusMessage && (
            <div
              className={`p-3.5 rounded-2xl text-xs font-medium flex items-center gap-2.5 ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                  : statusMessage.type === 'error'
                  ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
                  : 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200 border border-indigo-200 dark:border-indigo-800'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : statusMessage.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              ) : (
                <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

        {/* Tab 1: Direct OAuth Cloud Sync */}
        {activeTab === 'direct' && (
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Conta Conectada: {currentUser?.displayName || currentUser?.email || 'Login com Google'}
                </span>
                {currentUser?.email && (
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                    {currentUser.email}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Sincronize seus compromissos diretamente com a nuvem do Google Agenda sem precisar de arquivos.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                onClick={handleDirectSyncPull}
                disabled={isLoading}
                className="p-4 bg-indigo-50/80 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 rounded-2xl flex flex-col items-start gap-2 text-left transition disabled:opacity-50"
              >
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                  <ArrowDownCircle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-indigo-950 dark:text-indigo-100">
                    Puxar da Google Agenda
                  </h4>
                  <p className="text-[11px] text-indigo-700 dark:text-indigo-300 mt-0.5">
                    Importa seus eventos e anotações de todas as suas agendas Google
                  </p>
                </div>
              </button>

              <button
                onClick={handleDirectSyncPush}
                disabled={isLoading || appointments.length === 0}
                className="p-4 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-750 border border-slate-200 dark:border-slate-700 rounded-2xl flex flex-col items-start gap-2 text-left transition disabled:opacity-50"
              >
                <div className="w-8 h-8 rounded-xl bg-slate-800 dark:bg-slate-700 text-white flex items-center justify-center">
                  <ArrowUpCircle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    Enviar para Google Agenda
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Salva {appointments.length} compromisso(s) na sua conta Google
                  </p>
                </div>
              </button>
            </div>

            {/* Brazilian Commemorative Dates & Holidays Sync */}
            <div className="p-4 bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-indigo-500/10 dark:from-amber-950/30 dark:via-emerald-950/30 dark:to-indigo-950/30 rounded-2xl border border-amber-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-base">🇧🇷</span>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    Feriados e Datas Comemorativas do Brasil (Google Calendar)
                  </h4>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                  2025 • 2026 • 2027
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Traz todas as comemorações e feriados nacionais exatamente como aparecem no widget do Android (ex: <em>Independência, Dia da Amazônia, Revolução Farroupilha, Dia da Árvore, Início da Primavera, Dia dos Professores</em>, etc.) com anotações e história de cada data.
              </p>
              <button
                type="button"
                onClick={handleSyncBrazilianHolidays}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition active:scale-98 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Sincronizar Todas as Datas Comemorativas e Feriados</span>
              </button>
            </div>

            {/* Detailed Guide for Notes & Tasks */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">
                <HelpCircle className="w-4 h-4" />
                <span>Como o Google organiza suas Anotações e Compromissos:</span>
              </div>

              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
                    <FileText className="w-3.5 h-3.5 text-amber-500" />
                    <span>1. Anotações dentro dos eventos (Campo Descrição / Notas):</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 pl-5">
                    Ao clicar em <strong>&quot;Puxar da Google Agenda&quot;</strong>, todo o texto de anotação de cada evento é importado para a Agenda HP e recebe a etiqueta dourada <strong>&quot;Anotação&quot;</strong>.
                  </p>
                </div>

                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
                    <CalendarIcon className="w-3.5 h-3.5 text-indigo-500" />
                    <span>2. Múltiplas Agendas da mesma conta Google:</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 pl-5">
                    Se você criou agendas secundárias no Google (como uma agenda com o nome <em>&quot;Anotações&quot;</em>, <em>&quot;Trabalho&quot;</em> ou <em>&quot;Família&quot;</em>), o botão de sincronização agora busca automaticamente em todas elas.
                  </p>
                </div>

                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
                    <Upload className="w-3.5 h-3.5 text-emerald-500" />
                    <span>3. Tarefas do Google (Google Tasks / Keep / Lembretes):</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 pl-5">
                    O Google separa &quot;Tarefas&quot; de &quot;Eventos de Agenda&quot;. Se você anotou como Tarefa no Google, basta acessar <span className="font-mono text-indigo-500">calendar.google.com</span> no computador ou navegador ➔ Configurações ➔ <strong>Importar e exportar</strong> ➔ <strong>Exportar</strong>. O Google gera um arquivo <code className="font-mono text-amber-500">.ics</code> que você importa na aba <strong>&quot;Importar (.ics)&quot;</strong> acima!
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Export View */}
        {activeTab === 'export' && (
          <div className="space-y-4">
            <div className="bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/80 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xs font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                  <Download className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Baixar Arquivo Completo (.ics)</span>
                </h3>
                <p className="text-[11px] text-indigo-700 dark:text-indigo-300 mt-1 max-w-md">
                  Compatível com Google Agenda, Apple Calendar e Microsoft Outlook.
                </p>
              </div>

              <button
                onClick={() => exportAppointmentsToIcs(appointments)}
                disabled={appointments.length === 0}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-500/20 flex items-center gap-2 transition disabled:opacity-50 shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Baixar todos ({appointments.length})</span>
              </button>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                Exportar Compromisso Individual (1 Clique):
              </h4>

              {appointments.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                  Nenhum compromisso cadastrado para exportar.
                </p>
              ) : (
                <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                  {appointments.map((appt) => (
                    <div
                      key={appt.id}
                      className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <h5 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {appt.title}
                        </h5>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                          <span>{appt.date}</span>
                          {appt.time && (
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-indigo-500" />
                              {appt.time}
                            </span>
                          )}
                        </p>
                      </div>

                      <a
                        href={generateGoogleCalendarUrl(appt)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-white dark:bg-slate-700 hover:bg-indigo-50 dark:hover:bg-indigo-950 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition shrink-0"
                      >
                        <span>Abrir</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Import View */}
        {activeTab === 'import' && (
          <div className="space-y-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  handleFileUpload(e.dataTransfer.files[0]);
                }
              }}
              className={`p-6 border-2 border-dashed rounded-2xl text-center space-y-3 transition ${
                isDragging
                  ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/40'
                  : 'border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40'
              }`}
            >
              <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mx-auto">
                <FolderArchive className="w-6 h-6" />
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Arraste seu arquivo .zip ou .ics do Google Agenda
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Suporta arquivos .ics individuais ou o arquivo .zip com todas as suas agendas exportadas
                </p>
              </div>

              <label className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-sm transition">
                <Upload className="w-4 h-4" />
                <span>Selecionar Arquivo (.zip ou .ics)</span>
                <input
                  type="file"
                  accept=".ics,.ical,.zip,application/zip"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileUpload(e.target.files[0]);
                    }
                  }}
                />
              </label>

              {detectedCalendars.length > 0 && (
                <div className="pt-2 text-[11px] text-slate-600 dark:text-slate-400 flex flex-wrap items-center justify-center gap-1.5">
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">Agendas lidas:</span>
                  {detectedCalendars.map((c, i) => (
                    <span key={i} className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 rounded-md font-mono text-[10px]">
                      {c}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Smart Import Details & Help */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
                <HelpCircle className="w-4 h-4 text-indigo-500" />
                <span>Como funciona a importação inteligente:</span>
              </div>
              <ul className="space-y-1 text-[11px] text-slate-500 dark:text-slate-400 list-disc pl-4 leading-relaxed">
                <li>
                  <strong>Sem Duplicação:</strong> Se um compromisso já existir na agenda, ele <em>não</em> será duplicado. Suas anotações serão mescladas e preservadas.
                </li>
                <li>
                  <strong>Suporte a ZIP do Google:</strong> Ao clicar em &quot;Exportar&quot; no Google Agenda web, o Google gera um arquivo <code>.zip</code>. Você pode subir o arquivo <code>.zip</code> diretamente sem descompactar!
                </li>
                <li>
                  <strong>Tarefas do Google (Google Tasks):</strong> O Google não inclui o Google Tasks na exportação tradicional do calendário. Para sincronizar tudo, use a aba <strong>&quot;Sincronização Direta&quot;</strong>.
                </li>
              </ul>
            </div>

            {/* Quick clean duplicates banner inside Tab 3 */}
            {onCleanDuplicates && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/80 rounded-2xl flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5 text-amber-900 dark:text-amber-200 min-w-0">
                  <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <div className="min-w-0">
                    <span className="font-bold text-slate-900 dark:text-white block truncate">
                      {duplicateCountInAppointments > 0
                        ? `Detectamos ${duplicateCountInAppointments} duplicata(s) na agenda.`
                        : 'Ferramenta de Unificação & Limpeza:'}
                    </span>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                      Unifique itens replicados antes ou depois da importação.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await onCleanDuplicates();
                  }}
                  className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-bold rounded-xl text-xs shrink-0 cursor-pointer shadow-sm transition"
                >
                  Limpar e Mesclar Duplicados
                </button>
              </div>
            )}

            {importedEvents.length > 0 && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Eventos a processar ({importedEvents.length}):
                  </h4>
                  <button
                    onClick={handleConfirmImport}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition"
                  >
                    <Check className="w-4 h-4" />
                    <span>Confirmar & Mesclar</span>
                  </button>
                </div>

                <div className="max-h-40 overflow-y-auto space-y-2">
                  {importedEvents.slice(0, 100).map((evt, idx) => (
                    <div key={idx} className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between">
                      <div className="min-w-0 pr-2">
                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                          {evt.title}
                        </span>
                        {evt.notes && (
                          <span className="text-[10px] text-indigo-600 dark:text-indigo-400 truncate block">
                            📝 {evt.notes.slice(0, 60)}...
                          </span>
                        )}
                      </div>
                      <span className="text-slate-500 dark:text-slate-400 shrink-0 font-mono text-[11px]">
                        {evt.date} {evt.time ? `às ${evt.time}` : ''}
                      </span>
                    </div>
                  ))}
                  {importedEvents.length > 100 && (
                    <p className="text-center text-[10px] text-slate-400 py-1">
                      + mais {importedEvents.length - 100} eventos serão processados
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <span className="truncate text-[11px]">Sincronização segura via Google Workspace API.</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition shrink-0 ml-2"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
