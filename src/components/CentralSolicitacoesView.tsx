import React from 'react';
import {
  Download,
  FileCode,
  Layers,
  Database,
  Calendar,
  Share2,
  Trash2,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Smartphone,
  Flag,
  Star
} from 'lucide-react';
import { Appointment } from '../types';
import { downloadCompleteProjectHtml } from '../lib/exportUtils';

interface CentralSolicitacoesViewProps {
  appointments: Appointment[];
  onOpenAndroidModal: () => void;
  onOpenCSVModal: () => void;
  onOpenGoogleCalendarModal: () => void;
  onOpenShareModal: () => void;
  onOpenDeduplicationModal: () => void;
  duplicateCount: number;
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onOpenHolidaysModal?: () => void;
  onOpenCommemorativesModal?: () => void;
  commemorativesCount?: number;
}

export const CentralSolicitacoesView: React.FC<CentralSolicitacoesViewProps> = ({
  appointments,
  onOpenAndroidModal,
  onOpenCSVModal,
  onOpenGoogleCalendarModal,
  onOpenShareModal,
  onOpenDeduplicationModal,
  duplicateCount,
  onShowToast,
  onOpenHolidaysModal,
  onOpenCommemorativesModal,
  commemorativesCount = 0
}) => {
  const [downloadingHtml, setDownloadingHtml] = React.useState(false);

  const handleDownloadHtmlDirect = async () => {
    setDownloadingHtml(true);
    await downloadCompleteProjectHtml(
      () => {
        setDownloadingHtml(false);
        onShowToast('Download do index.html concluído com sucesso!', 'success');
      },
      (err) => {
        setDownloadingHtml(false);
        onShowToast('Erro ao baixar arquivo index.html.', 'error');
      }
    );
  };

  const handleDownloadJsonBackup = () => {
    const backupData = {
      appName: 'Agenda HP • Plataforma Institucional',
      version: '3.0.0',
      exportedAt: new Date().toISOString(),
      totalAppointments: appointments.length,
      appointments: appointments,
      backupStatus: 'Seguro e Protegido'
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_agenda_hp_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onShowToast('Backup JSON exportado com sucesso!', 'success');
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6 animate-fade-in pb-16">
      
      {/* Title & Subtitle */}
      <div className="space-y-1">
        <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Operacional & Serviços
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Central de Solicitações
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Gerencie exportações, backups locais, gerador de APK, limpeza de dados e integrações externas.
        </p>
      </div>

      {/* Grid of Service Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        
        {/* Card 1: Exportar index.html e Pacote ZIP para APK */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <FileCode className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300">
                100% Offline
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Exportar index.html e Pacote para APK
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Baixe o arquivo único <strong>index.html</strong> ou o pacote compactado <strong>.zip</strong> com todo o código para compilar seu aplicativo nativo no app "Construtor de APK".
            </p>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-700/80 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadHtmlDirect}
              disabled={downloadingHtml}
              className="flex-1 py-2.5 px-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs disabled:opacity-75"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloadingHtml ? 'Baixando...' : 'Baixar index.html (1.8 MB)'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenAndroidModal}
              className="py-2.5 px-3 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Opções de APK</span>
            </button>
          </div>
        </div>

        {/* Card 2: Backup Seguro e Exportação JSON */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Database className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300">
                {appointments.length} Registros
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Backup Seguro e Cópia de Segurança
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Exporte todos os agendamentos, tarefas e configurações em formato JSON ou CSV/Excel para salvar em um pendrive ou computador.
            </p>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-700/80 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadJsonBackup}
              className="flex-1 py-2.5 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar Backup JSON</span>
            </button>
            <button
              type="button"
              onClick={onOpenCSVModal}
              className="py-2.5 px-3 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <span>Excel / CSV</span>
            </button>
          </div>
        </div>

        {/* Card 3: Deduplicação e Otimização */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <Trash2 className="w-5 h-5" />
              </div>
              {duplicateCount > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                  {duplicateCount} Duplicado(s)
                </span>
              )}
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Limpeza Inteligente de Duplicados
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Analisa todo o banco de dados da agenda em busca de agendamentos idênticos criados em sincronizações repetidas e unifica com 1 clique.
            </p>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-700/80">
            <button
              type="button"
              onClick={onOpenDeduplicationModal}
              className="w-full py-2.5 px-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Gerenciar e Limpar Duplicados</span>
            </button>
          </div>
        </div>

        {/* Card 4: Sincronização Google Calendar */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Calendar className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                Integração
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Sincronizar com Google Agenda
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Envie seus agendamentos diretamente para a sua conta oficial do Google Agenda para receber notificações no Android, Wear OS e Gmail.
            </p>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-700/80 flex gap-2">
            <button
              type="button"
              onClick={onOpenGoogleCalendarModal}
              className="flex-1 py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Conectar Google Agenda</span>
            </button>
            <button
              type="button"
              onClick={onOpenShareModal}
              className="py-2.5 px-3 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 text-emerald-800 dark:text-emerald-300 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer border border-emerald-200 dark:border-emerald-800"
            >
              <Share2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Convidar</span>
            </button>
          </div>
        </div>

        {/* Card 5: Feriados Nacionais, Estaduais e Municipais */}
        {onOpenHolidaysModal && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4 flex flex-col justify-between md:col-span-2 bg-gradient-to-r from-blue-50/50 via-white to-indigo-50/30 dark:from-slate-800 dark:via-slate-800 dark:to-blue-950/20">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 flex items-center justify-center shadow-xs">
                  <Flag className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  Brasil & Estados
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Feriados Nacionais, Estaduais e Municipais
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                Importe diretamente para o seu calendário os feriados oficiais do Brasil, feriados do seu estado (todos os 27 estados da federação) e datas municipais, sem depender da conta Google, com alarmes opcionais programados para as 08:00.
              </p>
            </div>

            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
                Inclui feriados oficiais e catálogo offline com 316 datas comemorativas (928 comemorações).
              </span>
              <div className="flex flex-wrap items-center gap-2 ml-auto">
                {onOpenCommemorativesModal && (
                  <button
                    type="button"
                    onClick={onOpenCommemorativesModal}
                    className="py-2.5 px-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-md shrink-0 active:scale-95"
                  >
                    <Star className="w-4 h-4 text-purple-100" />
                    <span>Datas Comemorativas ({commemorativesCount})</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenHolidaysModal}
                  className="py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-md shrink-0 active:scale-95"
                >
                  <Flag className="w-4 h-4 text-blue-100" />
                  <span>Importar Feriados para a Agenda</span>
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
