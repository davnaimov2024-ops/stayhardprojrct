# Stay HARD! — Нативный модуль блокировки для Android

Этот документ содержит полный исходный код сервиса блокировки для Android, Capacitor-плагина, манифеста и TypeScript-моста для проекта Stay HARD!.

---

## 1. AppBlockerService.kt
Путь в проекте Android: `android/app/src/main/java/com/stayhard/app/AppBlockerService.kt`

```kotlin
package com.stayhard.app

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.AccessibilityServiceInfo
import android.content.Context
import android.content.Intent
import android.view.accessibility.AccessibilityEvent

class AppBlockerService : AccessibilityService() {

    companion object {
        private const val PREFS_NAME = "stayhard_blocker_prefs"
        private const val KEY_LOCKDOWN = "lockdown_enabled"
        private const val KEY_BLOCKED_PACKAGES = "blocked_packages"

        // Список популярных приложений по умолчанию
        val DEFAULT_BLOCKED_PACKAGES = setOf(
            "com.instagram.android",          // Instagram
            "com.zhiliaoapp.musically",       // TikTok (Global)
            "com.ss.android.ugc.trill",       // TikTok (Asia)
            "com.google.android.youtube",     // YouTube
            "org.telegram.messenger",         // Telegram
            "com.twitter.android",            // X / Twitter
            "com.vkontakte.android"           // VK
        )

        fun updateSettings(context: Context, lockdown: Boolean, packages: Set<String>) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            prefs.edit()
                .putBoolean(KEY_LOCKDOWN, lockdown)
                .putStringSet(KEY_BLOCKED_PACKAGES, packages)
                .apply()
        }

        fun isLockdownActive(context: Context): Boolean {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            return prefs.getBoolean(KEY_LOCKDOWN, true)
        }

        fun getBlockedPackages(context: Context): Set<String> {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            return prefs.getStringSet(KEY_BLOCKED_PACKAGES, DEFAULT_BLOCKED_PACKAGES) ?: DEFAULT_BLOCKED_PACKAGES
        }
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        val info = AccessibilityServiceInfo().apply {
            eventTypes = AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED
            feedbackType = AccessibilityServiceInfo.FEEDBACK_GENERIC
            flags = AccessibilityServiceInfo.FLAG_INCLUDE_NOT_IMPORTANT_VIEWS or
                    AccessibilityServiceInfo.FLAG_RETRIEVE_INTERACTIVE_WINDOWS
            notificationTimeout = 50
        }
        serviceInfo = info
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null || event.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return

        val packageName = event.packageName?.toString() ?: return

        // Никогда не блокируем собственное приложение и системный лаунчер/шторку
        if (packageName == applicationContext.packageName ||
            packageName == "com.android.systemui" ||
            packageName.contains("launcher")
        ) {
            return
        }

        // Если режим жесткой блокировки выключен — пропускаем
        if (!isLockdownActive(applicationContext)) return

        val blockedList = getBlockedPackages(applicationContext)

        // Проверяем, входит ли открытое приложение в список блокировки
        if (blockedList.contains(packageName)) {
            // 1. Мгновенно выбиваем на рабочий стол (закрываем соцсеть)
            performGlobalAction(GLOBAL_ACTION_HOME)

            // 2. Разворачиваем экран Stay HARD с Гоггинсом поверх
            val launchIntent = packageManager.getLaunchIntentForPackage(applicationContext.packageName)?.apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
                putExtra("BLOCKED_PACKAGE", packageName)
                putExtra("TRIGGER_BLOCKER_WARNING", true)
            }
            if (launchIntent != null) {
                startActivity(launchIntent)
            }
        }
    }

    override fun onInterrupt() {
        // Обязательный метод интерфейса AccessibilityService
    }
}
```

---

## 2. BlockerPlugin.kt (Capacitor мост)
Путь в проекте Android: `android/app/src/main/java/com/stayhard/app/BlockerPlugin.kt`

```kotlin
package com.stayhard.app

import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

@CapacitorPlugin(name = "StayHardBlocker")
class BlockerPlugin : Plugin() {

    @PluginMethod
    fun setLockdown(call: PluginCall) {
        val enabled = call.getBoolean("enabled", true) ?: true
        val currentPackages = AppBlockerService.getBlockedPackages(context)
        AppBlockerService.updateSettings(context, enabled, currentPackages)

        val result = JSObject().apply {
            put("lockdown", enabled)
        }
        call.resolve(result)
    }

    @PluginMethod
    fun setBlockedPackages(call: PluginCall) {
        val packagesArray = call.getArray("packages") ?: JSArray()
        val set = mutableSetOf<String>()
        for (i in 0 until packagesArray.length()) {
            set.add(packagesArray.getString(i))
        }

        val lockdown = AppBlockerService.isLockdownActive(context)
        AppBlockerService.updateSettings(context, lockdown, set)

        val result = JSObject().apply {
            put("count", set.size)
        }
        call.resolve(result)
    }

    @PluginMethod
    fun getStatus(call: PluginCall) {
        val lockdown = AppBlockerService.isLockdownActive(context)
        val packages = AppBlockerService.getBlockedPackages(context)

        val jsonArray = JSArray()
        packages.forEach { jsonArray.put(it) }

        val result = JSObject().apply {
            put("lockdown", lockdown)
            put("packages", jsonArray)
        }
        call.resolve(result)
    }
}
```

---

## 3. Регистрация плагина в MainActivity.kt
Путь в проекте Android: `android/app/src/main/java/com/stayhard/app/MainActivity.kt`

```kotlin
package com.stayhard.app

import android.os.Bundle
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(BlockerPlugin::class.java)
        super.onCreate(savedInstanceState)
    }
}
```

---

## 4. Конфигурация службы accessibility_service_config.xml
Путь в проекте Android: `android/app/src/main/res/xml/accessibility_service_config.xml`

```xml
<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:description="@string/accessibility_service_description"
    android:accessibilityEventTypes="typeWindowStateChanged"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:notificationTimeout="50"
    android:canRetrieveWindowContent="true"
    android:accessibilityFlags="flagDefault|flagIncludeNotImportantViews" />
```

---

## 5. AndroidManifest.xml
Путь в проекте Android: `android/app/src/main/AndroidManifest.xml`

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.stayhard.app">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission android:name="android.permission.PACKAGE_USAGE_STATS" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="Stay HARD"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/AppTheme">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:label="Stay HARD"
            android:launchMode="singleTask"
            android:theme="@style/AppTheme.NoActionBarLaunch">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Служба специальных возможностей для перехвата окон -->
        <service
            android:name=".AppBlockerService"
            android:exported="true"
            android:label="Stay HARD Blocker Service"
            android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">
            <intent-filter>
                <action android:name="android.accessibilityservice.AccessibilityService" />
            </intent-filter>
            <meta-data
                android:name="android.accessibilityservice"
                android:resource="@xml/accessibility_service_config" />
        </service>

    </application>
</manifest>
```

---

## 6. TypeScript-мост в React/Stay HARD
Создать файл: `src/lib/native-blocker.ts`

```typescript
import { registerPlugin } from '@capacitor/core';

export interface StayHardBlockerPlugin {
  setLockdown(options: { enabled: boolean }): Promise<{ lockdown: boolean }>;
  setBlockedPackages(options: { packages: string[] }): Promise<{ count: number }>;
  getStatus(): Promise<{ lockdown: boolean; packages: string[] }>;
}

export const StayHardBlocker = registerPlugin<StayHardBlockerPlugin>('StayHardBlocker');

// Функция включения/выключения режима жесткой блокировки
export async function syncLockdownToNative(enabled: boolean) {
  try {
    await StayHardBlocker.setLockdown({ enabled });
  } catch (err) {
    console.log('Native blocker not available in browser mode:', err);
  }
}

// Функция синхронизации пакетов из списка целей Stay HARD
export async function syncBlockedPackagesToNative(packages: string[]) {
  try {
    await StayHardBlocker.setBlockedPackages({ packages });
  } catch (err) {
    console.log('Native blocker not available in browser mode:', err);
  }
}
```

---

## 7. Инструкция по сборке в Android Studio

1. Склонируй свой репозиторий с GitHub:
   ```bash
   git clone <url_репозитория>
   cd <папка_проекта>
   npm install
   ```

2. Установи Capacitor (если еще не установлен):
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap init "Stay HARD" "com.stayhard.app" --web-dir dist
   npx cap add android
   ```

3. Собери веб-бандл и скопируй его в Android:
   ```bash
   npm run build
   npx cap sync android
   ```

4. Скопируй файлы Kotlin и XML в пути, указанные в разделах 1-5 выше.

5. Открой папку `android` в Android Studio:
   - Запусти приложение на телефоне через USB.
   - Зайди в **Настройки телефона -> Спец. возможности (Accessibility)**.
   - Найди и включи **Stay HARD Blocker Service**.
   - Теперь при попытке открыть Instagram, TikTok или YouTube приложение моментально выбивает на домашний экран и открывает экран Stay HARD!
