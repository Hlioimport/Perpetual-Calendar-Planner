package com.agendahp.app

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.PowerManager
import androidx.core.content.ContextCompat

/**
 * BroadcastReceiver Nativo acionado pelo AlarmManager.setAlarmClock().
 * Valida no AlarmStorage se o alarme continua ativo e inicia o AlarmPlaybackService
 * como ForegroundService, tocando o despertador real mesmo com o app fechado ou tela apagada.
 */
class AlarmReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent) {
        val alarmKey = intent.getStringExtra("alarm_key") ?: ""
        val apptId = intent.getStringExtra("appt_id") ?: ""
        val alarmId = intent.getIntExtra("alarm_id", System.currentTimeMillis().toInt())
        var title = intent.getStringExtra("alarm_title") ?: "🚨 Agenda HP • Alarme"
        var message = intent.getStringExtra("alarm_message") ?: "Você tem um compromisso programado agora!"
        var alarmType = intent.getStringExtra("alarm_type") ?: "exact"
        var persistentNotification = intent.getBooleanExtra("persistent_notification", true)
        var soundType = intent.getStringExtra("sound_type") ?: "digital"

        // Se o alarme foi salvo com alarmKey, garante que ainda está ativo (não concluído/excluído)
        if (alarmKey.isNotBlank()) {
            val stored = AlarmStorage.getByKey(context, alarmKey)
            if (stored != null) {
                title = stored.title
                message = stored.message
                alarmType = stored.alarmType
                persistentNotification = stored.persistentNotification
                soundType = stored.soundType
                if (stored.status == "completed" || stored.status == "cancelled") {
                    return
                }
            }
        }

        // WakeLock breve apenas para garantir a transição segura até o ForegroundService iniciar
        try {
            val powerManager = context.getSystemService(Context.POWER_SERVICE) as PowerManager
            val handoffLock = powerManager.newWakeLock(
                PowerManager.PARTIAL_WAKE_LOCK,
                "AgendaHP:ReceiverHandoff"
            )
            handoffLock.setReferenceCounted(false)
            handoffLock.acquire(10_000L)
        } catch (_: Exception) {
        }

        val serviceIntent = AlarmPlaybackService.createStartIntent(
            context = context,
            alarmKey = alarmKey,
            apptId = apptId,
            alarmId = alarmId,
            title = title,
            message = message,
            alarmType = alarmType,
            persistentNotification = persistentNotification,
            soundType = soundType
        )
        ContextCompat.startForegroundService(context, serviceIntent)
    }
}
