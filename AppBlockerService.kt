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
