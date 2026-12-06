package com.agendahp.app

import android.content.Context
import android.webkit.JavascriptInterface

/**
 * Ponte JavaScript <-> Android Nativo (WebAppInterface) para WebView Kotlin.
 * Delega diretamente para AlarmScheduler + AlarmPlaybackService com IDs estáveis
 * e verificação real de permissão SCHEDULE_EXACT_ALARM.
 */
class AndroidAlarmBridge(private val context: Context) {

    @JavascriptInterface
    fun setSystemAlarm(timeInMillis: Long, message: String): Boolean {
        return setSystemAlarm(timeInMillis, message, "webview_${NativeAlarmRecord.stableRequestCode(message)}")
    }

    @JavascriptInterface
    fun setSystemAlarm(timeInMillis: Long, message: String, alarmKey: String): Boolean {
        val id = NativeAlarmRecord.stableRequestCode(alarmKey)
        return setExactAlarm(id, timeInMillis, "🚨 Agenda HP • Alarme", message, alarmKey)
    }

    @JavascriptInterface
    fun setExactAlarm(alarmId: Int, timeInMillis: Long, title: String, message: String): Boolean {
        return setExactAlarm(alarmId, timeInMillis, title, message, "id_$alarmId")
    }

    @JavascriptInterface
    fun setExactAlarm(
        alarmId: Int,
        timeInMillis: Long,
        title: String,
        message: String,
        apptId: String
    ): Boolean {
        val safeKey = "${apptId}_exact"
        val record = NativeAlarmRecord(
            alarmKey = safeKey,
            apptId = apptId,
            requestCode = alarmId,
            title = title,
            message = message,
            triggerAtMs = timeInMillis,
            status = "pending",
            alarmType = "exact",
            persistentNotification = true,
            soundType = "digital"
        )
        return AlarmScheduler.scheduleAlarm(context, record).ok
    }

    @JavascriptInterface
    fun cancelSystemAlarm(alarmId: Int) {
        AlarmScheduler.cancelByRequestCode(context, alarmId)
    }

    @JavascriptInterface
    fun stopAlarm(apptId: String = "") {
        context.startService(AlarmPlaybackService.createStopIntent(context, apptId.ifBlank { null }))
    }

    @JavascriptInterface
    fun hasExactAlarmPermission(): Boolean {
        return AlarmScheduler.canScheduleExactAlarms(context)
    }

    @JavascriptInterface
    fun openExactAlarmSettings() {
        AlarmScheduler.openExactAlarmSettings(context)
    }

    @JavascriptInterface
    fun getScheduledAlarmsCount(): Int {
        return AlarmStorage.getAll(context).size
    }
}
