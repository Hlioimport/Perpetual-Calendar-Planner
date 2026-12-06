package com.agendahp.app

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/**
 * Reagenda todos os alarmes persistidos no AlarmStorage após:
 * - Reinicialização do celular (BOOT_COMPLETED / LOCKED_BOOT_COMPLETED)
 * - Atualização do APK (MY_PACKAGE_REPLACED)
 * - Mudança manual de hora ou fuso horário (TIME_SET / TIMEZONE_CHANGED)
 */
class AlarmBootReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent?) {
        val action = intent?.action ?: return
        when (action) {
            Intent.ACTION_BOOT_COMPLETED,
            "android.intent.action.LOCKED_BOOT_COMPLETED",
            Intent.ACTION_MY_PACKAGE_REPLACED,
            Intent.ACTION_TIME_CHANGED,
            Intent.ACTION_TIMEZONE_CHANGED -> {
                AlarmScheduler.rescheduleAllFromStorage(context)
            }
        }
    }
}
