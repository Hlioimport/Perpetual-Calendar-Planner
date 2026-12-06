package com.agendahp.app

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import androidx.core.app.NotificationCompat
import com.getcapacitor.JSObject

/**
 * ForegroundService dedicado ao Despertador Contínuo da Agenda HP.
 * Reproduz áudio real do sistema (R.raw.alarm ou toque de alarme padrão) via MediaPlayer
 * no canal USAGE_ALARM com vibração contínua, WakeLock e ações diretas na notificação,
 * funcionando 100% independente da WebView, JavaScript ou conexão com a internet.
 */
class AlarmPlaybackService : Service() {

    private var mediaPlayer: MediaPlayer? = null
    private var wakeLock: PowerManager.WakeLock? = null
    private var audioManager: AudioManager? = null
    private var audioFocusRequest: AudioFocusRequest? = null
    private var vibrator: Vibrator? = null

    private var activeApptId: String = ""
    private var activeAlarmKey: String = ""
    private var activeTitle: String = "Agenda HP • Alarme"
    private var activeMessage: String = "Compromisso agendado agora!"

    companion object {
        const val CHANNEL_ID = "agenda_hp_alarm_playback_v1"
        const val FOREGROUND_NOTIF_ID = 77001

        const val ACTION_START_ALARM = "com.agendahp.app.SERVICE_START_ALARM"
        const val ACTION_STOP_ALARM = "com.agendahp.app.SERVICE_STOP_ALARM"
        const val ACTION_SNOOZE_ALARM = "com.agendahp.app.SERVICE_SNOOZE_ALARM"
        const val ACTION_COMPLETE_ALARM = "com.agendahp.app.SERVICE_COMPLETE_ALARM"
        const val ACTION_IN_PROGRESS_ALARM = "com.agendahp.app.SERVICE_IN_PROGRESS_ALARM"

        fun createStartIntent(
            context: Context,
            alarmKey: String,
            apptId: String,
            alarmId: Int,
            title: String,
            message: String,
            alarmType: String,
            persistentNotification: Boolean,
            soundType: String
        ): Intent = Intent(context, AlarmPlaybackService::class.java).apply {
            action = ACTION_START_ALARM
            putExtra("alarm_key", alarmKey)
            putExtra("appt_id", apptId)
            putExtra("alarm_id", alarmId)
            putExtra("alarm_title", title)
            putExtra("alarm_message", message)
            putExtra("alarm_type", alarmType)
            putExtra("persistent_notification", persistentNotification)
            putExtra("sound_type", soundType)
        }

        fun createStopIntent(context: Context, apptId: String? = null): Intent =
            Intent(context, AlarmPlaybackService::class.java).apply {
                action = ACTION_STOP_ALARM
                if (!apptId.isNullOrBlank()) {
                    putExtra("appt_id", apptId)
                }
            }
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_STOP_ALARM -> {
                val targetAppt = intent.getStringExtra("appt_id") ?: ""
                if (targetAppt.isBlank() || targetAppt == activeApptId || activeApptId.isBlank()) {
                    emitPluginEvent("alarmStopped", activeApptId)
                    stopPlaybackAndSelf()
                }
                return START_NOT_STICKY
            }

            ACTION_SNOOZE_ALARM -> {
                val apptId = intent.getStringExtra("appt_id") ?: activeApptId
                val title = intent.getStringExtra("alarm_title") ?: activeTitle
                val message = intent.getStringExtra("alarm_message") ?: activeMessage
                scheduleSnooze5Min(apptId, title, message)
                emitPluginEvent("alarmSnoozed", apptId, extraMinutes = 5)
                stopPlaybackAndSelf()
                return START_NOT_STICKY
            }

            ACTION_COMPLETE_ALARM -> {
                val apptId = intent.getStringExtra("appt_id") ?: activeApptId
                if (apptId.isNotBlank()) {
                    AlarmScheduler.cancelByApptId(this, apptId)
                }
                emitPluginEvent("alarmCompleted", apptId)
                stopPlaybackAndSelf()
                return START_NOT_STICKY
            }

            ACTION_IN_PROGRESS_ALARM -> {
                val apptId = intent.getStringExtra("appt_id") ?: activeApptId
                // Silences ONLY the current ringing sound while keeping future scheduled alarms armed
                emitPluginEvent("alarmInProgress", apptId)
                stopPlaybackAndSelf()
                return START_NOT_STICKY
            }

            ACTION_START_ALARM, null -> {
                activeAlarmKey = intent?.getStringExtra("alarm_key") ?: ""
                activeApptId = intent?.getStringExtra("appt_id") ?: ""
                activeTitle = intent?.getStringExtra("alarm_title") ?: "🚨 Alarme Agenda HP"
                activeMessage = intent?.getStringExtra("alarm_message") ?: "Você tem um compromisso programado agora!"
                val alarmType = intent?.getStringExtra("alarm_type") ?: "exact"

                ensureNotificationChannel()
                acquireWakeLockSafe()
                val notification = buildForegroundNotification(activeApptId, activeTitle, activeMessage)
                startForeground(FOREGROUND_NOTIF_ID, notification)

                startLoopingAlarmAudio()
                startRepeatingVibration()
                emitPluginEvent("alarmTriggered", activeApptId, alarmType = alarmType)
                return START_STICKY
            }
        }
        return START_NOT_STICKY
    }

    private fun scheduleSnooze5Min(apptId: String, title: String, message: String) {
        if (apptId.isBlank()) return
        val snoozeKey = "${apptId}_snooze"
        val record = NativeAlarmRecord(
            alarmKey = snoozeKey,
            apptId = apptId,
            requestCode = NativeAlarmRecord.stableRequestCode(snoozeKey),
            title = title,
            message = "⏱️ Soneca (+5 min): $message",
            triggerAtMs = System.currentTimeMillis() + 5 * 60 * 1000L,
            status = "in_progress",
            alarmType = "exact",
            persistentNotification = true,
            soundType = "digital"
        )
        AlarmScheduler.scheduleAlarm(this, record)
    }

    private fun ensureNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            if (nm.getNotificationChannel(CHANNEL_ID) == null) {
                val channel = NotificationChannel(
                    CHANNEL_ID,
                    "Despertador Nativo Agenda HP",
                    NotificationManager.IMPORTANCE_HIGH
                ).apply {
                    description = "Alarme sonoro contínuo com tela apagada e ações rápidas"
                    setSound(null, null) // O MediaPlayer reproduz o áudio contínuo diretamente no stream USAGE_ALARM
                    enableVibration(false)
                    lockscreenVisibility = NotificationCompat.VISIBILITY_PUBLIC
                    setBypassDnd(true)
                }
                nm.createNotificationChannel(channel)
            }
        }
    }

    private fun buildForegroundNotification(
        apptId: String,
        title: String,
        message: String
    ): android.app.Notification {
        val openIntent = (packageManager.getLaunchIntentForPackage(packageName)
            ?: Intent(this, MainActivity::class.java)).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra("apptId", apptId)
        }
        val contentPendingIntent = PendingIntent.getActivity(
            this,
            FOREGROUND_NOTIF_ID,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val stopIntent = Intent(this, AlarmPlaybackService::class.java).apply {
            action = ACTION_STOP_ALARM
            putExtra("appt_id", apptId)
        }
        val stopPending = PendingIntent.getService(
            this,
            77011,
            stopIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val snoozeIntent = Intent(this, AlarmPlaybackService::class.java).apply {
            action = ACTION_SNOOZE_ALARM
            putExtra("appt_id", apptId)
            putExtra("alarm_title", title)
            putExtra("alarm_message", message)
        }
        val snoozePending = PendingIntent.getService(
            this,
            77012,
            snoozeIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val completeIntent = Intent(this, AlarmPlaybackService::class.java).apply {
            action = ACTION_COMPLETE_ALARM
            putExtra("appt_id", apptId)
        }
        val completePending = PendingIntent.getService(
            this,
            77013,
            completeIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle(title)
            .setContentText(message.ifBlank { "Toque em Silenciar, Adiar ou Concluir" })
            .setStyle(NotificationCompat.BigTextStyle().bigText(message.ifBlank { title }))
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .setAutoCancel(false)
            .setContentIntent(contentPendingIntent)
            .setFullScreenIntent(contentPendingIntent, true)
            .addAction(android.R.drawable.ic_lock_silent_mode, "Silenciar", stopPending)
            .addAction(android.R.drawable.ic_popup_reminder, "Adiar 5m", snoozePending)
            .addAction(android.R.drawable.checkbox_on_background, "Concluir", completePending)
            .build()
    }

    private fun acquireWakeLockSafe() {
        try {
            if (wakeLock?.isHeld == true) return
            val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
            wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "AgendaHP:AlarmServiceWakeLock").apply {
                setReferenceCounted(false)
                acquire(10 * 60 * 1000L) // Timeout de segurança de 10 minutos
            }
        } catch (_: Exception) {
        }
    }

    private fun startLoopingAlarmAudio() {
        stopMediaPlayerOnly()
        requestAlarmAudioFocus()

        val rawResId = resources.getIdentifier("alarm", "raw", packageName)
        val alarmUri: Uri? = if (rawResId != 0) {
            Uri.parse("android.resource://$packageName/$rawResId")
        } else {
            RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
                ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE)
                ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
        }

        try {
            val attrs = AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build()

            val player = MediaPlayer().apply {
                setAudioAttributes(attrs)
                if (alarmUri != null) {
                    setDataSource(this@AlarmPlaybackService, alarmUri)
                }
                isLooping = true
                prepare()
                start()
            }
            mediaPlayer = player
        } catch (_: Exception) {
            // Fallback usando RingtoneManager caso ocorra erro no raw
            try {
                val fallbackUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
                    ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
                if (fallbackUri != null) {
                    val attrs = AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ALARM)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build()
                    mediaPlayer = MediaPlayer().apply {
                        setAudioAttributes(attrs)
                        setDataSource(this@AlarmPlaybackService, fallbackUri)
                        isLooping = true
                        prepare()
                        start()
                    }
                }
            } catch (_: Exception) {
            }
        }
    }

    private fun requestAlarmAudioFocus() {
        try {
            val am = getSystemService(Context.AUDIO_SERVICE) as AudioManager
            audioManager = am
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val attrs = AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build()
                val req = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                    .setAudioAttributes(attrs)
                    .build()
                audioFocusRequest = req
                am.requestAudioFocus(req)
            } else {
                @Suppress("DEPRECATION")
                am.requestAudioFocus(null, AudioManager.STREAM_ALARM, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
            }
        } catch (_: Exception) {
        }
    }

    private fun abandonAlarmAudioFocus() {
        try {
            val am = audioManager ?: return
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                audioFocusRequest?.let { am.abandonAudioFocusRequest(it) }
            } else {
                @Suppress("DEPRECATION")
                am.abandonAudioFocus(null)
            }
        } catch (_: Exception) {
        }
    }

    private fun startRepeatingVibration() {
        try {
            val vib = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val vm = getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
                vm.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
            }
            vibrator = vib
            val pattern = longArrayOf(0, 800, 350, 800, 350, 1000, 600)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vib.vibrate(VibrationEffect.createWaveform(pattern, 0))
            } else {
                @Suppress("DEPRECATION")
                vib.vibrate(pattern, 0)
            }
        } catch (_: Exception) {
        }
    }

    private fun stopMediaPlayerOnly() {
        try {
            mediaPlayer?.let { mp ->
                if (mp.isPlaying) {
                    mp.stop()
                }
                mp.reset()
                mp.release()
            }
        } catch (_: Exception) {
        } finally {
            mediaPlayer = null
        }
    }

    private fun stopPlaybackAndSelf() {
        stopMediaPlayerOnly()
        abandonAlarmAudioFocus()
        try {
            vibrator?.cancel()
        } catch (_: Exception) {
        }
        try {
            if (wakeLock?.isHeld == true) {
                wakeLock?.release()
            }
        } catch (_: Exception) {
        }
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                stopForeground(STOP_FOREGROUND_REMOVE)
            } else {
                @Suppress("DEPRECATION")
                stopForeground(true)
            }
        } catch (_: Exception) {
        }
        stopSelf()
    }

    override fun onDestroy() {
        stopMediaPlayerOnly()
        abandonAlarmAudioFocus()
        try {
            vibrator?.cancel()
        } catch (_: Exception) {
        }
        try {
            if (wakeLock?.isHeld == true) {
                wakeLock?.release()
            }
        } catch (_: Exception) {
        }
        super.onDestroy()
    }

    private fun emitPluginEvent(
        eventName: String,
        apptId: String,
        alarmType: String? = null,
        extraMinutes: Int? = null
    ) {
        val payload = JSObject().apply {
            put("apptId", apptId)
            put("alarmKey", activeAlarmKey)
            if (alarmType != null) put("alarmType", alarmType)
            if (extraMinutes != null) put("minutes", extraMinutes)
        }
        AgendaAlarmPlugin.emitEvent(eventName, payload)
    }
}
