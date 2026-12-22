package com.stayhard.app

import android.accessibilityservice.AccessibilityService
import android.app.KeyguardManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.os.SystemClock
import android.provider.Settings
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.Toast

/**
 * The real blocker. Android keeps an enabled accessibility service running in
 * the background, so once a second it checks which app is in front, adds that
 * second to the app's daily usage and throws you out when a rule is broken.
 */
class BlockerService : AccessibilityService() {

    companion object {
        const val YOUTUBE = "com.google.android.youtube"
        const val INSTAGRAM = "com.instagram.android"

        // View ids that only exist inside the full-screen Shorts / Reels players.
        // They come from the apps' own layouts and can change with their updates.
        private val SHORTS_IDS = listOf(
            "$YOUTUBE:id/reel_recycler",
            "$YOUTUBE:id/reel_player_page_container",
            "$YOUTUBE:id/reel_watch_player",
        )
        // Search apps that are not browsers but take typed queries.
        private val SEARCH_APPS = setOf(
            "com.google.android.googlequicksearchbox",
            "ru.yandex.searchplugin",
            "com.yandex.searchapp",
        )

        private val BAR_HINTS = listOf("url", "address", "omnibar", "location", "search")

        private val REELS_IDS = listOf(
            "$INSTAGRAM:id/clips_viewer_view_pager",
            "$INSTAGRAM:id/clips_viewer_container",
        )

        fun isEnabled(c: Context): Boolean {
            val me = ComponentName(c, BlockerService::class.java)
            val raw = Settings.Secure.getString(
                c.contentResolver,
                Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES,
            ) ?: return false
            return raw.split(':').any { ComponentName.unflattenFromString(it) == me }
        }
    }

    private val handler = Handler(Looper.getMainLooper())
    private var browsers: Set<String> = emptySet()
    private var browsersAt = 0L
    private var lastAdultAt = 0L
    private var lastTick = 0L
    private var lastReminderAt = 0L
    private var lastBlockAt = 0L
    private var lastBackAt = 0L

    private val tick = object : Runnable {
        override fun run() {
            val now = SystemClock.elapsedRealtime()
            // Cap the step so a stalled handler can never add a big jump.
            val dt = if (lastTick == 0L) 0L else (now - lastTick).coerceIn(0L, 3_000L)
            lastTick = now
            safeCheck(dt)
            if (now - lastReminderAt >= 60_000L) {
                lastReminderAt = now
                try {
                    Reminder.check(this@BlockerService)
                } catch (e: Exception) {
                    // Reminders must never stop the blocker.
                }
            }
            handler.postDelayed(this, 1_000L)
        }
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        Store.ensureFirstRun(this)
        handler.removeCallbacks(tick)
        lastTick = 0L
        handler.post(tick)
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        when (event?.eventType) {
            // React instantly when a window opens instead of waiting for the tick.
            AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED -> safeCheck(0L)
            // Catch an adult search while it is being typed, before it is sent.
            AccessibilityEvent.TYPE_VIEW_TEXT_CHANGED -> try {
                checkTyped(event)
            } catch (e: Exception) {
                // Never let one bad event kill the service.
            }
        }
    }

    private fun checkTyped(event: AccessibilityEvent) {
        if (!Store.protection(this) || !Store.adultFilter(this)) return
        val pkg = event.packageName?.toString() ?: return
        if (pkg !in searchPackages()) return
        val typed = event.text.joinToString(" ")
        if (AdultFilter.matches(typed)) blockAdult(pkg)
    }

    override fun onInterrupt() {}

    override fun onDestroy() {
        handler.removeCallbacks(tick)
        super.onDestroy()
    }

    private fun safeCheck(dtMs: Long) {
        try {
            check(dtMs)
        } catch (e: Exception) {
            // Never let one bad frame kill the service.
        }
    }

    private fun check(dtMs: Long) {
        if (!Store.protection(this)) return
        val power = getSystemService(PowerManager::class.java)
        if (power != null && !power.isInteractive) return
        val keyguard = getSystemService(KeyguardManager::class.java)
        if (keyguard != null && keyguard.isKeyguardLocked) return

        val root = rootInActiveWindow ?: return
        val pkg = root.packageName?.toString() ?: return
        if (pkg == packageName) return

        if (Store.adultFilter(this) && pkg in searchPackages() && showsAdult(root)) {
            blockAdult(pkg)
            return
        }

        val target = Store.targets(this).firstOrNull { it.enabled && it.pkg == pkg }
        if (target != null) {
            if (Store.isNight(this)) {
                block(target, BlockActivity.REASON_NIGHT)
                return
            }
            if (target.limitMin <= 0) {
                block(target, BlockActivity.REASON_FULL)
                return
            }
            val used = if (dtMs > 0) Store.addUsageMs(this, pkg, dtMs) else Store.usageMs(this, pkg)
            if (used >= target.limitMin * 60_000L) {
                block(target, BlockActivity.REASON_LIMIT)
                return
            }
        }

        if (pkg == YOUTUBE && Store.blockShorts(this) && hasVisible(root, SHORTS_IDS)) {
            kickOut("Shorts")
        } else if (pkg == INSTAGRAM && Store.blockReels(this) && hasVisible(root, REELS_IDS)) {
            kickOut("Reels")
        }
    }

    private fun hasVisible(root: AccessibilityNodeInfo, ids: List<String>): Boolean =
        ids.any { id -> root.findAccessibilityNodeInfosByViewId(id).any { it.isVisibleToUser } }

    /** Leaves the Shorts/Reels player but keeps the rest of the app usable. */
    private fun kickOut(what: String) {
        val now = SystemClock.elapsedRealtime()
        if (now - lastBackAt < 1_200L) return
        lastBackAt = now
        performGlobalAction(GLOBAL_ACTION_BACK)
        Toast.makeText(this, Coach.shorts(what), Toast.LENGTH_SHORT).show()
    }

    /** Browsers plus search apps, the places where an adult search can start. */
    private fun searchPackages(): Set<String> = browserPackages() + SEARCH_APPS

    /** Every installed app that opens ordinary web links, refreshed every 10 minutes. */
    private fun browserPackages(): Set<String> {
        val now = SystemClock.elapsedRealtime()
        if (browsers.isNotEmpty() && now - browsersAt < 600_000L) return browsers
        val view = Intent(Intent.ACTION_VIEW, Uri.parse("https://example.com/"))
            .addCategory(Intent.CATEGORY_BROWSABLE)
        browsers = packageManager.queryIntentActivities(view, PackageManager.MATCH_ALL)
            .map { it.activityInfo.packageName }
            .filter { it != packageName }
            .toSet()
        browsersAt = now
        return browsers
    }

    /**
     * Looks at the browser's address bar and search fields: views whose id
     * mentions url/address/omnibar/location/search, plus any text input.
     * Breadth-first with a cap, since the toolbar sits near the top of the tree.
     */
    private fun showsAdult(root: AccessibilityNodeInfo): Boolean {
        val queue = ArrayDeque<AccessibilityNodeInfo>()
        queue.add(root)
        var seen = 0
        while (queue.isNotEmpty() && seen < 800) {
            val node = queue.removeFirst()
            seen++
            val id = node.viewIdResourceName?.lowercase() ?: ""
            val cls = node.className?.toString() ?: ""
            val isBar = cls.contains("EditText") || BAR_HINTS.any { id.contains(it) }
            if (isBar) {
                val text = node.text?.toString()
                if (text != null && AdultFilter.matches(text)) return true
            }
            // A web page exposes its <title> here; for a search it holds the query.
            if (cls.contains("WebView")) {
                val title = (node.text ?: node.contentDescription)?.toString()
                if (title != null && AdultFilter.matches(title)) return true
            }
            for (i in 0 until node.childCount) node.getChild(i)?.let { queue.add(it) }
        }
        return false
    }

    /**
     * Replaces the page with a clean one in the same browser, so reopening the
     * browser does not land on the same page again, then shows the stop screen.
     */
    private fun blockAdult(browser: String) {
        val now = SystemClock.elapsedRealtime()
        if (now - lastAdultAt < 2_500L) return
        lastAdultAt = now
        Store.countAdultBlock(this)
        performGlobalAction(GLOBAL_ACTION_BACK)
        try {
            startActivity(
                Intent(Intent.ACTION_VIEW, Uri.parse("https://www.google.com/"))
                    .setPackage(browser)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            )
        } catch (e: Exception) {
            performGlobalAction(GLOBAL_ACTION_HOME)
        }
        handler.postDelayed({
            startActivity(
                Intent(this, BlockActivity::class.java)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                    .putExtra(BlockActivity.EXTRA_NAME, "браузер")
                    .putExtra(BlockActivity.EXTRA_REASON, BlockActivity.REASON_ADULT)
            )
        }, 400L)
    }

    private fun block(target: Target, reason: String) {
        val now = SystemClock.elapsedRealtime()
        if (now - lastBlockAt < 1_500L) return
        lastBlockAt = now
        performGlobalAction(GLOBAL_ACTION_HOME)
        val intent = Intent(this, BlockActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            .putExtra(BlockActivity.EXTRA_NAME, target.name)
            .putExtra(BlockActivity.EXTRA_REASON, reason)
        startActivity(intent)
    }
}
