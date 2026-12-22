package com.stayhard.app

import java.util.Calendar

/** [amount] is reps, or seconds to hold when [timed]. */
data class Exercise(
    val name: String,
    val sets: Int,
    val amount: Int,
    val timed: Boolean,
    val restSec: Int,
    val hint: String,
)

data class Workout(val title: String, val exercises: List<Exercise>) {
    val totalSets: Int get() = exercises.sumOf { it.sets }
}

/**
 * The training plan and the reminder calendar. Pure logic without Android
 * classes so it can be unit-tested.
 *
 * Three workouts rotate: push, pull, full body. Each has its own level that
 * grows only when the last session did not feel hard, so load follows the
 * person rather than the calendar.
 */
object Program {
    const val COUNT = 3

    /** Reminders go out at the chosen time, then again until the work is done. */
    val NAG_MINUTES = listOf(0, 30, 60)
    private const val NAG_WINDOW_MS = 30 * 60_000L

    fun workout(index: Int, level: Int): Workout {
        val l = level.coerceAtLeast(0)
        val pushUps = Exercise(
            "Отжимания", 3, (12 + 2 * l).coerceAtMost(40), false, 90,
            "Тело прямое, грудь почти до пола. Тяжело — делай с колен.",
        )
        return when (Math.floorMod(index, COUNT)) {
            0 -> Workout(
                "Грудь и плечи",
                listOf(
                    pushUps,
                    Exercise(
                        "Отжимания уголком", 3, (6 + l).coerceAtMost(15), false, 90,
                        "Таз вверх, голова идёт к полу между рук. Это плечи.",
                    ),
                    Exercise(
                        "Планка", 3, (20 + 5 * l).coerceAtMost(90), true, 60,
                        "Живот напряжён, поясница не провисает.",
                    ),
                ),
            )
            1 -> Workout(
                "Спина",
                listOf(
                    Exercise(
                        "Подтягивания", 4, (3 + l / 2).coerceAtMost(10), false, 120,
                        "Без рывков. Не выходит чисто — запрыгни и опускайся 3–5 секунд.",
                    ),
                    Exercise(
                        "Тяга рюкзака к поясу", 3, (12 + l).coerceAtMost(20), false, 90,
                        "Наклонись, спина прямая, локти назад. Легко — догрузи книгами.",
                    ),
                    Exercise(
                        "Планка", 3, (20 + 5 * l).coerceAtMost(90), true, 60,
                        "Живот напряжён, поясница не провисает.",
                    ),
                ),
            )
            else -> Workout(
                "Всё тело",
                listOf(
                    pushUps,
                    Exercise(
                        "Подтягивания", 3, (3 + l / 2).coerceAtMost(10), false, 120,
                        "Без рывков. Не выходит чисто — запрыгни и опускайся 3–5 секунд.",
                    ),
                    Exercise(
                        "Приседания", 3, (15 + 2 * l).coerceAtMost(40), false, 90,
                        "Пятки на полу, колени по направлению носков.",
                    ),
                ),
            )
        }
    }

    private fun slot(day: Calendar, hour: Int, nag: Int): Long =
        (day.clone() as Calendar).apply {
            set(Calendar.HOUR_OF_DAY, hour)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
            add(Calendar.MINUTE, NAG_MINUTES[nag])
        }.timeInMillis

    private fun calendar(ms: Long) = Calendar.getInstance().apply { timeInMillis = ms }

    fun isTrainingDay(days: Set<Int>, now: Long): Boolean =
        calendar(now).get(Calendar.DAY_OF_WEEK) in days

    /** Which reminder is due right now (0..2), or null when it is quiet time. */
    fun dueNag(days: Set<Int>, hour: Int, doneToday: Boolean, now: Long): Int? {
        if (doneToday || !isTrainingDay(days, now)) return null
        val today = calendar(now)
        return NAG_MINUTES.indices.lastOrNull { now - slot(today, hour, it) in 0 until NAG_WINDOW_MS }
    }

    /** When to wake up next, or null when no training days are chosen. */
    fun nextNagAt(days: Set<Int>, hour: Int, doneToday: Boolean, now: Long): Long? {
        for (offset in 0..7) {
            if (offset == 0 && doneToday) continue
            val day = calendar(now).apply { add(Calendar.DAY_OF_YEAR, offset) }
            if (day.get(Calendar.DAY_OF_WEEK) !in days) continue
            NAG_MINUTES.indices.map { slot(day, hour, it) }.firstOrNull { it > now }?.let { return it }
        }
        return null
    }
}
