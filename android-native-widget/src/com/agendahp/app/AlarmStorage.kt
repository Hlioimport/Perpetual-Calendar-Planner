package com.agendahp.app

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

data class NativeAlarmRecord(
    val alarmKey: String,
    val apptId: String,
    val requestCode: Int,
    val title: String,
    val message: String,
    val triggerAtMs: Long,
    val status: String,
    val alarmType: String,
    val persistentNotification: Boolean,
    val soundType: String
) {
    fun toJson(): JSONObject = JSONObject().apply {
        put("alarmKey", alarmKey)
        put("apptId", apptId)
        put("requestCode", requestCode)
        put("title", title)
        put("message", message)
        put("triggerAtMs", triggerAtMs)
        put("status", status)
        put("alarmType", alarmType)
        put("persistentNotification", persistentNotification)
        put("soundType", soundType)
    }

    companion object {
        fun fromJson(obj: JSONObject): NativeAlarmRecord? {
            val key = obj.optString("alarmKey", "")
            val apptId = obj.optString("apptId", "")
            if (key.isBlank() || apptId.isBlank()) return null
            return NativeAlarmRecord(
                alarmKey = key,
                apptId = apptId,
                requestCode = obj.optInt("requestCode", stableRequestCode(key)),
                title = obj.optString("title", "Agenda HP • Alarme"),
                message = obj.optString("message", ""),
                triggerAtMs = obj.optLong("triggerAtMs", 0L),
                status = obj.optString("status", "pending"),
                alarmType = obj.optString("alarmType", "exact"),
                persistentNotification = obj.optBoolean("persistentNotification", true),
                soundType = obj.optString("soundType", "digital")
            )
        }

        fun stableRequestCode(str: String): Int {
            var hash = -2128831035 // 2166136261 signed 32-bit FNV-1a offset
            for (ch in str) {
                hash = hash xor ch.code
                hash *= 16777619
            }
            val positive = kotlin.math.abs(hash) % 2_000_000_000
            return if (positive == 0) 1 else positive
        }
    }
}

object AlarmStorage {
    private const val PREFS_NAME = "agenda_hp_native_alarms"
    private const val KEY_ALARMS = "scheduled_alarms_v1"

    @Synchronized
    fun getAll(context: Context): List<NativeAlarmRecord> {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val raw = prefs.getString(KEY_ALARMS, null) ?: return emptyList()
        val list = mutableListOf<NativeAlarmRecord>()
        try {
            val arr = JSONArray(raw)
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                NativeAlarmRecord.fromJson(obj)?.let { list.add(it) }
            }
        } catch (_: Exception) {
        }
        return list
    }

    @Synchronized
    fun getByKey(context: Context, alarmKey: String): NativeAlarmRecord? {
        return getAll(context).firstOrNull { it.alarmKey == alarmKey }
    }

    @Synchronized
    fun getByApptId(context: Context, apptId: String): List<NativeAlarmRecord> {
        return getAll(context).filter { it.apptId == apptId }
    }

    @Synchronized
    fun upsert(context: Context, record: NativeAlarmRecord) {
        val current = getAll(context).filter { it.alarmKey != record.alarmKey }.toMutableList()
        current.add(record)
        saveAll(context, current)
    }

    @Synchronized
    fun removeByKey(context: Context, alarmKey: String): NativeAlarmRecord? {
        val all = getAll(context)
        val removed = all.firstOrNull { it.alarmKey == alarmKey }
        if (removed != null) {
            saveAll(context, all.filter { it.alarmKey != alarmKey })
        }
        return removed
    }

    @Synchronized
    fun removeByApptId(context: Context, apptId: String): List<NativeAlarmRecord> {
        val all = getAll(context)
        val removed = all.filter { it.apptId == apptId }
        if (removed.isNotEmpty()) {
            saveAll(context, all.filter { it.apptId != apptId })
        }
        return removed
    }

    @Synchronized
    fun replaceAll(context: Context, records: List<NativeAlarmRecord>) {
        saveAll(context, records)
    }

    @Synchronized
    fun clearAll(context: Context) {
        saveAll(context, emptyList())
    }

    private fun saveAll(context: Context, records: List<NativeAlarmRecord>) {
        val arr = JSONArray()
        for (rec in records) {
            arr.put(rec.toJson())
        }
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_ALARMS, arr.toString())
            .apply()
    }
}
