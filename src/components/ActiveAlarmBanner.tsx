import React, { useState, useEffect } from 'react';
import { Appointment } from '../types';
import { Bell, Clock, Play, CheckCircle2, X, Pin, Smartphone, ShieldAlert, VolumeX } from 'lucide-react';
import { requestAlarmPermissions, getNotificationPermissionStatus, triggerAppointmentAlarm } from '../lib/alarmManager';
import { NotificationPermissionModal } from './NotificationPermissionModal';

interface ActiveAlarmBannerProps {
  activeAlarms: Appointment[];
  onMarkInProgress: (id: string) => void;
  onMarkCompleted: (id: string) => void;
  onDismissAlarm: (id: string) => void;
  onSilenceSound?: () => void;
}

export const ActiveAlarmBanner: React.FC<ActiveAlarmBannerProps> = ({
  activeAlarms,
  onMarkInProgress,
  onMarkCompleted,
  onDismissAlarm,
  onSilenceSound
}) => {
  const [permissionStatus, setPermissionStatus] = useState<'granted' | 'denied' | 'default'>('default');
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [selectedApptForPermission, setSelectedApptForPermission] = useState<Appointment | null>(null);

  useEffect(() => {
    setPermissionStatus(getNotificationPermissionStatus());
  }, []);

  if (!activeAlarms || activeAlarms.length === 0) return null;

  const handleAuthorizeSystemNotification = async (appt: Appointment) => {
    setSelectedApptForPermission(appt);
    const granted = await requestAlarmPermissions();
    const current = getNotificationPermissionStatus();
    setPermissionStatus(current);
    if (granted || current === 'granted') {
      await triggerAppointmentAlarm(appt, 'exact');
    } else {
      setShowPermissionModal(true);
    }
  };

  return (
    <div className="sticky top-16 z-30 w-full bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 text-white shadow-lg border-b border-amber-400/50">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 space-y-2">
        {activeAlarms.map((appt) => (
          <div
            key={appt.id}
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 bg-black/15 p-2 rounded-xl backdrop-blur-xs"
          >
            {/* Left: Indicator & Title */}
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="bg-white/30 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1 tracking-wide">
                    <Pin className="w-2.5 h-2.5" />
                    <span>Fixado no Status do Aparelho</span>
                  </span>

                  {permissionStatus === 'granted' ? (
                    <span className="bg-emerald-900/60 text-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Smartphone className="w-2.5 h-2.5" />
                      <span>Barra Superior do Telefone Ativa</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAuthorizeSystemNotification(appt)}
                      className="bg-purple-900/80 hover:bg-purple-950 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1 border border-purple-300"
                      title="Toque para autorizar as notificações na barra superior do aparelho"
                    >
                      <ShieldAlert className="w-2.5 h-2.5" />
                      <span>Autorizar Barra Superior</span>
                    </button>
                  )}

                  <span className="text-white/90 text-xs font-bold flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {appt.time || 'Agora'}
                  </span>
                </div>
                <h4 className="text-xs sm:text-sm font-bold text-white truncate drop-shadow-xs">
                  {appt.title}
                </h4>
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0 flex-wrap">
              {onSilenceSound && (
                <button
                  type="button"
                  onClick={onSilenceSound}
                  className="px-2.5 py-1.5 bg-black/25 hover:bg-black/40 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                  title="Silenciar o toque sonoro atual (o compromisso continua ativo até Concluir)"
                >
                  <VolumeX className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Silenciar Som</span>
                </button>
              )}

              {appt.status !== 'in_progress' && (
                <button
                  type="button"
                  onClick={() => onMarkInProgress(appt.id)}
                  className="flex-1 sm:flex-initial px-3.5 py-1.5 bg-white text-amber-900 hover:bg-amber-50 rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-1.5 transition transform active:scale-95 cursor-pointer"
                  title="Mudar para Em Andamento (Amarelo - o alarme continua lembrando até Concluir)"
                >
                  <Play className="w-3.5 h-3.5 fill-current text-amber-600" />
                  <span>🟡 Em Andamento</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onMarkCompleted(appt.id)}
                className="px-3 py-1.5 bg-emerald-700/90 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                title="Marcar como Concluído (Verde - encerra o alarme)"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Concluir</span>
              </button>

              <button
                type="button"
                onClick={() => onDismissAlarm(appt.id)}
                className="p-1.5 text-white/75 hover:text-white rounded-lg cursor-pointer"
                title="Ocultar aviso da barra"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <NotificationPermissionModal
        isOpen={showPermissionModal}
        onClose={() => setShowPermissionModal(false)}
        permissionStatus={permissionStatus}
        onRequestPermission={async () => {
          const granted = await requestAlarmPermissions();
          const current = getNotificationPermissionStatus();
          setPermissionStatus(current);
          if ((granted || current === 'granted') && selectedApptForPermission) {
            await triggerAppointmentAlarm(selectedApptForPermission, 'exact');
          }
          return granted || current === 'granted';
        }}
        onTestNotification={() => {
          if (selectedApptForPermission) {
            triggerAppointmentAlarm(selectedApptForPermission, 'exact');
          }
        }}
      />
    </div>
  );
};
