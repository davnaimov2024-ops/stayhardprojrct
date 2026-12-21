package com.stayhard.app

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

/** One app under control. limitMin == 0 means the app is blocked completely. */
data class Target(val pkg: String, val name: String, val limitMin: Int, val enabled: Boolean)

/** State of the settings lock that guards every change that loosens the rules. */
sealed class LockState {
    object Locked : LockState()
    data class Waiting(val msLeft: Long) : LockState()
    data class Open(val msLeft: Long) : LockState()
}

/**
 * All persisted state. Lives in SharedPreferences, which the service and the
 * activities share in memory inside one process, so reads are always fresh.
 */
object Store {
    private const val PREFS = "stayhard"

    /** How long you must wait before you may loosen the rules. */
    const val UNLOCK_WAIT_MS = 5 * 60_000L

    /** How long the settings stay open once the wait is over. */
    const val UNLOCK_WINDOW_MS = 10 * 60_000L

    /** Settings are open right after install so the first setup needs no wait. */
    private const val FIRST_RUN_WINDOW_MS = 30 * 60_000L

    val LIMIT_STEPS = listOf(0, 5, 10, 15, 20, 30, 45, 60, 90, 120, 180)

    val DEFAULT_TARGETS = listOf(
        Target("com.zhiliaoapp.musically", "TikTok", 15, true),
        Target("com.ss.android.ugc.trill", "TikTok (Азия)", 15, true),
        Target("com.instagram.android", "Instagram", 30, true),
        Target("com.google.android.youtube", "YouTube", 45, true),
        Target("com.twitter.android", "X / Twitter", 20, true),
    )

    private fun prefs(c: Context): SharedPreferences =
        c.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun ensureFirstRun(c: Context) {
        val p = prefs(c)
        if (!p.getBoolean("setup_done", false)) {
            p.edit()
                .putBoolean("setup_done", true)
                .putLong("unlock_until", System.currentTimeMillis() + FIRST_RUN_WINDOW_MS)
                .apply()
        }
    }

    // ---- targets ----

    fun targets(c: Context): List<Target> {
        val raw = prefs(c).getString("targets", null) ?: return DEFAULT_TARGETS
        return try {
            val arr = JSONArray(raw)
            (0 until arr.length()).map { i ->
                val o = arr.getJSONObject(i)
                Target(
                    o.getString("pkg"),
                    o.getString("name"),
                    o.getInt("limit"),
                    o.getBoolean("enabled"),
                )
            }
        } catch (e: Exception) {
            DEFAULT_TARGETS
        }
    }

    fun saveTargets(c: Context, list: List<Target>) {
        val arr = JSONArray()
        list.forEach {
            arr.put(
                JSONObject()
                    .put("pkg", it.pkg)
                    .put("name", it.name)
                    .put("limit", it.limitMin)
                    .put("enabled", it.enabled)
            )
        }
        prefs(c).edit().putString("targets", arr.toString()).apply()
    }

    fun updateTarget(c: Context, pkg: String, change: (Target) -> Target) {
        saveTargets(c, targets(c).map { if (it.pkg == pkg) change(it) else it })
    }

    // ---- usage, counted per calendar day ----

    private fun today(): String = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())

    private fun rollDay(p: SharedPreferences) {
        val day = today()
        if (p.getString("usage_day", null) == day) return
        val e = p.edit()
        p.all.keys.filter { it.startsWith("u_") }.forEach { e.remove(it) }
        e.putString("usage_day", day).apply()
    }

    fun usageMs(c: Context, pkg: String): Long {
        val p = prefs(c)
        rollDay(p)
        return p.getLong("u_$pkg", 0L)
    }

    fun addUsageMs(c: Context, pkg: String, ms: Long): Long {
        val p = prefs(c)
        rollDay(p)
        val total = p.getLong("u_$pkg", 0L) + ms
        p.edit().putLong("u_$pkg", total).apply()
        return total
    }

    // ---- switches ----

    fun protection(c: Context) = prefs(c).getBoolean("protection", true)
    fun setProtection(c: Context, v: Boolean) = prefs(c).edit().putBoolean("protection", v).apply()

    fun blockShorts(c: Context) = prefs(c).getBoolean("block_shorts", true)
    fun setBlockShorts(c: Context, v: Boolean) = prefs(c).edit().putBoolean("block_shorts", v).apply()

    fun blockReels(c: Context) = prefs(c).getBoolean("block_reels", true)
    fun setBlockReels(c: Context, v: Boolean) = prefs(c).edit().putBoolean("block_reels", v).apply()

    fun adultFilter(c: Context) = prefs(c).getBoolean("adult_filter", true)
    fun setAdultFilter(c: Context, v: Boolean) = prefs(c).edit().putBoolean("adult_filter", v).apply()

    /** Blocked adult attempts today; the "u_" prefix makes it reset at midnight. */
    fun adultBlocksToday(c: Context): Long {
        val p = prefs(c)
        rollDay(p)
        return p.getLong("u_adult_blocks", 0L)
    }

    fun countAdultBlock(c: Context) {
        val p = prefs(c)
        rollDay(p)
        p.edit().putLong("u_adult_blocks", p.getLong("u_adult_blocks", 0L) + 1).apply()
    }

    fun nightEnabled(c: Context) = prefs(c).getBoolean("night", true)
    fun setNightEnabled(c: Context, v: Boolean) = prefs(c).edit().putBoolean("night", v).apply()

    fun nightStart(c: Context) = prefs(c).getInt("night_start", 23)
    fun nightEnd(c: Context) = prefs(c).getInt("night_end", 7)
    fun setNightHours(c: Context, start: Int, end: Int) =
        prefs(c).edit().putInt("night_start", start).putInt("night_end", end).apply()

    fun isNight(c: Context): Boolean {
        if (!nightEnabled(c)) return false
        val h = Calendar.getInstance().get(Calendar.HOUR_OF_DAY)
        val s = nightStart(c)
        val e = nightEnd(c)
        return when {
            s == e -> false
            s < e -> h in s until e
            else -> h >= s || h < e
        }
    }

    // ---- settings lock ----

    fun lockState(c: Context): LockState {
        val p = prefs(c)
        val now = System.currentTimeMillis()
        val until = p.getLong("unlock_until", 0L)
        if (until > now) return LockState.Open(until - now)
        val requested = p.getLong("unlock_requested", 0L)
        if (requested > 0L) {
            val readyAt = requested + UNLOCK_WAIT_MS
            if (now < readyAt) return LockState.Waiting(readyAt - now)
            // Wait is over: open the window once, then forget the request.
            p.edit()
                .putLong("unlock_until", readyAt + UNLOCK_WINDOW_MS)
                .putLong("unlock_requested", 0L)
                .apply()
            return lockState(c)
        }
        return LockState.Locked
    }

    fun isOpen(c: Context) = lockState(c) is LockState.Open

    fun requestUnlock(c: Context) {
        prefs(c).edit().putLong("unlock_requested", System.currentTimeMillis()).apply()
    }

    fun lockNow(c: Context) {
        prefs(c).edit().putLong("unlock_until", 0L).putLong("unlock_requested", 0L).apply()
    }

    // ---- helpers ----

    /** Milliseconds until the next local midnight, when daily limits reset. */
    fun msUntilMidnight(): Long {
        val cal = Calendar.getInstance()
        cal.add(Calendar.DAY_OF_YEAR, 1)
        cal.set(Calendar.HOUR_OF_DAY, 0)
        cal.set(Calendar.MINUTE, 0)
        cal.set(Calendar.SECOND, 0)
        cal.set(Calendar.MILLISECOND, 0)
        return cal.timeInMillis - System.currentTimeMillis()
    }

    /** Milliseconds until night mode ends. */
    fun msUntilNightEnd(c: Context): Long {
        val cal = Calendar.getInstance()
        val end = nightEnd(c)
        if (cal.get(Calendar.HOUR_OF_DAY) >= end) cal.add(Calendar.DAY_OF_YEAR, 1)
        cal.set(Calendar.HOUR_OF_DAY, end)
        cal.set(Calendar.MINUTE, 0)
        cal.set(Calendar.SECOND, 0)
        cal.set(Calendar.MILLISECOND, 0)
        return cal.timeInMillis - System.currentTimeMillis()
    }

    fun formatDuration(ms: Long): String {
        val total = (ms / 1000).coerceAtLeast(0)
        val h = total / 3600
        val m = (total % 3600) / 60
        val s = total % 60
        return if (h > 0) String.format(Locale.US, "%d:%02d:%02d", h, m, s)
        else String.format(Locale.US, "%d:%02d", m, s)
    }
}
