package com.agendahp.app

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.RemoteViews

/**
 * Provedor do Widget Nativo da Agenda HP em Kotlin (Compatível com Xiaomi HyperOS / MIUI)
 */
class AgendaWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            val views = RemoteViews(context.packageName, R.layout.agenda_widget_layout)

            // Ao tocar no widget, abre o aplicativo
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse("https://ais-dev-2h6loavgap6d7zhxvavqre-706032402143.us-east1.run.app")).apply {
                setPackage(context.packageName)
            }

            val pendingIntent = PendingIntent.getActivity(
                context,
                0,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )

            views.setOnClickPendingIntent(R.id.widget_container, pendingIntent)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}
