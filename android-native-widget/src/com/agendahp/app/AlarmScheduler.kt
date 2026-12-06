package com.agendahp.app

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings

data class ScheduleResult(
    val ok: Boolean,
    val exactAlarmGranted: Boolean,
    val missingExactPermission: Boolean,
    val error: String? = null
)

data class RescheduleAllResult(
    val ok: Boolean,
    val scheduledCount: Int,
    val failedCount: Int,
    val missingExactPermission: Boolean,
    val error: String? = null
)

object AlarmScheduler {
    const val ACTION_TRIGGER_ALARM = "com.agendahp.app.ACTION_TRIGGER_ALARM"

    fun canScheduleExactAlarms(context: Context): Boolean {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            return alarmManager.canScheduleExactAlarms()
        }
        return true
    }

    fun openExactAlarmSettings(context: Context): Boolean {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            return try {
                val intent = Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM).apply {
                    data = Uri.parse("package:${context.packageName}")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(intent)
                true
            } catch (_: Exception) {
                false
            }
        }
        return false
    }

    fun scheduleAlarm(context: Context, record: NativeAlarmRecord, persist: Boolean = true): ScheduleResult {
        val exactGranted = canScheduleExactAlarms(context)
        if (!exactGranted) {
            return ScheduleResult(
                ok = false,
                exactAlarmGranted = false,
                missingExactPermission = true,
                error = "Permissão SCHEDULE_EXACT_ALARM não concedida nas configurações do Android."
            )
        }

        // Cancel any previous PendingIntent for this key/requestCode before scheduling
        cancelPendingIntentOnly(context, record.requestCode)

        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val triggerAt = maxOf(System.currentTimeMillis() + 1_000L, record.triggerAtMs)

        val receiverIntent = Intent(context, AlarmReceiver::class.java).apply {
            action = ACTION_TRIGGER_ALARM
            putExtra("alarm_key", record.alarmKey)
            putExtra("appt_id", record.apptId)
            putExtra("alarm_id", record.requestCode)
            putExtra("alarm_title", record.title)
            putExtra("alarm_message", record.message)
            putExtra("alarm_type", record.alarmType)
            putExtra("persistent_notification", record.persistentNotification)
            putExtra("sound_type", record.soundType)
        }

        val pendingIntent = PendingIntent.getBroadcast(
            context,
            record.requestCode,
            receiverIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
            ?: Intent(context, MainActivity::class.java)
        launchIntent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP

        val showIntent = PendingIntent.getActivity(
            context,
            record.requestCode,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        return try {
            val clockInfo = AlarmManager.AlarmClockInfo(triggerAt, showIntent)
            alarmManager.setAlarmClock(clockInfo, pendingIntent)
            if (persist) {
                AlarmStorage.upsert(context, record)
            }
            ScheduleResult(ok = true, exactAlarmGranted = true, missingExactPermission = false)
        } catch (se: SecurityException) {
            ScheduleResult(
                ok = false,
                exactAlarmGranted = false,
                missingExactPermission = true,
                error = se.message ?: "SecurityException ao registrar alarme exato."
            )
        } catch (ex: Exception) {
            ScheduleResult(
                ok = false,
                exactAlarmGranted = exactGranted,
                missingExactPermission = false,
                error = ex.message ?: "Erro ao agendar alarme nativo."
            )
        }
    }

    fun cancelByKey(context: Context, alarmKey: String): Boolean {
        val removed = AlarmStorage.removeByKey(context, alarmKey)
        val reqCode = removed?.requestCode ?: NativeAlarmRecord.stableRequestCode(alarmKey)
        cancelPendingIntentOnly(context, reqCode)
        return removed != null
    }

    fun cancelByApptId(context: Context, apptId: String): Int {
        val removed = AlarmStorage.removeByApptId(context, apptId)
        for (rec in removed) {
            cancelPendingIntentOnly(context, rec.requestCode)
        }
        // Also defensively cancel canonical suffix request codes
        val suffixes = listOf("exact", "rem")
        for (suffix in suffixes) {
            cancelPendingIntentOnly(context, NativeAlarmRecord.stableRequestCode("${apptId}_$suffix"))
        }
        return removed.size
    }

    fun cancelByRequestCode(context: Context, requestCode: Int) {
        cancelPendingIntentOnly(context, requestCode)
    }

    fun rescheduleAll(context: Context, records: List<NativeAlarmRecord>): RescheduleAllResult {
        val previous = AlarmStorage.getAll(context)
        for (oldRec in previous) {
            cancelPendingIntentOnly(context, oldRec.requestCode)
        }

        if (!canScheduleExactAlarms(context)) {
            AlarmStorage.replaceAll(context, records)
            return RescheduleAllResult(
                ok = false,
                scheduledCount = 0,
                failedCount = records.size,
                missingExactPermission = true,
                error = "Permissão de Alarmes Exatos não concedida."
            )
        }

        val now = System.currentTimeMillis()
        val persistedValid = mutableListOf<NativeAlarmRecord>()
        var scheduled = 0
        var failed = 0

        for (rec in records) {
            if (rec.triggerAtMs < now - 5 * 60 * 1000L) {
                continue
            }
            val res = scheduleAlarm(context, rec, persist = false)
            if (res.ok) {
                persistedValid.add(rec)
                scheduled++
            } else {
                failed++
            }
        }

        AlarmStorage.replaceAll(context, persistedValid)
        return RescheduleAllResult(
            ok = failed == 0,
            scheduledCount = scheduled,
            failedCount = failed,
            missingExactPermission = false
        )
    }

    fun rescheduleAllFromStorage(context: Context): RescheduleAllResult {
        val stored = AlarmStorage.getAll(context)
        if (stored.isEmpty()) {
            return RescheduleAllResult(
                ok = true,
                scheduledCount = 0,
                failedCount = 0,
                missingExactPermission = !canScheduleExactAlarms(context)
            )
        }
        return rescheduleAll(context, stored)
    }

    private fun cancelPendingIntentOnly(context: Context, requestCode: Int) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(context, AlarmReceiver::class.java).apply {
            action = ACTION_TRIGGER_ALARM
        }
        val pi = PendingIntent.getBroadcast(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
        )
        if (pi != null) {
            alarmManager.cancel(pi)
            pi.cancel()
        }
    }
}
