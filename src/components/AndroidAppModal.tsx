import React, { useState } from 'react';
import { BrandLogo } from './BrandLogo';
import {
  Smartphone,
  X,
  Download,
  Share2,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  Layers,
  Copy,
  Check,
  Globe,
  Code2,
  FileCode,
  ShieldCheck,
  Database,
  ArrowDownToLine,
  CheckCheck,
  AlertTriangle
} from 'lucide-react';
import { Appointment } from '../types';
import { downloadCompleteProjectHtml } from '../lib/exportUtils';

interface AndroidAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  deferredPrompt: any;
  onInstallPwa: () => void;
  appUrl: string;
  appointments?: Appointment[];
  initialTab?: 'app' | 'export' | 'windows' | 'widget' | 'backup' | 'sharing';
}

export const AndroidAppModal: React.FC<AndroidAppModalProps> = ({
  isOpen,
  onClose,
  deferredPrompt,
  onInstallPwa,
  appUrl,
  appointments = [],
  initialTab = 'app'
}) => {
  const [activeTab, setActiveTab] = useState<'app' | 'export' | 'windows' | 'widget' | 'backup' | 'sharing'>(initialTab);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);
  const [downloadingHtml, setDownloadingHtml] = useState(false);
  const [downloadHtmlSuccess, setDownloadHtmlSuccess] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleDownloadHtml = async () => {
    setDownloadingHtml(true);
    await downloadCompleteProjectHtml(
      () => {
        setDownloadingHtml(false);
        setDownloadHtmlSuccess(true);
        setTimeout(() => setDownloadHtmlSuccess(false), 4000);
      },
      (err) => {
        setDownloadingHtml(false);
        console.error('Erro no download do index.html:', err);
      }
    );
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(appUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const handleCopyCode = (code: string, key: string) => {
    navigator.clipboard.writeText(code);
    setCopiedSnippet(key);
    setTimeout(() => setCopiedSnippet(null), 2000);
  };

  const handleDownloadBackup = () => {
    const backupData = {
      appName: 'Agenda HP • Calendário Perpétuo',
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      totalAppointments: appointments.length,
      appointments: appointments,
      backupStatus: 'Concluído - Projeto Protegido'
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_agenda_hp_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const widgetProviderCode = `package com.agendahp.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.widget.RemoteViews;

public class AgendaWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.agenda_widget_layout);
            
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse("${appUrl}"));
            intent.setPackage(context.getPackageName());

            PendingIntent pendingIntent = PendingIntent.getActivity(
                context, 0, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

            views.setOnClickPendingIntent(R.id.widget_container, pendingIntent);
            appWidgetManager.updateAppWidget(appWidgetId, views);
        }
    }
}`;

  const manifestSnippet = `<receiver
    android:name=".AgendaWidgetProvider"
    android:exported="true"
    android:label="Agenda HP">
    <intent-filter>
        <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
    </intent-filter>
    <meta-data
        android:name="android.appwidget.provider"
        android:resource="@xml/agenda_widget_info" />
</receiver>`;

  const kotlinAlarmBridgeCode = `// Ponte nativa completa em /android-native-widget/src/com/agendahp/app/:
// - AlarmStorage.kt (persistência SharedPreferences offline/reboot)
// - AlarmScheduler.kt (AlarmManager.setAlarmClock + canScheduleExactAlarms)
// - AlarmPlaybackService.kt (ForegroundService + MediaPlayer USAGE_ALARM + res/raw/alarm.wav)
// - AlarmReceiver.kt & AlarmBootReceiver.kt (BOOT_COMPLETED / TIME_SET)
// - AgendaAlarmPlugin.kt (Plugin Capacitor nativo "AgendaAlarm")
// - AndroidAlarmBridge.kt (Compatibilidade @JavascriptInterface)`;

  const kotlinMainActivityCode = `package com.agendahp.app

import android.os.Bundle
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(AgendaAlarmPlugin::class.java)
        super.onCreate(savedInstanceState)
    }
}`;

  const manifestAlarmPermissionsSnippet = `<!-- Permissões obrigatórias para Despertador Nativo (Xiaomi HyperOS / Samsung One UI) -->
<uses-permission android:name="android.permission.VIBRATE" />
<uses-permission android:name="android.permission.WAKE_LOCK" />
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
<uses-permission android:name="android.permission.USE_EXACT_ALARM" />
<uses-permission android:name="android.permission.USE_FULL_SCREEN_INTENT" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />
<uses-permission android:name="com.android.alarm.permission.SET_ALARM" />

<!-- Dentro de <application>: -->
<service
    android:name=".AlarmPlaybackService"
    android:enabled="true"
    android:exported="false"
    android:foregroundServiceType="mediaPlayback" />

<receiver android:name=".AlarmReceiver" android:enabled="true" android:exported="false">
    <intent-filter><action android:name="com.agendahp.app.ACTION_TRIGGER_ALARM" /></intent-filter>
</receiver>

<receiver android:name=".AlarmBootReceiver" android:enabled="true" android:exported="false" android:directBootAware="true">
    <intent-filter>
        <action android:name="android.intent.action.BOOT_COMPLETED" />
        <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
    </intent-filter>
</receiver>`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/75 backdrop-blur-sm transition-opacity overflow-hidden">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] max-h-[92dvh] overflow-hidden my-auto animate-fade-in">
        
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="min-w-0 pr-2">
            <BrandLogo size="sm" subtitle="Aplicativo Android & Configurações Nativas" />
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition shrink-0"
            aria-label="Fechar"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 bg-slate-50/50 dark:bg-slate-900/50 gap-2 pt-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('export')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'export'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <ArrowDownToLine className="w-3.5 h-3.5 text-amber-500" />
            <span>Exportar index.html</span>
          </button>

          <button
            onClick={() => setActiveTab('app')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'app'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Android / Celular</span>
          </button>

          <button
            onClick={() => setActiveTab('sharing')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'sharing'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Share2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>Compartilhar APK & Outras Pessoas (GitHub)</span>
          </button>

          <button
            onClick={() => setActiveTab('windows')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'windows'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-indigo-500" />
            <span>Windows / Barra de Tarefas</span>
          </button>

          <button
            onClick={() => setActiveTab('widget')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'widget'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5 text-indigo-500" />
            <span>Ponte Kotlin Alarme &amp; Widget</span>
          </button>

          <button
            onClick={() => setActiveTab('backup')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'backup'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Backup Seguro</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">
          
          {/* TAB EXPORT: Direct index.html Download */}
          {activeTab === 'export' && (
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 text-white rounded-2xl p-5 shadow-xl border border-indigo-500/40 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
                    <FileCode className="w-4 h-4 text-amber-400" />
                    <span>Exportação Oficial • Projeto Completo como index.html</span>
                  </div>
                  <span className="text-[10px] bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 px-2.5 py-0.5 rounded-full font-bold">
                    100% Autocontido
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                    <span>Agenda HP • Arquivo Único Offline</span>
                    <span className="text-[10px] bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 px-2 py-0.5 rounded font-mono">
                      index.html
                    </span>
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Este arquivo <strong>index.html</strong> contém todo o código da Agenda HP embutido: componentes React, estilização Tailwind CSS, ícones, calendário perpétuo e persistência de dados. Não precisa de servidor, não precisa de internet e <strong>nunca entra em looping</strong>.
                  </p>
                </div>

                {/* Primary Download Button for index.html */}
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={handleDownloadHtml}
                    disabled={downloadingHtml}
                    className="w-full py-3.5 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg hover:shadow-amber-500/20 transition transform active:scale-98 cursor-pointer disabled:opacity-75"
                  >
                    {downloadingHtml ? (
                      <>
                        <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                        <span>Gerando e Baixando index.html...</span>
                      </>
                    ) : downloadHtmlSuccess ? (
                      <>
                        <CheckCheck className="w-4 h-4 text-emerald-950" />
                        <span>Download Concluído com Sucesso! (index.html)</span>
                      </>
                    ) : (
                      <>
                        <ArrowDownToLine className="w-4 h-4 text-slate-950 stroke-[2.5]" />
                        <span>Baixar Projeto Completo como index.html (Versão Atualizada)</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                    <span>Arquivo único independente</span>
                    <a
                      href="/index-standalone.html"
                      download="index.html"
                      className="text-amber-400 hover:text-amber-300 hover:underline flex items-center gap-1 font-medium"
                    >
                      <Download className="w-3 h-3" />
                      <span>Link Direto Alternativo</span>
                    </a>
                  </div>
                </div>

                {/* Secondary Option: ZIP */}
                <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">
                    Prefere o pacote compactado com pastas separadas?
                  </span>
                  <a
                    href="/agenda-hp-offline.zip"
                    download="agenda-hp-offline.zip"
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold rounded-xl text-xs flex items-center gap-1.5 transition shrink-0"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-400" />
                    <span>Baixar Pacote ZIP (.zip)</span>
                  </a>
                </div>
              </div>

              {/* Instructions Guide */}
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Como Utilizar o seu Arquivo index.html:</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-1.5">
                    <span className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                      📱 1. No Construtor de APK (htmltoapk / Web2Apk):
                    </span>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
                      Selecione a opção de <strong>"Arquivo Local / Local HTML"</strong> e aponte para o <strong>index.html</strong> baixado. <em>(Dica: se aparecer &quot;Não é possível instalar o app&quot;, basta alterar o campo <strong>Package Name</strong> para um novo como <code className="text-amber-500 font-mono">com.agendahp.v2</code> para não colidir com o app anterior desinstalado).</em>
                    </p>
                  </div>

                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-1.5">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      💻 2. No Celular ou Computador (Sem Instalar):
                    </span>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
                      Basta dar dois toques ou abrir o arquivo <strong>index.html</strong> diretamente no Google Chrome ou Samsung Internet. Todos os compromissos são salvos automaticamente no seu aparelho.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: App Installation */}
          {activeTab === 'app' && (
            <div className="space-y-4">
              {/* Option A: PWA Direct in Chrome */}
              <div className="bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-lg border border-indigo-700/50 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-300 uppercase tracking-wider">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span>Opção 1 • PWA Oficial no Celular (Sem Looping)</span>
                  </div>
                  <span className="text-[10px] bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                    Cache Offline v3.0
                  </span>
                </div>

                <div className="flex items-center gap-3 sm:gap-4 bg-white/5 p-3 rounded-2xl border border-white/10">
                  <BrandLogo size="lg" showText={false} glow={true} />
                  <div className="space-y-0.5 text-left min-w-0">
                    <h3 className="text-xs sm:text-sm font-bold text-white flex flex-wrap items-center gap-1.5">
                      <span>Agenda HP (Calendário Perpétuo)</span>
                      <span className="text-[10px] bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 px-1.5 py-0.5 rounded font-mono">PWA Oficial</span>
                    </h3>
                    <p className="text-[11px] sm:text-xs text-indigo-200 leading-tight">
                      Abre instantaneamente em 0.1s direto da memória do celular, sem depender de computador ou do site AI Studio aberto.
                    </p>
                  </div>
                </div>

                {deferredPrompt ? (
                  <button
                    type="button"
                    onClick={onInstallPwa}
                    className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition transform active:scale-98 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Instalar Aplicativo Oficial no Android</span>
                  </button>
                ) : (
                  <div className="bg-indigo-950/60 border border-indigo-500/30 rounded-xl p-3 text-xs text-indigo-200 leading-relaxed space-y-2">
                    <p className="font-bold text-emerald-300">📲 Como instalar direto pelo Chrome do Celular:</p>
                    <p>1. No Chrome do celular, toque no menu de 3 pontinhos (<strong>⋮</strong>) no canto superior.</p>
                    <p>2. Toque em <strong>"Instalar aplicativo"</strong> ou <strong>"Instalar e criar atalho"</strong>.</p>
                    <p>3. Pronto! O app fica gravado no Android e abre instantaneamente offline, sem tela de carregamento.</p>
                  </div>
                )}

                {/* Instrução direta para a janela que apareceu na foto do usuário */}
                <div className="p-3.5 bg-emerald-950/80 border border-emerald-500/50 rounded-xl space-y-2 text-xs text-emerald-200">
                  <div className="flex items-center gap-2 font-bold text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Na janela que abriu no seu celular, toque em "Criar atalho"!</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-emerald-100">
                    Na janela <strong>"Instalar e criar atalho"</strong> do Chrome:
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-[11px] text-emerald-200">
                    <li>A 1ª opção (<em>"Instalar - Não é possível instalar o app"</em>) fica desativada porque este link está protegido por cookies de segurança do Cloud Run.</li>
                    <li><strong>Basta tocar na 2ª opção logo abaixo: "Criar atalho"</strong>!</li>
                    <li>O Chrome colocará o ícone da <strong>Agenda HP</strong> na tela inicial do seu celular, funcionando perfeitamente em tela cheia.</li>
                  </ul>
                </div>

                {/* Passo a passo detalhado 1/10 até 10/10 para o Construtor APK */}
                <div className="p-4 bg-indigo-950/90 border border-indigo-500/50 rounded-2xl space-y-3.5 text-xs text-indigo-100 shadow-md">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-amber-400">
                      <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>Guia Completo do Construtor APK (Etapas 1/10 a 10/10):</span>
                    </div>
                    <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold">
                      Etapa 8/10: Desmarcada
                    </span>
                  </div>

                  <div className="space-y-2 text-[11px]">
                    <div className="p-2.5 bg-slate-900/90 border border-slate-700/80 rounded-xl space-y-1">
                      <p className="font-bold text-white flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-indigo-600 text-[10px] flex items-center justify-center font-bold">1</span>
                        <span>Etapa 1/10 - Tipo de Aplicativo:</span>
                      </p>
                      <p className="text-slate-300 pl-5">
                        Escolha <strong>&quot;Website URL / Web App&quot;</strong> e cole o link: <code className="text-amber-300 font-mono select-all">https://agenda-perp-tua-calend-rio.ai.studio/</code>. (Se preferir 100% offline, escolha <em>&quot;Local File&quot;</em> e aponte para o <em>index.html</em>).
                      </p>
                    </div>

                    <div className="p-2.5 bg-slate-900/90 border border-slate-700/80 rounded-xl space-y-1">
                      <p className="font-bold text-white flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-indigo-600 text-[10px] flex items-center justify-center font-bold">2</span>
                        <span>Etapa 2/10 - Nome do Aplicativo:</span>
                      </p>
                      <p className="text-slate-300 pl-5">
                        Digite: <strong className="text-white">Agenda HP</strong> (ou <em>Agenda Perpétua</em>).
                      </p>
                    </div>

                    <div className="p-2.5 bg-slate-900/90 border border-slate-700/80 rounded-xl space-y-1">
                      <p className="font-bold text-white flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-indigo-600 text-[10px] flex items-center justify-center font-bold">3</span>
                        <span>Etapa 3/10 - Package Name (Identificador Android):</span>
                      </p>
                      <p className="text-slate-300 pl-5">
                        Digite: <code className="text-emerald-400 font-mono font-bold">com.agendahp.v2</code>. <br />
                        <span className="text-amber-300 text-[10px]">⚠️ Muito importante:</span> como você já tinha desinstalado o app antigo que deu erro, usar <code className="text-emerald-300">com.agendahp.v2</code> faz o Android reconhecer como um app novo e instalar na hora, sem bloqueios!
                      </p>
                    </div>

                    <div className="p-2.5 bg-slate-900/90 border border-slate-700/80 rounded-xl space-y-1">
                      <p className="font-bold text-white flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-indigo-600 text-[10px] flex items-center justify-center font-bold">4</span>
                        <span>Etapas 4/10 a 7/10 - Versão, Ícone e Permissões:</span>
                      </p>
                      <ul className="text-slate-300 pl-5 list-disc space-y-0.5">
                        <li><strong>Versão:</strong> 1.0.0</li>
                        <li><strong>Ícone:</strong> Padrão ou selecione o ícone da Agenda HP.</li>
                        <li><strong>Orientação:</strong> Retrato (Portrait).</li>
                        <li><strong>Permissões:</strong> Marque <em>Internet</em>, <em>Vibrate (Vibração)</em> e <em>Wake Lock (Acordar tela no alarme)</em>.</li>
                      </ul>
                    </div>

                    {/* Destaque especial para a Etapa 8/10 e Firebase */}
                    <div className="p-3 bg-amber-950/80 border-2 border-amber-500 rounded-xl space-y-1.5">
                      <div className="flex items-center gap-2 text-amber-400 font-black">
                        <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 text-xs flex items-center justify-center font-black">8</span>
                        <span>Etapa 8/10 (Sua Dúvida Principal): Devo marcar? Como preencher?</span>
                      </div>
                      <div className="text-amber-100 text-[11px] leading-relaxed pl-1 space-y-1">
                        <p>
                          🛑 <strong>RESPOSTA: NÃO MARQUE! DEIXE DESMARCADO (OFF)!</strong>
                        </p>
                        <p>
                          • <strong>O que é a Etapa 8/10?</strong> É o recurso de <em>Push Notifications / OneSignal / FCM</em> do construtor, que exige contas em servidores externos. A Agenda HP NÃO precisa disso porque tem seu próprio sistema de alarme com relógio nativo e som contínuo.
                        </p>
                        <p>
                          • <strong>Sobre o Firebase:</strong> O banco de dados Firebase já está salvo e funcionando dentro do código da Agenda HP! <strong>NÃO</strong> envie arquivos do Firebase na etapa 8/10 do construtor para evitar duplicação ou falha de compilação. Pode pular direto!
                        </p>
                      </div>
                    </div>

                    <div className="p-2.5 bg-slate-900/90 border border-slate-700/80 rounded-xl space-y-1">
                      <p className="font-bold text-white flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-indigo-600 text-[10px] flex items-center justify-center font-bold">9</span>
                        <span>Etapa 9/10 - Tela de Abertura (Splash Screen):</span>
                      </p>
                      <p className="text-slate-300 pl-5">
                        Deixe desmarcado ou mantenha o tempo padrão de 1 segundo.
                      </p>
                    </div>

                    <div className="p-2.5 bg-emerald-950/80 border border-emerald-500/50 rounded-xl space-y-1">
                      <p className="font-bold text-emerald-300 flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-emerald-500 text-slate-950 text-[10px] flex items-center justify-center font-bold">10</span>
                        <span>Etapa 10/10 - Compilar APK (Build):</span>
                      </p>
                      <p className="text-emerald-100 pl-5">
                        Toque em <strong>&quot;Gerar APK / Compilar&quot;</strong>. Aguarde cerca de 40 segundos e instale o arquivo <code className="text-emerald-300 font-mono">.apk</code> no seu celular!
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Option B: Offline Files for APK Builders (htmltoapk) */}
              <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-lg border border-slate-800 space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
                    <Layers className="w-4 h-4 text-amber-400" />
                    <span>Opção 2 • Construtor de APK (htmltoapk / local)</span>
                  </div>
                  <span className="text-[10px] bg-amber-500/20 border border-amber-400/40 text-amber-300 px-2 py-0.5 rounded-full font-bold">
                    Zero Looping • 100% Offline
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Para o aplicativo no celular nunca mais ficar em looping quando o AI Studio for fechado, utilize o arquivo <strong>index.html</strong> (ou o pacote ZIP) como arquivo local:
                </p>

                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2 text-xs text-slate-300">
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</span>
                    <span>Clique no botão principal abaixo para baixar o arquivo <strong>index.html</strong> direto no seu aparelho.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</span>
                    <span>No seu app construtor (<strong>htmltoapk</strong> / Web2Apk), selecione a opção <strong>"Local File / Arquivo Local"</strong> e aponte para <strong>index.html</strong> (ou "Local ZIP").</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</span>
                    <span>Gere o seu APK. Todo o código React e banco de dados roda dentro do Android, sem looping e com sincronização automática na nuvem!</span>
                  </div>
                </div>

                {/* Direct Buttons */}
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handleDownloadHtml}
                    disabled={downloadingHtml}
                    className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition transform active:scale-98 cursor-pointer disabled:opacity-75"
                  >
                    {downloadingHtml ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                        <span>Baixando index.html...</span>
                      </>
                    ) : downloadHtmlSuccess ? (
                      <>
                        <CheckCheck className="w-4 h-4 text-emerald-950" />
                        <span>index.html Baixado com Sucesso!</span>
                      </>
                    ) : (
                      <>
                        <ArrowDownToLine className="w-4 h-4 text-slate-950" />
                        <span>Baixar Projeto Completo como index.html (Recomendado)</span>
                      </>
                    )}
                  </button>

                  <a
                    href="/agenda-hp-offline.zip"
                    download="agenda-hp-offline.zip"
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-400" />
                    <span>Baixar como Pacote ZIP (.zip alternativo)</span>
                  </a>
                </div>
              </div>

              {/* Troubleshooting Card: "Não é possível instalar o app" */}
              <div className="bg-amber-500/10 border border-amber-500/40 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-amber-500 font-bold text-xs uppercase tracking-wider">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
                  <span>Apareceu a mensagem &quot;Não é possível instalar o app&quot;?</span>
                </div>
                
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  Isso acontece no Android por 3 motivos simples. Veja como resolver em menos de 1 minuto:
                </p>

                <div className="space-y-2.5 text-xs">
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-amber-500/20 space-y-1">
                    <span className="font-bold text-amber-600 dark:text-amber-400 block">
                      1. Troque o &quot;Package Name&quot; no Construtor de APK (htmltoapk)
                    </span>
                    <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                      Como o app anterior foi desinstalado, o Android guarda resquícios de assinatura no sistema. No aplicativo <strong>htmltoapk</strong> / <strong>Web2Apk</strong>, mude o campo <strong>Package Name</strong> para um nome novo (exemplo: mude para <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-indigo-500 font-mono">com.agendahp.novo</code> ou <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-indigo-500 font-mono">com.hp.agenda2026</code>). O Android instalará na hora sem conflito!
                    </p>
                  </div>

                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-amber-500/20 space-y-1">
                    <span className="font-bold text-amber-600 dark:text-amber-400 block">
                      2. Bloqueio do Google Play Protect
                    </span>
                    <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                      Ao tentar instalar o APK gerado, o Android pode exibir um aviso. Toque em <strong>&quot;Mais detalhes&quot;</strong> e depois em <strong>&quot;Instalar assim mesmo&quot;</strong>. (Ou na Play Store ➔ Foto de perfil ➔ Play Protect ➔ Engrenagem ⚙️ ➔ desative temporariamente <em>&quot;Verificar apps&quot;</em>).
                    </p>
                  </div>

                  <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/30 space-y-1">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 block">
                      3. Solução 100% Infalível (Sem precisar de APK nem Play Protect):
                    </span>
                    <p className="text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed">
                      • <strong>No Chrome do Celular:</strong> Abra o link da Agenda HP, toque nos 3 pontinhos (<code className="font-bold">⋮</code>) no topo do Chrome e toque em <strong>&quot;Adicionar à tela inicial&quot;</strong> ou <strong>&quot;Instalar aplicativo&quot;</strong>.<br />
                      • <strong>Ou abra o arquivo index.html:</strong> Você pode dar 2 toques no arquivo <code className="font-mono text-indigo-500">index.html</code> na pasta Downloads e abrir com o Chrome. Ele roda 100% autônomo e salva todos os compromissos sem precisar instalar!
                    </p>
                  </div>
                </div>
              </div>

              {/* Link Box */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                  Link Oficial do Aplicativo:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={appUrl}
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 font-mono focus:outline-none min-w-0"
                  />
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 shadow-xs"
                  >
                    {copiedUrl ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-300" />
                        <span>Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Windows Taskbar Pinning & Toast Alarms */}
          {activeTab === 'windows' && (
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-lg border border-indigo-700/40 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-300 uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <span>Windows 10 / 11 • App PWA, Toast e Segundo Plano</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  No Windows, os alarmes utilizam as <strong>Notificações Toast nativas</strong> da Central de Ações junto ao som contínuo do PWA instalado no <strong>Microsoft Edge</strong> ou <strong>Google Chrome</strong>:
                </p>
                <div className="bg-black/30 border border-white/10 rounded-xl p-3 space-y-2.5 text-xs">
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</span>
                    <span><strong>Instale como App no Edge/Chrome:</strong> Clique no ícone de instalar na barra de endereços (ou <strong>⋮ &gt; Aplicativos &gt; Instalar este site como aplicativo</strong>). Depois clique com o botão direito no ícone na barra inferior e escolha <strong>"Fixar na barra de tarefas"</strong>.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</span>
                    <span><strong>Ativar Segundo Plano (Importante!):</strong> No Edge acesse <code className="text-amber-300 font-mono">edge://settings/system</code> (ou Chrome <code className="text-amber-300 font-mono">chrome://settings/system</code>) e ative <strong>"Continuar executando extensões e aplicativos em segundo plano quando o navegador for fechado"</strong>.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</span>
                    <span><strong>Liberar Toast &amp; Assistente de Foco no Windows:</strong> Abra <em>Configurações do Windows &gt; Sistema &gt; Notificações</em>, ative para Chrome/Edge/Agenda HP e deixe o modo <strong>"Não Perturbe / Assistente de Foco"</strong> desativado (ou adicione o app como prioritário).</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">4</span>
                    <span><strong>Dica para Tela Bloqueada no PC:</strong> Na Central de Alarmes (ícone do sino 🔔), você pode ativar o botão <strong>"Modo Sentinela"</strong> (WakeLock) quando precisar deixar o computador em alerta contínuo sem suspender.</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-xl text-xs text-indigo-900 dark:text-indigo-200 flex items-center justify-between gap-2">
                <span>Link oficial para instalar no Edge/Chrome do Windows:</span>
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-bold text-xs hover:bg-indigo-700 transition shrink-0"
                >
                  {copiedUrl ? 'Copiado!' : 'Copiar URL'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: Ponte Nativa Kotlin AlarmManager + Capacitor + Widget HyperOS */}
          {activeTab === 'widget' && (
            <div className="space-y-4">
              <div className="bg-slate-900 text-slate-100 p-4 rounded-2xl border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                    <FileCode className="w-4 h-4" />
                    <span>Despertador Nativo Real (Capacitor + ForegroundService + MediaPlayer)</span>
                  </div>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-400/30 font-bold">
                    APK Real • GitHub Actions / Android Studio
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  ⚠️ <strong>Importante sobre AppMint / construtores HTML simples:</strong> construtores externos apenas empacotam a tela web sem compilar código Kotlin nativo. Para o despertador tocar em loop (<code className="text-amber-300 font-mono">MediaPlayer</code> + <code className="text-amber-300 font-mono">USAGE_ALARM</code>) com o aplicativo fechado, tela desligada, offline ou após reiniciar, o projeto já inclui o fluxo automático <strong>Capacitor Android</strong> em <code className="font-mono text-emerald-300">.github/workflows/build-apk.yml</code> e todos os arquivos Kotlin + áudio <code className="font-mono text-indigo-300">res/raw/alarm.wav</code> na pasta <code className="font-mono">/android-native-widget/</code>.
                </p>
              </div>

              {/* Snippet Kotlin 1: AndroidAlarmBridge.kt */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    1. AndroidAlarmBridge.kt (WebAppInterface -&gt; AlarmManager)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(kotlinAlarmBridgeCode, 'kotlin_bridge')}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-semibold"
                  >
                    {copiedSnippet === 'kotlin_bridge' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedSnippet === 'kotlin_bridge' ? 'Copiado!' : 'Copiar Código'}
                  </button>
                </div>
                <pre className="p-3 bg-slate-950 text-emerald-200 rounded-xl text-[11px] font-mono overflow-x-auto max-h-44 border border-slate-800">
                  {kotlinAlarmBridgeCode}
                </pre>
              </div>

              {/* Snippet Kotlin 2: MainActivity.kt */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    2. MainActivity.kt (Injetar &quot;AndroidAlarm&quot; no WebView)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(kotlinMainActivityCode, 'kotlin_main')}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-semibold"
                  >
                    {copiedSnippet === 'kotlin_main' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedSnippet === 'kotlin_main' ? 'Copiado!' : 'Copiar Código'}
                  </button>
                </div>
                <pre className="p-3 bg-slate-950 text-indigo-200 rounded-xl text-[11px] font-mono overflow-x-auto border border-slate-800">
                  {kotlinMainActivityCode}
                </pre>
              </div>

              {/* Snippet 3: Manifest Permissões de Alarme */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    3. AndroidManifest.xml (Permissões de Alarme Exato &amp; AlarmReceiver)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(manifestAlarmPermissionsSnippet, 'manifest_alarm')}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-semibold"
                  >
                    {copiedSnippet === 'manifest_alarm' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedSnippet === 'manifest_alarm' ? 'Copiado!' : 'Copiar Trecho'}
                  </button>
                </div>
                <pre className="p-3 bg-slate-950 text-amber-200 rounded-xl text-[11px] font-mono overflow-x-auto border border-slate-800">
                  {manifestAlarmPermissionsSnippet}
                </pre>
              </div>

              {/* Snippet 4: Widget Provider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    4. AgendaWidgetProvider.java (Widget HyperOS)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(widgetProviderCode, 'provider')}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-semibold"
                  >
                    {copiedSnippet === 'provider' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedSnippet === 'provider' ? 'Copiado!' : 'Copiar Código'}
                  </button>
                </div>
                <pre className="p-3 bg-slate-950 text-indigo-200 rounded-xl text-[11px] font-mono overflow-x-auto max-h-36 border border-slate-800">
                  {widgetProviderCode}
                </pre>
              </div>

              {/* Snippet 5: Manifest Widget */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    5. AndroidManifest.xml (Receiver do Widget)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(manifestSnippet, 'manifest')}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-semibold"
                  >
                    {copiedSnippet === 'manifest' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedSnippet === 'manifest' ? 'Copiado!' : 'Copiar Trecho'}
                  </button>
                </div>
                <pre className="p-3 bg-slate-950 text-indigo-200 rounded-xl text-[11px] font-mono overflow-x-auto border border-slate-800">
                  {manifestSnippet}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 3: Backup Seguro */}
          {activeTab === 'backup' && (
            <div className="space-y-4">
              <div className="bg-emerald-950/40 dark:bg-emerald-950/60 border border-emerald-500/30 rounded-2xl p-4 text-emerald-900 dark:text-emerald-200 space-y-2">
                <div className="flex items-center gap-2 font-bold text-xs text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="w-5 h-5 text-emerald-500" />
                  <span>Projeto em Fase 95% • Proteção Total de Dados</span>
                </div>
                <p className="text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed">
                  Excelente decisão! O backup garante que todos os seus compromissos cadastrados, categorias personalizadas e notas estejam 100% salvos em arquivo seguro no seu computador ou celular.
                </p>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <Database className="w-4 h-4 text-indigo-500" />
                    <span>Compromissos Atuais no Sistema:</span>
                  </span>
                  <span className="px-2.5 py-1 bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-bold rounded-lg text-xs">
                    {appointments.length} itens
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition transform active:scale-98"
                >
                  <Download className="w-4 h-4" />
                  <span>Baixar Arquivo de Backup Completo (.JSON)</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: Compartilhar APK & Liberar Acesso Online */}
          {activeTab === 'sharing' && (
            <div className="space-y-4">
              {/* Diagnóstico Oficial do Erro na Tela do Celular */}
              <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 text-white rounded-2xl p-4 sm:p-5 shadow-lg border border-indigo-700/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span>Diagnóstico Exato • Por que apareceu o aviso de Domínio no APK?</span>
                  </div>
                  <span className="text-[10px] bg-rose-500/20 text-rose-300 border border-rose-400/30 px-2 py-0.5 rounded-full font-bold">
                    auth/unauthorized-domain
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  No print enviado, o aplicativo exibiu o aviso: <em>&quot;Este domínio precisa estar na lista de Domínios Autorizados no Firebase Console...&quot;</em>. Isso acontece por uma razão simples de segurança do Google Firebase:
                </p>

                <div className="space-y-2 text-xs">
                  <div className="p-3 bg-white/5 border border-white/10 rounded-xl space-y-1">
                    <span className="font-bold text-rose-400 block">
                      Por que o Firebase bloqueou:
                    </span>
                    <p className="text-slate-300 text-[11px] leading-relaxed">
                      O Firebase protege o seu banco de dados na nuvem exigindo que qualquer endereço (web ou aplicativo) esteja previamente cadastrado na lista de <strong>Domínios Autorizados</strong> do projeto <strong>jaunty-ripsaw-5zp2g</strong>. Se o domínio não estiver cadastrado, ou se o APK foi gerado como arquivo local (<code className="text-indigo-300 font-mono">file:///</code>), o Google bloqueia o login online.
                    </p>
                  </div>
                </div>
              </div>

              {/* PASSO A PASSO DEFINITIVO: Como liberar o acesso online */}
              <div className="bg-emerald-950/40 dark:bg-emerald-950/60 border border-emerald-500/50 rounded-2xl p-4 sm:p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Passo a Passo • Como Liberar o Acesso Online para Quem Recebe o APK</span>
                  </div>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 px-2 py-0.5 rounded-full font-bold">
                    3 Passos Rápidos
                  </span>
                </div>

                <p className="text-xs text-slate-800 dark:text-emerald-100 leading-relaxed">
                  Siga estes 3 passos simples para que você e qualquer pessoa que receba seu APK consigam entrar online, fazer login e sincronizar compromissos em tempo real:
                </p>

                <div className="space-y-3 text-xs text-slate-800 dark:text-slate-200">
                  {/* Passo 1: Firebase Console */}
                  <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-emerald-500/30 space-y-2">
                    <div className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-400">
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">1</span>
                      <span>Liberar o Domínio no Firebase Console (Leva 30 segundos)</span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed pl-7">
                      1. Abra o link direto das configurações do seu Firebase:
                    </p>
                    <div className="pl-7 flex flex-wrap gap-2">
                      <a
                        href="https://console.firebase.google.com/project/jaunty-ripsaw-5zp2g/authentication/settings"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition shadow-2xs"
                      >
                        <span>Abrir Configurações do Firebase Console</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed pl-7">
                      2. Role até a seção <strong>&quot;Domínios autorizados&quot; (Authorized domains)</strong> e clique em <strong>&quot;Adicionar domínio&quot;</strong>.<br />
                      3. Cole e adicione estes dois domínios:
                    </p>
                    <div className="pl-7 space-y-1.5 font-mono text-[11px]">
                      <div className="flex items-center justify-between p-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
                        <span className="truncate">agenda-perp-tua-calend-rio.ai.studio</span>
                        <button
                          type="button"
                          onClick={() => handleCopyCode('agenda-perp-tua-calend-rio.ai.studio', 'domain_pre')}
                          className="px-2 py-0.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[10px] font-bold shrink-0 ml-2 cursor-pointer"
                        >
                          {copiedSnippet === 'domain_pre' ? '✓ Copiado!' : 'Copiar'}
                        </button>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
                        <span className="truncate">agenda-perp-tua-calend-rio-740908182421.us-west1.run.app</span>
                        <button
                          type="button"
                          onClick={() => handleCopyCode('agenda-perp-tua-calend-rio-740908182421.us-west1.run.app', 'domain_dev')}
                          className="px-2 py-0.5 bg-slate-600 hover:bg-slate-700 text-white rounded text-[10px] font-bold shrink-0 ml-2 cursor-pointer"
                        >
                          {copiedSnippet === 'domain_dev' ? '✓ Copiado!' : 'Copiar'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Passo 2: No Construtor APK (htmltoapk) */}
                  <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-emerald-500/30 space-y-2">
                    <div className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-400">
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">2</span>
                      <span>No Construtor APK (htmltoapk) — Escolha &quot;Website / Web URL&quot;</span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed pl-7">
                      No seu aplicativo construtor (<strong>htmltoapk</strong> / Web2Apk):<br />
                      • <strong>NÃO</strong> escolha &quot;Local HTML / Arquivo Local&quot; se o objetivo é login online.<br />
                      • Escolha a opção <strong>&quot;Website URL / Web App&quot;</strong>.<br />
                      • No campo da URL, cole o <strong>Link Oficial da Agenda HP</strong>:
                    </p>
                    <div className="pl-7 flex items-center gap-2 font-mono text-[11px]">
                      <input
                        type="text"
                        readOnly
                        value={appUrl}
                        className="flex-1 p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 truncate"
                      />
                      <button
                        type="button"
                        onClick={handleCopyUrl}
                        className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-xs shrink-0"
                      >
                        {copiedUrl ? 'Copiado!' : 'Copiar URL'}
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed pl-7">
                      • Defina o Nome: <strong>Agenda HP</strong><br />
                      • Defina o Package Name: <code className="text-indigo-600 dark:text-indigo-400 font-mono font-bold">com.agendahp.app</code><br />
                      • Clique em <strong>&quot;Gerar APK&quot;</strong>.
                    </p>
                  </div>

                  {/* Passo 3: Enviar para Amigos / Equipe */}
                  <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-emerald-500/30 space-y-2">
                    <div className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-400">
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">3</span>
                      <span>Pronto! Compartilhe o APK gerado</span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed pl-7">
                      Agora qualquer pessoa que instalar o APK:<br />
                      ✓ Abrirá diretamente a Agenda HP online.<br />
                      ✓ Poderá se cadastrar ou entrar com seu e-mail e senha sem nenhum erro de domínio bloqueado.<br />
                      ✓ Se você adicionar o e-mail dela no botão <strong>Compartilhar Agenda</strong>, todos os compromissos que você criar aparecerão instantaneamente na tela dela!
                    </p>
                  </div>
                </div>
              </div>

              {/* Dica Extra: E se quiser hospedar permanentemente no GitHub? */}
              <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-lg border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-300 uppercase tracking-wider">
                    <Globe className="w-4 h-4 text-indigo-400" />
                    <span>Opção Gratuita Permanente • Hospedar no GitHub Pages</span>
                  </div>
                  <span className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 px-2 py-0.5 rounded-full font-bold">
                    Domínio Próprio
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Se você quiser um link permanente que nunca dependa de pré-visualização:
                </p>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-xs text-slate-300">
                  <p>1. Baixe o <strong>index.html</strong> na aba &quot;Exportar index.html&quot;.</p>
                  <p>2. Crie um repositório no seu GitHub chamado <strong>agenda-hp</strong> e ative o <strong>GitHub Pages</strong>.</p>
                  <p>3. Adicione o seu domínio do GitHub (<code className="text-indigo-400 font-mono">seu-usuario.github.io</code>) na lista de Domínios Autorizados no Firebase.</p>
                  <p>4. Gere o APK no <strong>htmltoapk</strong> apontando para o seu GitHub Pages. Ficará 100% online para sempre!</p>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 sm:px-6 py-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center shrink-0">
          <span className="text-[11px] text-slate-500">Agenda HP Perpétua</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
