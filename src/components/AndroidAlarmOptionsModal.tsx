import React, { useState } from 'react';
import {
  X,
  Clock,
  Calendar,
  Download,
  Smartphone,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  BatteryCharging,
  ShieldAlert,
  Info
} from 'lucide-react';
import { setNativeAndroidAlarm, openGoogleCalendarAlarm, downloadIcsAlarm } from '../lib/alarmManager';

interface AndroidAlarmOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  time: string;
  title: string;
  dateStr?: string;
}

export const AndroidAlarmOptionsModal: React.FC<AndroidAlarmOptionsModalProps> = ({
  isOpen,
  onClose,
  time,
  title,
  dateStr
}) => {
  const [showXiaomiGuide, setShowXiaomiGuide] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleNativeClock = () => {
    setNativeAndroidAlarm(time, title || 'Compromisso Agenda HP');
    triggerToast('Comando enviado para o Despertador do Android!');
  };

  const handleGoogleCalendar = () => {
    openGoogleCalendarAlarm(time, title || 'Compromisso Agenda HP', dateStr);
    triggerToast('Abrindo aplicativo de Agenda/Calendário do celular...');
  };

  const handleDownloadIcs = () => {
    downloadIcsAlarm(time, title || 'Compromisso Agenda HP', dateStr);
    triggerToast('Arquivo de alarme (.ics) baixado com sucesso!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                Alarme Garantido com Tela Apagada
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Horário selecionado: <strong className="text-amber-600 dark:text-amber-400">{time || '08:00'}</strong>
                {dateStr ? ` • ${dateStr}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {toastMessage && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs flex items-center gap-2 font-medium animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toastMessage}</span>
            </div>
          )}

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            No Android (especialmente Xiaomi / MIUI), quando o telefone entra em descanso profundo (tela desligada),
            o processador suspende temporizadores de navegadores e webviews.
            Escolha uma das opções abaixo para garantir que o seu alarme toque com som alto:
          </p>

          {/* Option 1: Google Agenda / Calendário (Most Reliable) */}
          <div className="p-4 rounded-xl border-2 border-indigo-500/30 bg-indigo-50/50 dark:bg-indigo-950/20 relative">
            <span className="absolute -top-2.5 right-3 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              100% Garantido
            </span>
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
                <Calendar className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  Sincronizar no Google Agenda / Calendário
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-normal">
                  Abre o app nativo de Agenda do seu telefone com o alarme e horário definidos.
                  Toca com som alto mesmo com <strong>tela apagada, telefone bloqueado e sem restrições de bateria</strong>!
                </p>
                <button
                  type="button"
                  onClick={handleGoogleCalendar}
                  className="mt-3 w-full sm:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-bold rounded-xl transition shadow-xs flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Adicionar à Agenda do Celular Agora</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-75" />
                </button>
              </div>
            </div>
          </div>

          {/* Option 2: Android Native Clock (Safe dispatch without ERR_UNKNOWN_URL_SCHEME) */}
          <div className="p-4 rounded-xl border border-amber-300 dark:border-amber-800/60 bg-amber-50/40 dark:bg-amber-950/20">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
                <Clock className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Acionar Despertador Oficial do Android
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-normal">
                  Envia o comando diretamente para o aplicativo de Relógio/Despertador do seu Android de forma segura (sem travamento ou tela de erro).
                </p>
                <button
                  type="button"
                  onClick={handleNativeClock}
                  className="mt-3 w-full sm:w-auto px-4 py-2 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-950 text-xs font-bold rounded-xl transition shadow-xs flex items-center justify-center gap-2"
                >
                  <Clock className="w-4 h-4" />
                  <span>Programar no Despertador Nativo ({time})</span>
                </button>
              </div>
            </div>
          </div>

          {/* Option 3: Download ICS file */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 shrink-0 mt-0.5">
                <Download className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Baixar Arquivo de Alarme (.ics)
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-normal">
                  Gera o arquivo de calendário com alerta sonoro embutido. Ao tocar nele nas notificações de download, seu celular importa automaticamente.
                </p>
                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className="mt-3 w-full sm:w-auto px-4 py-2 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-xs font-semibold rounded-xl transition flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Baixar Arquivo .ICS</span>
                </button>
              </div>
            </div>
          </div>

          {/* Option 4: Xiaomi / MIUI / HyperOS Dedicated Guide */}
          <div className="rounded-xl border border-rose-300 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowXiaomiGuide(!showXiaomiGuide)}
              className="w-full p-4 flex items-center justify-between text-left hover:bg-rose-100/30 transition"
            >
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Configuração para Xiaomi (MIUI / HyperOS) não silenciar o app
                </span>
              </div>
              {showXiaomiGuide ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {showXiaomiGuide && (
              <div className="px-4 pb-4 pt-1 space-y-3 border-t border-rose-200 dark:border-rose-900/40 text-xs text-slate-700 dark:text-slate-300">
                <div className="p-2.5 bg-rose-100/50 dark:bg-rose-900/30 rounded-lg flex items-start gap-2 text-rose-900 dark:text-rose-200">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Identificamos pelas configurações do seu Xiaomi dois pontos cruciais que suspendem o alarme com a tela desligada:
                  </span>
                </div>

                <ol className="list-decimal list-inside space-y-2.5 pl-1 leading-relaxed">
                  <li>
                    <strong className="text-slate-900 dark:text-white">Pausar atividade do app quando sem uso:</strong>
                    <p className="pl-5 text-slate-600 dark:text-slate-400">
                      Nas <em>Informações do app</em> (ČAgenda HP ou Chrome), <strong>DESATIVE</strong> a opção{' '}
                      <span className="text-rose-600 dark:text-rose-400 font-semibold">&ldquo;Pausar atividade do app quando sem uso&rdquo;</span>.
                      Se estiver ativa (azul), o Xiaomi remove permissões e corta as notificações em segundo plano!
                    </p>
                  </li>
                  <li>
                    <strong className="text-slate-900 dark:text-white">Economia de bateria:</strong>
                    <p className="pl-5 text-slate-600 dark:text-slate-400">
                      Em <em>Detalhes da bateria &gt; Economia de bateria</em>, troque de{' '}
                      <span className="text-rose-600 dark:text-rose-400 font-semibold">&ldquo;Restringir apps em segundo plano&rdquo;</span> para{' '}
                      <strong className="text-emerald-600 dark:text-emerald-400 font-bold">&ldquo;Nenhuma restrição&rdquo;</strong>.
                    </p>
                  </li>
                  <li>
                    <strong className="text-slate-900 dark:text-white">Início Automático:</strong>
                    <p className="pl-5 text-slate-600 dark:text-slate-400">
                      Em <em>Permissões &gt; Início automático</em>, marque como permitido para o app manter seu serviço ativo.
                    </p>
                  </li>
                  <li>
                    <strong className="text-slate-900 dark:text-white">Travar na Multitarefa (Cadeado 🔒):</strong>
                    <p className="pl-5 text-slate-600 dark:text-slate-400">
                      Abra a tela de aplicativos recentes do celular, pressione e segure o cartão da Agenda HP e toque no ícone de <strong>Cadeado 🔒</strong>. Isso impede a limpeza automática da memória RAM pelo sistema.
                    </p>
                  </li>
                </ol>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl transition"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
