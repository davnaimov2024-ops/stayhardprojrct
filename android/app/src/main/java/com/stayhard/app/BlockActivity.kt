package com.stayhard.app

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.WindowManager
import android.widget.LinearLayout
import android.widget.TextView

/** The full-screen wall shown after the blocker throws you out of an app. */
class BlockActivity : Activity() {

    companion object {
        const val EXTRA_NAME = "name"
        const val EXTRA_REASON = "reason"
        const val REASON_LIMIT = "limit"
        const val REASON_FULL = "full"
        const val REASON_NIGHT = "night"
        const val REASON_ADULT = "adult"
    }

    private val handler = Handler(Looper.getMainLooper())
    private lateinit var countdown: TextView

    private val ticker = object : Runnable {
        override fun run() {
            updateCountdown()
            handler.postDelayed(this, 1_000L)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        render()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        render()
    }

    override fun onResume() {
        super.onResume()
        handler.post(ticker)
    }

    override fun onPause() {
        handler.removeCallbacks(ticker)
        super.onPause()
    }

    @Deprecated("Back always leads home, never back into the blocked app.")
    override fun onBackPressed() {
        goHome()
    }

    private fun reason() = intent.getStringExtra(EXTRA_REASON) ?: REASON_LIMIT

    private fun render() {
        val name = intent.getStringExtra(EXTRA_NAME) ?: "это приложение"
        val (headline, body) = when (reason()) {
            REASON_NIGHT -> "НОЧЬ.\nСПАТЬ." to
                "Ночью $name закрыт. Шортсы до утра — это минус завтрашний день. Положи телефон."
            REASON_ADULT -> "СТОП.\nТЫ СИЛЬНЕЕ." to
                "Это триггер, а не потребность. Он пройдёт за 10–15 минут, если не кормить его.\n\n" +
                "Прямо сейчас: встань, выйди из комнаты, умойся холодной водой или сделай 20 отжиманий."
            REASON_FULL -> "ЗАКРЫТО.\nSTAY HARD." to
                "$name у тебя в полном бане. Ты сам так решил, когда был в ясной голове."
            else -> "TIME IS UP.\nSTAY HARD." to
                "Дневной лимит на $name исчерпан. Тебя выкинули. Иди сделай что-то, что реально имеет значение."
        }

        val root = vbox().apply {
            setBackgroundColor(Palette.BG)
            gravity = Gravity.CENTER
            setPadding(dp(28), dp(48), dp(28), dp(48))
        }
        root.addView(label(headline, 44f, Palette.RED, bold = true).apply { gravity = Gravity.CENTER })
        root.addView(gap(20))
        root.addView(label(body, 17f, Palette.TEXT).apply { gravity = Gravity.CENTER })
        root.addView(gap(28))
        countdown = label("", 15f, Palette.MUTED).apply { gravity = Gravity.CENTER }
        root.addView(countdown)
        root.addView(gap(36))
        root.addView(button("Я пошёл делать дело") { goHome() })
        root.addView(button("Открыть Stay HARD", primary = false) {
            startActivity(Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            finish()
        })
        root.layoutParams = LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.MATCH_PARENT,
        )
        setContentView(root)
        updateCountdown()
    }

    private fun updateCountdown() {
        if (!::countdown.isInitialized) return
        countdown.text = when (reason()) {
            REASON_NIGHT ->
                "Ночной режим закончится через " + Store.formatDuration(Store.msUntilNightEnd(this))
            REASON_FULL ->
                "Бан бессрочный. Снять его можно только в настройках Stay HARD — через 5 минут ожидания."
            REASON_ADULT ->
                "Сегодня отбито попыток: ${Store.adultBlocksToday(this)}. Каждая — это победа."
            else -> "Лимиты обнулятся через " + Store.formatDuration(Store.msUntilMidnight())
        }
    }

    private fun goHome() {
        startActivity(
            Intent(Intent.ACTION_MAIN)
                .addCategory(Intent.CATEGORY_HOME)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        )
        finish()
    }
}
