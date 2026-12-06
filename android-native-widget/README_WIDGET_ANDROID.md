# 📱 Ponte Nativa de Alarmes (Kotlin AlarmManager) & Widget HyperOS — Agenda HP

Este diretório contém todos os arquivos nativos para integrar **Alarmes Reais com Tela Apagada (`AlarmManager`)** e o **Widget Nativo** no Android (Xiaomi HyperOS / MIUI / Samsung / Motorola) via Android Studio ou Capacitor.

---

## 📂 Estrutura de Arquivos Criados:

### A. Ponte Nativa de Alarmes (Acorda a CPU com Tela Apagada & Offline)
1. **`src/com/agendahp/app/AndroidAlarmBridge.kt`**
   - Interface JavaScript exposta como `"AndroidAlarm"` para o WebView (`window.AndroidAlarm.setSystemAlarm(timeInMillis, message)` / `setExactAlarm(...)` / `cancelSystemAlarm(...)`).
   - Agenda diretamente no `AlarmManager.setAlarmClock(...)` com prioridade máxima para ignorar o modo Doze.

2. **`src/com/agendahp/app/AlarmReceiver.kt`**
   - `BroadcastReceiver` que adquire `PowerManager.WakeLock` de 15s, configura `NotificationChannel` com `IMPORTANCE_HIGH` e `RingtoneManager.TYPE_ALARM`, vibra e dispara `setFullScreenIntent` mesmo com o app fechado.

3. **`src/com/agendahp/app/MainActivity.kt`**
   - Exemplo pronto conectando `webView.addJavascriptInterface(AndroidAlarmBridge(this), "AndroidAlarm")` e solicitando `POST_NOTIFICATIONS` no Android 13+.

### B. Widget Nativo HyperOS
4. **`res/xml/agenda_widget_info.xml`**, **`res/layout/agenda_widget_layout.xml`**, **`res/drawable/widget_bg.xml`**
   - Layout visual e configuração do widget 4x2 para a tela inicial.
5. **`src/com/agendahp/app/AgendaWidgetProvider.java`**
   - Provedor nativo do widget conectado ao aplicativo.
6. **`AndroidManifest_widget_snippet.xml`**
   - Permissões (`SCHEDULE_EXACT_ALARM`, `USE_EXACT_ALARM`, `WAKE_LOCK`, `POST_NOTIFICATIONS`, `VIBRATE`, `USE_FULL_SCREEN_INTENT`) e tags `<receiver>` de `AlarmReceiver` e `AgendaWidgetProvider`.

---

## 🛠️ Como Aplicar no seu Projeto Android Studio (APK):

1. Copie `AndroidAlarmBridge.kt`, `AlarmReceiver.kt`, `AgendaWidgetProvider.java` (e adapte `MainActivity.kt`) para `app/src/main/java/com/agendahp/app/`.
2. Copie os XMLs de `res/xml/`, `res/layout/` e `res/drawable/` para `app/src/main/res/`.
3. Cole as permissões e `<receiver>` do arquivo `AndroidManifest_widget_snippet.xml` no seu `AndroidManifest.xml`.
4. Compile o APK (`./gradlew assembleDebug` ou via Android Studio). A Agenda HP detectará automaticamente a ponte `window.AndroidAlarm` no card de diagnóstico!
5. *(Alternativa Capacitor)*: Se você empacotar com Capacitor e o plugin `@capacitor/local-notifications`, a Agenda HP também detecta `window.Capacitor.Plugins.LocalNotifications` e cria o canal `agenda_hp_alarm_channel` automaticamente.

---

## 📲 Como Ativar o Widget na Tela Inicial do HyperOS:
1. Pressione e segure o dedo em uma área vazia da tela inicial do seu celular.
2. Toque em **Widgets** (ou no ícone **+**).
3. Procure por **Agenda HP** e arraste para a sua tela inicial!

