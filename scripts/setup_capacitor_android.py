#!/usr/bin/env python3
"""
Configura o projeto Android gerado pelo `npx cap add android` no CI / Android Studio:
- Copia todos os módulos Kotlin do despertador nativo (com.agendahp.app)
- Remove MainActivity.java padrão gerado pelo Capacitor para evitar classe duplicada
- Copia res/raw/alarm.wav para reprodução nativa no MediaPlayer (USAGE_ALARM)
- Injeta permissões, AlarmPlaybackService, AlarmReceiver e AlarmBootReceiver no AndroidManifest.xml
- Configura plugin Kotlin + jvmTarget 17 no Gradle para compilação limpa
"""
import re
import shutil
from pathlib import Path


def main() -> None:
    java_dir = Path("android/app/src/main/java/com/agendahp/app")
    raw_dir = Path("android/app/src/main/res/raw")
    src_kotlin_dir = Path("android-native-widget/src/com/agendahp/app")
    src_alarm_wav = Path("android-native-widget/res/raw/alarm.wav")

    java_dir.mkdir(parents=True, exist_ok=True)
    raw_dir.mkdir(parents=True, exist_ok=True)

    # Remove MainActivity.java padrão do Capacitor para não colidir com MainActivity.kt
    default_java_activity = java_dir / "MainActivity.java"
    if default_java_activity.exists():
        default_java_activity.unlink()
        print("Removed default MainActivity.java")

    kotlin_files = [
        "AlarmStorage.kt",
        "AlarmScheduler.kt",
        "AlarmPlaybackService.kt",
        "AlarmReceiver.kt",
        "AlarmBootReceiver.kt",
        "AgendaAlarmPlugin.kt",
        "AndroidAlarmBridge.kt",
        "MainActivity.kt",
    ]
    for name in kotlin_files:
        src = src_kotlin_dir / name
        if not src.exists():
            raise FileNotFoundError(f"Missing Kotlin source file: {src}")
        shutil.copy2(src, java_dir / name)
    print(f"Copied {len(kotlin_files)} Kotlin files to {java_dir}")

    if not src_alarm_wav.exists():
        raise FileNotFoundError(f"Missing alarm audio asset: {src_alarm_wav}")
    shutil.copy2(src_alarm_wav, raw_dir / "alarm.wav")
    print(f"Copied alarm.wav to {raw_dir / 'alarm.wav'}")

    copy_launcher_icons(Path("android-native-widget/res"), Path("android/app/src/main/res"))

    patch_manifest(Path("android/app/src/main/AndroidManifest.xml"))
    patch_root_gradle(Path("android/build.gradle"))
    patch_app_gradle(Path("android/app/build.gradle"))
    print("Android Capacitor native alarm configuration completed successfully.")


def copy_launcher_icons(src_res: Path, dst_res: Path) -> None:
    copied = 0
    for item in src_res.iterdir():
        if item.is_dir() and item.name.startswith("mipmap-"):
            target_dir = dst_res / item.name
            target_dir.mkdir(parents=True, exist_ok=True)
            for asset in item.iterdir():
                if asset.is_file():
                    shutil.copy2(asset, target_dir / asset.name)
                    copied += 1
    bg_xml = src_res / "values" / "ic_launcher_background.xml"
    if bg_xml.exists():
        values_dir = dst_res / "values"
        values_dir.mkdir(parents=True, exist_ok=True)
        shutil.copy2(bg_xml, values_dir / "ic_launcher_background.xml")
        copied += 1
    print(f"Copied {copied} Agenda HP launcher icon assets to {dst_res}")


def patch_manifest(manifest_path: Path) -> None:
    xml = manifest_path.read_text(encoding="utf-8")

    perms = [
        "android.permission.INTERNET",
        "android.permission.VIBRATE",
        "android.permission.WAKE_LOCK",
        "android.permission.RECEIVE_BOOT_COMPLETED",
        "android.permission.POST_NOTIFICATIONS",
        "android.permission.SCHEDULE_EXACT_ALARM",
        "android.permission.USE_EXACT_ALARM",
        "android.permission.USE_FULL_SCREEN_INTENT",
        "android.permission.FOREGROUND_SERVICE",
        "android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK",
        "android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS",
        "com.android.alarm.permission.SET_ALARM",
    ]
    missing_perms = [
        f'    <uses-permission android:name="{p}" />'
        for p in perms
        if p not in xml
    ]
    if missing_perms:
        perm_block = "\n".join(missing_perms) + "\n\n    <application"
        xml = xml.replace("<application", perm_block, 1)

    components_block = """
        <service
            android:name=".AlarmPlaybackService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="mediaPlayback" />

        <receiver
            android:name=".AlarmReceiver"
            android:enabled="true"
            android:exported="false">
            <intent-filter>
                <action android:name="com.agendahp.app.ACTION_TRIGGER_ALARM" />
            </intent-filter>
        </receiver>

        <receiver
            android:name=".AlarmBootReceiver"
            android:enabled="true"
            android:exported="false"
            android:directBootAware="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.LOCKED_BOOT_COMPLETED" />
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
                <action android:name="android.intent.action.TIME_SET" />
                <action android:name="android.intent.action.TIMEZONE_CHANGED" />
            </intent-filter>
        </receiver>
    </application>"""

    if "AlarmPlaybackService" not in xml:
        xml = xml.replace("</application>", components_block, 1)

    manifest_path.write_text(xml, encoding="utf-8")
    print("Patched AndroidManifest.xml")


def patch_root_gradle(root_gradle: Path) -> None:
    txt = root_gradle.read_text(encoding="utf-8")
    if "kotlin-gradle-plugin" not in txt:
        txt = txt.replace(
            "dependencies {",
            "dependencies {\n        classpath 'org.jetbrains.kotlin:kotlin-gradle-plugin:1.9.24'",
            1,
        )
        root_gradle.write_text(txt, encoding="utf-8")
        print("Patched android/build.gradle with kotlin-gradle-plugin")


def patch_app_gradle(app_gradle: Path) -> None:
    txt = app_gradle.read_text(encoding="utf-8")

    if "kotlin-android" not in txt and "org.jetbrains.kotlin.android" not in txt:
        if "apply plugin: 'com.android.application'" in txt:
            txt = txt.replace(
                "apply plugin: 'com.android.application'",
                "apply plugin: 'com.android.application'\napply plugin: 'kotlin-android'",
                1,
            )
        elif 'id "com.android.application"' in txt:
            txt = txt.replace(
                'id "com.android.application"',
                'id "com.android.application"\n    id "org.jetbrains.kotlin.android"',
                1,
            )

    if "kotlinOptions" not in txt:
        # Ensure Java 17 + Kotlin jvmTarget 17 alignment inside android { ... }
        match = re.search(r"android\s*\{", txt)
        if match:
            insert_at = match.end()
            compile_block = ""
            if "compileOptions" not in txt:
                compile_block = """
    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }"""
            jvm_block = compile_block + """
    kotlinOptions {
        jvmTarget = '17'
    }"""
            txt = txt[:insert_at] + jvm_block + txt[insert_at:]

    if "kotlin-stdlib" not in txt and "dependencies {" in txt:
        # Add kotlin-stdlib to app dependencies block (last dependencies block)
        idx = txt.rfind("dependencies {")
        if idx != -1:
            brace_end = idx + len("dependencies {")
            txt = (
                txt[:brace_end]
                + "\n    implementation 'org.jetbrains.kotlin:kotlin-stdlib:1.9.24'"
                + txt[brace_end:]
            )

    app_gradle.write_text(txt, encoding="utf-8")
    print("Patched android/app/build.gradle with kotlin-android and jvmTarget=17")


if __name__ == "__main__":
    main()
