import React, { useState, useMemo } from 'react';
import { Appointment } from '../types';
import {
  findDuplicateGroups,
  countDuplicatesInAppointments,
  DuplicateGroup
} from '../lib/deduplication';
import { formatFullDatePT } from '../lib/dateUtils';
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  X,
  Trash2,
  Calendar,
  Clock,
  FileText,
  Layers,
  ArrowRight,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';

interface DeduplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointments: Appointment[];
  onCleanDuplicates: () => Promise<void> | void;
}

export const DeduplicationModal: React.FC<DeduplicationModalProps> = ({
  isOpen,
  onClose,
  appointments,
  onCleanDuplicates
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const duplicateGroups: DuplicateGroup[] = useMemo(() => {
    return findDuplicateGroups(appointments);
  }, [appointments]);

  const duplicateCount: number = useMemo(() => {
    return countDuplicatesInAppointments(appointments);
  }, [appointments]);

  if (!isOpen) return null;

  const handleClean = async () => {
    setIsProcessing(true);
    setSuccessMessage(null);
    try {
      await onCleanDuplicates();
      setSuccessMessage(
        `🎉 Concluído com sucesso! ${duplicateCount} compromisso(s) duplicado(s) foram unificados e todas as anotações foram preservadas.`
      );
      setTimeout(() => {
        setIsProcessing(false);
      }, 500);
    } catch (err) {
      console.error(err);
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/70 backdrop-blur-sm transition-opacity overflow-hidden">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] max-h-[92dvh] overflow-hidden my-auto animate-fade-in">
        
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate">
                Central de Limpeza e Unificação de Duplicatas
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Mescla e remove cópias idênticas ou repetidas preservando 100% das anotações
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition shrink-0 cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
          
          {/* Success Banner if just executed */}
          {successMessage && (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 rounded-2xl flex items-center gap-3 text-xs text-emerald-900 dark:text-emerald-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="font-semibold">{successMessage}</span>
            </div>
          )}

          {/* Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 text-center">
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 rounded-2xl">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Total na Agenda
              </span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {appointments.length}
              </span>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 rounded-2xl">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Grupos Repetidos
              </span>
              <span className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400">
                {duplicateGroups.length}
              </span>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 rounded-2xl">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Duplicatas a Limpar
              </span>
              <span className="text-xl sm:text-2xl font-black text-rose-600 dark:text-rose-400">
                {duplicateCount}
              </span>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 rounded-2xl">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Total Consolidado
              </span>
              <span className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {appointments.length - duplicateCount}
              </span>
            </div>
          </div>

          {/* Conditional View: Duplicates Found vs Clean Agenda */}
          {duplicateCount > 0 ? (
            <div className="space-y-4">
              
              {/* Highlight Action Banner (Identical to requested wording) */}
              <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-500/15 via-amber-500/25 to-amber-500/15 border-2 border-amber-400 dark:border-amber-600 rounded-2xl shadow-sm space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-amber-950 dark:text-amber-100">
                      Detectamos {duplicateCount} compromisso(s) duplicado(s) na sua agenda!
                    </h3>
                    <p className="text-xs text-amber-800 dark:text-amber-200 mt-1 leading-relaxed">
                      Ao unificar, nenhuma anotação é perdida: todos os detalhes, lembretes e horários de cada cópia serão consolidados em um único compromisso definitivo.
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={handleClean}
                    disabled={isProcessing}
                    className="w-full sm:w-auto px-6 py-3 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-extrabold text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-white" />
                        <span>Unificando e Limpando...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-amber-200" />
                        <span>Limpar e Mesclar Duplicados</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Group Previews */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-indigo-500" />
                  <span>Grupos de Compromissos Duplicados Detectados ({duplicateGroups.length}):</span>
                </h4>

                <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1">
                  {duplicateGroups.map((group, idx) => (
                    <div
                      key={group.key || idx}
                      className="p-3.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 rounded-2xl space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap pb-2 border-b border-slate-200/60 dark:border-slate-700/60">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-extrabold text-slate-900 dark:text-white truncate">
                            {group.primaryItem.title}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-700 shrink-0">
                            {group.items.length} cópias
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                          {formatFullDatePT(group.date)}
                        </span>
                      </div>

                      <div className="space-y-1.5 pl-1">
                        {group.items.map((item, itemIdx) => {
                          const isPrimary = item.id === group.primaryItem.id;
                          return (
                            <div
                              key={item.id || itemIdx}
                              className={`p-2 rounded-xl border flex items-center justify-between gap-2 text-[11px] ${
                                isPrimary
                                  ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase ${
                                    isPrimary
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                                  }`}
                                >
                                  {isPrimary ? 'Manter' : 'Remover'}
                                </span>
                                {item.time && (
                                  <span className="font-mono flex items-center gap-1 text-[10px]">
                                    <Clock className="w-3 h-3 text-indigo-500" />
                                    {item.time}
                                  </span>
                                )}
                                {item.notes && (
                                  <span className="truncate max-w-[200px] text-slate-500 dark:text-slate-400">
                                    📝 {item.notes}
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-slate-400 shrink-0">
                                {isPrimary ? 'Recebe todas anotações' : 'Mesclado'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="py-10 text-center space-y-4 bg-emerald-50/40 dark:bg-emerald-950/20 border border-dashed border-emerald-200 dark:border-emerald-800/60 rounded-3xl p-6">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h3 className="text-base font-bold text-emerald-950 dark:text-emerald-200">
                  Nenhum compromisso duplicado detectado!
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Todos os seus <strong>{appointments.length}</strong> compromissos possuem títulos e datas exclusivos. Sua agenda está 100% limpa e organizada.
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleClean}
                  disabled={isProcessing}
                  className="px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-semibold rounded-xl shadow-xs transition inline-flex items-center gap-2 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-indigo-500 ${isProcessing ? 'animate-spin' : ''}`} />
                  <span>Forçar Nova Varredura na Nuvem e Cache</span>
                </button>
              </div>
            </div>
          )}

          {/* Safety Guarantee note */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-800 flex items-center gap-2.5 text-[11px] text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>Garantia de Segurança:</strong> O processo de desduplicação unifica as anotações de todos os itens antes de deletar qualquer documento repetido.
            </span>
          </div>

        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <span className="truncate text-[11px]">
            {duplicateCount > 0
              ? `${duplicateCount} duplicata(s) aguardando unificação`
              : 'Agenda sincronizada e limpa'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition shrink-0 ml-2 cursor-pointer"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
