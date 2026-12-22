package com.stayhard.app

import android.app.Activity
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.os.VibrationEffect
import android.os.Vibrator
import android.view.Gravity
import android.view.WindowManager
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView

/** Walks through today's workout one set at a time and counts the rest. */
class WorkoutActivity : Activity() {

    private enum class Phase { WORK, HOLD, REST, FEELING, DONE }

    private val handler = Handler(Looper.getMainLooper())
    private lateinit var workout: Workout
    private lateinit var ticks: IntArray
    private lateinit var content: LinearLayout
    private lateinit var scroll: ScrollView
    private var phase = Phase.WORK
    private var endsAt = 0L
    private var clock: TextView? = null
    private var praise = ""

    private val ticker = object : Runnable {
        override fun run() {
            if (phase != Phase.HOLD && phase != Phase.REST) return
            val left = endsAt - SystemClock.elapsedRealtime()
            if (left <= 0L) {
                buzz()
                if (phase == Phase.HOLD) completeSet() else show(Phase.WORK)
                return
            }
            clock?.text = Store.formatDuration(left + 999L)
            handler.postDelayed(this, 200L)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        window.statusBarColor = Palette.BG
        window.navigationBarColor = Palette.BG
        content = vbox().apply { setPadding(dp(16), dp(24), dp(16), dp(32)) }
        scroll = ScrollView(this).apply {
            setBackgroundColor(Palette.BG)
            isFillViewport = true
            addView(content)
        }
        setContentView(scroll)
        Reminder.clear(this)
        load()
    }

    override fun onResume() {
        super.onResume()
        // The screen may have been left open since yesterday.
        if (phase == Phase.DONE && !WorkoutStore.doneToday(this)) load()
        handler.removeCallbacks(ticker)
        handler.post(ticker)
    }

    override fun onPause() {
        handler.removeCallbacks(ticker)
        super.onPause()
    }

    private fun load() {
        workout = WorkoutStore.current(this)
        ticks = WorkoutStore.ticks(this, workout.exercises.size)
        praise = Coach.praise()
        show(
            when {
                WorkoutStore.doneToday(this) -> Phase.DONE
                currentIndex() < 0 -> Phase.FEELING
                else -> Phase.WORK
            }
        )
    }

    /** First exercise with sets left, or -1 when everything is done. */
    private fun currentIndex() = workout.exercises.indices.firstOrNull { ticks[it] < workout.exercises[it].sets } ?: -1

    private fun completeSet() {
        val i = currentIndex()
        if (i < 0) return
        ticks[i]++
        WorkoutStore.saveTicks(this, ticks)
        if (currentIndex() < 0) show(Phase.FEELING)
        else startTimer(Phase.REST, workout.exercises[i].restSec)
    }

    private fun startTimer(next: Phase, seconds: Int) {
        endsAt = SystemClock.elapsedRealtime() + seconds * 1000L
        show(next)
        handler.removeCallbacks(ticker)
        handler.post(ticker)
    }

    private fun show(next: Phase) {
        phase = next
        clock = null
        content.removeAllViews()
        when (next) {
            Phase.WORK, Phase.HOLD, Phase.REST -> renderWork()
            Phase.FEELING -> renderFeeling()
            Phase.DONE -> renderDone()
        }
        scroll.scrollTo(0, 0)
    }

    private fun centered(s: String, size: Float, color: Int = Palette.TEXT, bold: Boolean = false) =
        label(s, size, color, bold).apply { gravity = Gravity.CENTER }

    private fun renderWork() {
        val i = currentIndex()
        val e = workout.exercises[i]
        content.addView(label(workout.title.uppercase(), 30f, Palette.RED, bold = true))
        content.addView(label("Подходов сделано: ${ticks.sum()} из ${workout.totalSets}", 14f, Palette.MUTED))
        content.addView(bar(ticks.sum() * 100 / workout.totalSets, Palette.RED))
        content.addView(gap(16))

        val card = card(Palette.RED)
        when (phase) {
            Phase.REST -> {
                card.addView(centered("ОТДЫХ", 20f, Palette.MUTED, bold = true))
                clock = centered("", 64f, Palette.GREEN, bold = true).also { card.addView(it) }
                card.addView(centered("Дальше: ${e.name}, подход ${ticks[i] + 1} из ${e.sets}", 16f))
                card.addView(gap(8))
                card.addView(button("Хватит отдыхать, погнали!") { show(Phase.WORK) })
            }
            Phase.HOLD -> {
                card.addView(centered("ДЕРЖИ!", 26f, Palette.RED, bold = true))
                clock = centered("", 64f, bold = true).also { card.addView(it) }
                card.addView(centered(e.hint, 15f, Palette.MUTED))
                card.addView(gap(8))
                card.addView(button("Не удержал, заново", primary = false) { show(Phase.WORK) })
            }
            else -> {
                card.addView(centered(e.name, 26f, bold = true))
                card.addView(centered("подход ${ticks[i] + 1} из ${e.sets}", 16f, Palette.MUTED))
                card.addView(centered("${e.amount}", 72f, Palette.RED, bold = true))
                card.addView(centered(if (e.timed) "секунд" else "повторов", 16f, Palette.MUTED))
                card.addView(gap(10))
                card.addView(centered(e.hint, 15f))
                card.addView(gap(8))
                if (e.timed) card.addView(button("Старт") { startTimer(Phase.HOLD, e.amount) })
                else card.addView(button("Сделал подход") { completeSet() })
            }
        }
        content.addView(card)

        val list = card()
        list.addView(label("ПЛАН НА СЕГОДНЯ", 13f, Palette.MUTED, bold = true))
        workout.exercises.forEachIndexed { n, x ->
            list.addView(gap(10))
            val finished = ticks[n] >= x.sets
            val row = hbox()
            row.addView(
                label(x.name, 16f, if (finished) Palette.GREEN else Palette.TEXT, bold = n == i).apply {
                    layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
                }
            )
            row.addView(
                label(
                    if (finished) "готово" else "${ticks[n]}/${x.sets} по ${x.amount}" + if (x.timed) " сек" else "",
                    14f,
                    if (finished) Palette.GREEN else Palette.MUTED,
                )
            )
            list.addView(row)
        }
        content.addView(list)

        if (ticks.sum() > 0 && phase == Phase.WORK) {
            content.addView(button("Закончить раньше", primary = false) { show(Phase.FEELING) })
            content.addView(gap(12))
        }
        content.addView(
            label(
                "Мышцы горят — норма. Резкая боль в суставе — стоп. Давит в груди, не хватает " +
                    "воздуха или кружится голова — стоп и звони 103.",
                13f,
                Palette.MUTED,
            )
        )
    }

    private fun renderFeeling() {
        content.addView(gap(16))
        content.addView(centered("КАК ЗАШЛО?", 34f, Palette.RED, bold = true))
        content.addView(gap(8))
        content.addView(centered("От ответа зависит, сколько дам в следующий раз.", 16f, Palette.MUTED))
        content.addView(gap(20))
        content.addView(button("Легко — давай больше") { finishWith(WorkoutStore.Feeling.EASY) })
        content.addView(button("Нормально — чуть прибавь", primary = false) { finishWith(WorkoutStore.Feeling.NORMAL) })
        content.addView(button("Тяжело — оставь так же", primary = false) { finishWith(WorkoutStore.Feeling.HARD) })
    }

    private fun finishWith(feeling: WorkoutStore.Feeling) {
        WorkoutStore.finish(this, feeling)
        Reminder.clear(this)
        Reminder.schedule(this)
        show(Phase.DONE)
    }

    private fun renderDone() {
        content.gravity = Gravity.CENTER_HORIZONTAL
        content.addView(coachImage(R.drawable.coach_praise, 260))
        content.addView(gap(16))
        content.addView(centered(praise, 30f, Palette.GREEN, bold = true))
        content.addView(gap(12))
        content.addView(centered("Тренировок сделано: ${WorkoutStore.total(this)}", 20f, bold = true))
        content.addView(gap(8))
        content.addView(
            centered("На сегодня всё. Мышцы растут, пока отдыхаешь: поешь и ложись вовремя.", 16f, Palette.MUTED)
        )
        content.addView(gap(16))
        content.addView(button("Готово") { finish() })
    }

    private fun buzz() {
        try {
            getSystemService(Vibrator::class.java)
                ?.vibrate(VibrationEffect.createWaveform(longArrayOf(0, 200, 100, 200), -1))
        } catch (e: Exception) {
            // A missing buzz must not break the workout.
        }
    }
}
