import React from 'react';
import {
  Bell,
  BellRing,
  ShieldAlert,
  Smartphone,
  CheckCircle2,
  Lock,
  RefreshCw,
  X,
  Volume2,
  ExternalLink
} from 'lucide-react';
import { playShortBip, playAlarmChime } from '../lib/alarmSound';

interface NotificationPermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  permissionStatus: 'granted' | 'denied' | 'default';
  onRequestPermission: () => Promise<boolean>;
  onTestNotification: () => void;
}

export const NotificationPermissionModal: React.FC<NotificationPermissionModalProps> = ({
  isOpen,
  onClose,
  permissionStatus,
  onRequestPermission,
  onTestNotification
}) => {
  if (!isOpen) return null;

  const isGranted = permissionStatus === 'granted';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-5 animate-scale-up relative">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          aria-label="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-md shrink-0 ${
            isGranted ? 'bg-emerald-500 text-white' : 'bg-purple-600 text-white'
          }`}>
            {isGranted ? <BellRing className="w-6 h-6 animate-pulse" /> : <Smartphone className="w-6 h-6" />}
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              {isGranted ? 'Notificações Ativas no Aparelho' : 'Ativar Alarme na Barra Superior'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Para o ícone da Agenda HP e o alarme tocarem no topo do celular
            </p>
          </div>
        </div>

        {/* Content based on status */}
        {isGranted ? (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700/80 rounded-2xl space-y-2 text-xs text-emerald-950 dark:text-emerald-200">
            <div className="flex items-center gap-2 font-bold text-sm text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>Autorização Confirmada!</span>
            </div>
            <p className="leading-relaxed">
              As notificações estão 100% liberadas no seu navegador. Os alarmes e lembretes tocarão no horário marcado e aparecerão fixados no topo do aparelho.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 rounded-2xl text-xs text-amber-950 dark:text-amber-200 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-300">
                <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>O navegador precisa da sua permissão</span>
              </div>
              <p className="leading-relaxed">
                No Chrome do celular ou computador, o sistema exige uma permissão única para que o alarme toque e apareça no topo da tela (área de notificações/status).
              </p>
            </div>

            {/* Step-by-Step for Chrome Mobile */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Como liberar em 3 passos no Chrome:
              </h4>

              <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                <div className="flex items-start gap-2.5 p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    1
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white">Toque no Cadeado 🔒 ou Ajustes:</span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Na barra de endereços do Chrome (ao lado do link do site), clique no ícone de <strong>Cadeado 🔒</strong> ou nos <strong>3 pontinhos ⋮</strong>.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    2
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white">Abra "Permissões" / "Configurações do Site":</span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Procure a linha <strong>"Notificações"</strong>.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    3
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white">Mude para "Permitir":</span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Alterne de Bloqueado para <strong>Permitir</strong> e recarregue a página!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          {!isGranted && (
            <button
              type="button"
              onClick={async () => {
                const granted = await onRequestPermission();
                if (granted) {
                  playAlarmChime();
                  onTestNotification();
                }
              }}
              className="w-full sm:flex-1 py-3 px-4 bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span>Solicitar Permissão Agora</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              playShortBip();
              onTestNotification();
            }}
            className="w-full sm:flex-1 py-3 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-indigo-500" />
            <span>Testar Notificação & Som</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto py-3 px-4 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-bold text-xs rounded-xl transition cursor-pointer"
          >
            Concluir
          </button>
        </div>

      </div>
    </div>
  );
};
