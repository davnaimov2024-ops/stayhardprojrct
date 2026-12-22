package com.stayhard.app

import android.animation.ObjectAnimator
import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.VibrationEffect
import android.os.Vibrator
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.ScrollView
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
        val line = Coach.forBlock(reason(), name)

        val root = vbox().apply {
            setBackgroundColor(Palette.BG)
            gravity = Gravity.CENTER
            setPadding(dp(24), dp(32), dp(24), dp(32))
        }
        val coach = coachImage(R.drawable.coach_roast, 260)
        root.addView(coach)
        root.addView(gap(16))
        root.addView(label(line.headline, 36f, Palette.RED, bold = true).apply { gravity = Gravity.CENTER })
        root.addView(gap(14))
        root.addView(label(line.body, 18f, Palette.TEXT, bold = true).apply { gravity = Gravity.CENTER })
        root.addView(gap(18))
        countdown = label("", 15f, Palette.MUTED).apply { gravity = Gravity.CENTER }
        root.addView(countdown)
        root.addView(gap(20))
        root.addView(button("Я пошёл делать дело") { goHome() })
        root.addView(button("Открыть Stay HARD", primary = false) {
            startActivity(Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            finish()
        })
        // Scrolls on small screens so the buttons are always reachable.
        setContentView(ScrollView(this).apply {
            setBackgroundColor(Palette.BG)
            isFillViewport = true
            addView(root)
        })
        updateCountdown()
        rage(coach)
    }

    /** The coach shakes and the phone buzzes with him. */
    private fun rage(coach: View) {
        val d = dp(10).toFloat()
        ObjectAnimator.ofFloat(coach, View.TRANSLATION_X, 0f, -d, d, -d, d, -d, d, 0f)
            .setDuration(600L)
            .start()
        try {
            getSystemService(Vibrator::class.java)
                ?.vibrate(VibrationEffect.createWaveform(longArrayOf(0, 120, 70, 120, 70, 260), -1))
        } catch (e: Exception) {
            // The wall matters more than the buzz.
        }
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
