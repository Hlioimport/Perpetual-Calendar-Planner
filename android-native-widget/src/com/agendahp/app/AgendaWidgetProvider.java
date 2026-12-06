package com.agendahp.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.widget.RemoteViews;

/**
 * Provedor do Widget Nativo da Agenda HP para Android (Compatível com Xiaomi HyperOS / MIUI)
 */
public class AgendaWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            // Cria a RemoteViews usando o layout XML do widget
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.agenda_widget_layout);

            // Intenção para abrir o aplicativo na tela completa ao tocar no widget
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse("https://ais-dev-2h6loavgap6d7zhxvavqre-706032402143.us-east1.run.app"));
            intent.setPackage(context.getPackageName());

            PendingIntent pendingIntent = PendingIntent.getActivity(
                context,
                0,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

            // Atribui o toque no container do widget para abrir o app
            views.setOnClickPendingIntent(R.id.widget_container, pendingIntent);

            // Atualiza o widget na tela inicial
            appWidgetManager.updateAppWidget(appWidgetId, views);
        }
    }
}
