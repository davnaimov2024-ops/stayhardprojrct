package com.stayhard.app

import android.content.Context
import android.content.SharedPreferences
import java.util.Calendar

/** Persisted training progress and schedule. */
object WorkoutStore {
    const val MIN_HOUR = 6
    const val MAX_HOUR = 22

    enum class Feeling(val levels: Int) { EASY(2), NORMAL(1), HARD(0) }

    private fun prefs(c: Context): SharedPreferences =
        c.applicationContext.getSharedPreferences("stayhard_workout", Context.MODE_PRIVATE)

    // ---- schedule ----

    /** Calendar.DAY_OF_WEEK values; Monday, Wednesday and Friday by default. */
    fun days(c: Context): Set<Int> {
        val raw = prefs(c).getString("days", null)
            ?: return setOf(Calendar.MONDAY, Calendar.WEDNESDAY, Calendar.FRIDAY)
        return raw.split(',').mapNotNull { it.toIntOrNull() }.toSet()
    }

    fun toggleDay(c: Context, day: Int) {
        val now = days(c)
        val next = if (day in now) now - day else now + day
        prefs(c).edit().putString("days", next.sorted().joinToString(",")).apply()
    }

    fun hour(c: Context): Int = prefs(c).getInt("hour", 18)
    fun setHour(c: Context, h: Int) =
        prefs(c).edit().putInt("hour", h.coerceIn(MIN_HOUR, MAX_HOUR)).apply()

    // ---- progress ----

    fun nextIndex(c: Context): Int = prefs(c).getInt("next", 0)
    fun level(c: Context, index: Int): Int = prefs(c).getInt("level_$index", 0)
    fun current(c: Context): Workout = nextIndex(c).let { Program.workout(it, level(c, it)) }
    fun doneToday(c: Context): Boolean = prefs(c).getString("last_done", null) == Store.today()
    fun total(c: Context): Int = prefs(c).getInt("total", 0)

    /** Sets ticked off today, so closing the screen mid-workout loses nothing. */
    fun ticks(c: Context, size: Int): IntArray {
        val parts = (prefs(c).getString("ticks", null) ?: "").split('|')
        if (parts.size != 2 || parts[0] != Store.today()) return IntArray(size)
        val saved = parts[1].split(',').mapNotNull { it.toIntOrNull() }
        return if (saved.size == size) saved.toIntArray() else IntArray(size)
    }

    /** At least one set is ticked off today. */
    fun startedToday(c: Context): Boolean = ticks(c, current(c).exercises.size).sum() > 0

    fun saveTicks(c: Context, ticks: IntArray) =
        prefs(c).edit().putString("ticks", Store.today() + "|" + ticks.joinToString(",")).apply()

    fun finish(c: Context, feeling: Feeling) {
        if (doneToday(c)) return
        val i = nextIndex(c)
        prefs(c).edit()
            .putInt("level_$i", level(c, i) + feeling.levels)
            .putInt("next", (i + 1) % Program.COUNT)
            .putInt("total", total(c) + 1)
            .putString("last_done", Store.today())
            .remove("ticks")
            .apply()
    }

    // ---- reminders already shown, so alarm and service never double up ----

    /** True exactly once per day and reminder number. */
    fun claimNag(c: Context, nag: Int): Boolean {
        val key = "${Store.today()}#$nag"
        if (prefs(c).getString("last_nag", null) == key) return false
        prefs(c).edit().putString("last_nag", key).apply()
        return true
    }

    fun askedPermission(c: Context) = prefs(c).getBoolean("asked_notify", false)
    fun markAskedPermission(c: Context) = prefs(c).edit().putBoolean("asked_notify", true).apply()
}
