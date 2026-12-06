package com.agendahp.app

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.os.PowerManager
import androidx.core.content.ContextCompat
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

@CapacitorPlugin(name = "AgendaAlarm")
class AgendaAlarmPlugin : Plugin() {

    companion object {
        @Volatile
        private var activeInstance: AgendaAlarmPlugin? = null

        fun emitEvent(eventName: String, data: JSObject) {
            try {
                activeInstance?.dispatchEvent(eventName, data)
            } catch (_: Exception) {
            }
        }
    }

    internal fun dispatchEvent(eventName: String, data: JSObject) {
        notifyListeners(eventName, data, true)
    }

    override fun load() {
        super.load()
        activeInstance = this
    }

    @PluginMethod
    fun schedule(call: PluginCall) {
        val apptId = call.getString("apptId") ?: ""
        val alarmKey = call.getString("alarmKey") ?: "${apptId}_exact"
        val title = call.getString("title") ?: "🚨 Alarme Agenda HP"
        val message = call.getString("message") ?: ""
        val triggerAtMs = call.getLong("triggerAtMs") ?: 0L
        val status = call.getString("status") ?: "pending"
        val alarmType = call.getString("alarmType") ?: "exact"
        val persistentNotification = call.getBoolean("persistentNotification") ?: true
        val soundType = call.getString("soundType") ?: "digital"

        if (apptId.isBlank() || triggerAtMs <= 0L) {
            call.resolve(JSObject().apply {
                put("ok", false)
                put("error", "Parâmetros apptId e triggerAtMs obrigatórios.")
            })
            return
        }

        val reqCode = call.getInt("id") ?: NativeAlarmRecord.stableRequestCode(alarmKey)
        val record = NativeAlarmRecord(
            alarmKey = alarmKey,
            apptId = apptId,
            requestCode = reqCode,
            title = title,
            message = message,
            triggerAtMs = triggerAtMs,
            status = status,
            alarmType = alarmType,
            persistentNotification = persistentNotification,
            soundType = soundType
        )

        val result = AlarmScheduler.scheduleAlarm(context, record)
        call.resolve(JSObject().apply {
            put("ok", result.ok)
            put("exactAlarmGranted", result.exactAlarmGranted)
            if (result.error != null) put("error", result.error)
        })
    }

    @PluginMethod
    fun cancel(call: PluginCall) {
        val apptId = call.getString("apptId")
        val alarmKey = call.getString("alarmKey")
        var cancelledCount = 0

        if (!alarmKey.isNullOrBlank()) {
            if (AlarmScheduler.cancelByKey(context, alarmKey)) {
                cancelledCount++
            }
        } else if (!apptId.isNullOrBlank()) {
            cancelledCount = AlarmScheduler.cancelByApptId(context, apptId)
        }

        call.resolve(JSObject().apply {
            put("ok", true)
            put("cancelledCount", cancelledCount)
        })
    }

    @PluginMethod
    fun stop(call: PluginCall) {
        val apptId = call.getString("apptId")
        context.startService(AlarmPlaybackService.createStopIntent(context, apptId))
        call.resolve(JSObject().apply { put("ok", true) })
    }

    @PluginMethod
    fun stopAll(call: PluginCall) {
        context.startService(AlarmPlaybackService.createStopIntent(context, null))
        call.resolve(JSObject().apply { put("ok", true) })
    }

    @PluginMethod
    fun getPermissionStatus(call: PluginCall) {
        val notifGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) ==
                PackageManager.PERMISSION_GRANTED
        } else {
            true
        }

        val exactGranted = AlarmScheduler.canScheduleExactAlarms(context)
        val pm = context.getSystemService(Context.POWER_SERVICE) as? PowerManager
        val batteryIgnored = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && pm != null) {
            pm.isIgnoringBatteryOptimizations(context.packageName)
        } else {
            true
        }

        call.resolve(JSObject().apply {
            put("notifications", if (notifGranted) "granted" else "denied")
            put("exactAlarm", if (exactGranted) "granted" else "denied")
            put("batteryOptimizationIgnored", batteryIgnored)
            put("manufacturer", Build.MANUFACTURER ?: "Android")
            put("nativeAlarmServiceReady", true)
        })
    }

    @PluginMethod
    fun requestExactAlarmPermission(call: PluginCall) {
        val opened = AlarmScheduler.openExactAlarmSettings(context)
        call.resolve(JSObject().apply { put("opened", opened) })
    }

    @PluginMethod
    fun rescheduleAll(call: PluginCall) {
        val arr = call.getArray("alarms") ?: JSArray()
        val list = mutableListOf<NativeAlarmRecord>()
        for (i in 0 until arr.length()) {
            val obj = arr.optJSONObject(i) ?: continue
            val apptId = obj.optString("apptId", "")
            val alarmKey = obj.optString("alarmKey", "${apptId}_exact")
            val triggerAtMs = obj.optLong("triggerAtMs", 0L)
            if (apptId.isBlank() || triggerAtMs <= 0L) continue
            list.add(
                NativeAlarmRecord(
                    alarmKey = alarmKey,
                    apptId = apptId,
                    requestCode = obj.optInt("id", NativeAlarmRecord.stableRequestCode(alarmKey)),
                    title = obj.optString("title", "🚨 Alarme Agenda HP"),
                    message = obj.optString("message", ""),
                    triggerAtMs = triggerAtMs,
                    status = obj.optString("status", "pending"),
                    alarmType = obj.optString("alarmType", "exact"),
                    persistentNotification = obj.optBoolean("persistentNotification", true),
                    soundType = obj.optString("soundType", "digital")
                )
            )
        }

        val res = AlarmScheduler.rescheduleAll(context, list)
        call.resolve(JSObject().apply {
            put("ok", res.ok)
            put("scheduledCount", res.scheduledCount)
            put("failedCount", res.failedCount)
            if (res.error != null) put("error", res.error)
        })
    }

    @PluginMethod
    fun getScheduledAlarms(call: PluginCall) {
        val stored = AlarmStorage.getAll(context)
        val arr = JSArray()
        for (rec in stored) {
            arr.put(JSObject().apply {
                put("alarmKey", rec.alarmKey)
                put("apptId", rec.apptId)
                put("title", rec.title)
                put("triggerAtMs", rec.triggerAtMs)
                put("status", rec.status)
            })
        }
        call.resolve(JSObject().apply { put("alarms", arr) })
    }
}
