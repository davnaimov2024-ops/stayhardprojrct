package com.stayhard.app

import android.Manifest
import android.app.Activity
import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowLooper
import java.io.File
import java.time.Duration

/** Opens the real screens, taps through them and saves what they look like. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "ru-w393dp-h873dp-xhdpi")
class ScreenTest {
    private val app: Context get() = RuntimeEnvironment.getApplication()

    private fun views(v: View): List<View> =
        listOf(v) + ((v as? ViewGroup)?.let { g -> (0 until g.childCount).flatMap { views(g.getChildAt(it)) } } ?: emptyList())

    private fun texts(a: Activity) = views(a.window.decorView).filterIsInstance<TextView>().map { it.text.toString() }

    private fun tap(a: Activity, text: String) {
        views(a.window.decorView).filterIsInstance<TextView>().first { it.text.toString() == text }.performClick()
    }

    /** [full] draws the whole scrolling page instead of one screenful. */
    private fun shot(a: Activity, name: String, full: Boolean = false) {
        val page = (a.findViewById<ViewGroup>(android.R.id.content)).getChildAt(0) as ViewGroup
        val m = app.resources.displayMetrics
        page.measure(
            View.MeasureSpec.makeMeasureSpec(m.widthPixels, View.MeasureSpec.EXACTLY),
            View.MeasureSpec.makeMeasureSpec(m.heightPixels, View.MeasureSpec.EXACTLY),
        )
        page.layout(0, 0, m.widthPixels, m.heightPixels)
        val target = if (full) page.getChildAt(0) else page
        val bmp = Bitmap.createBitmap(target.width, target.height, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        canvas.drawColor(Palette.BG)
        target.draw(canvas)
        val dir = File("build/screens").apply { mkdirs() }
        File(dir, "$name.png").outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }

    @Test fun mainScreen() {
        val a = Robolectric.buildActivity(MainActivity::class.java).setup().get()
        assertTrue(texts(a).contains("ТРЕНИРОВКИ"))
        shot(a, "main", full = true)
    }

    @Test fun blockScreens() {
        for (r in listOf("limit", "full", "night", "adult")) {
            val i = Intent(app, BlockActivity::class.java).putExtra("name", "Standoff 2").putExtra("reason", r)
            shot(Robolectric.buildActivity(BlockActivity::class.java, i).setup().get(), "block_$r")
        }
    }

    @Test fun wholeWorkoutIsCountedOnce() {
        val a = Robolectric.buildActivity(WorkoutActivity::class.java).setup().get()
        shot(a, "workout_set")
        val sets = WorkoutStore.current(app).totalSets
        assertFalse(WorkoutStore.startedToday(app))
        tap(a, "Сделал подход")
        assertTrue(WorkoutStore.startedToday(app))
        ShadowLooper.idleMainLooper()
        shot(a, "workout_rest")
        var guard = 0
        while (!texts(a).contains("КАК ЗАШЛО?") && guard++ < 2_000) {
            val now = texts(a)
            when {
                "Сделал подход" in now -> tap(a, "Сделал подход")
                "Старт" in now -> {
                    tap(a, "Старт")
                    ShadowLooper.idleMainLooper()
                    shot(a, "workout_hold")
                }
                else -> ShadowLooper.idleMainLooper(Duration.ofSeconds(1).toMillis(), java.util.concurrent.TimeUnit.MILLISECONDS)
            }
        }
        assertEquals(sets, WorkoutStore.ticks(app, 3).sum())
        shot(a, "workout_feeling")
        tap(a, "Нормально — чуть прибавь")
        shot(a, "workout_done")
        assertTrue(WorkoutStore.doneToday(app))
        assertEquals(1, WorkoutStore.total(app))
        assertEquals(1, WorkoutStore.nextIndex(app))
        assertEquals(1, WorkoutStore.level(app, 0))
        WorkoutStore.finish(app, WorkoutStore.Feeling.EASY)
        assertEquals("a second finish on the same day must not count", 1, WorkoutStore.total(app))
    }

    @Test fun reminderShowsOncePerSlot() {
        shadowOf(RuntimeEnvironment.getApplication()).grantPermissions(Manifest.permission.POST_NOTIFICATIONS)
        assertTrue(WorkoutStore.claimNag(app, 0))
        assertFalse(WorkoutStore.claimNag(app, 0))
        assertTrue(WorkoutStore.claimNag(app, 1))
        Reminder.show(app, 1)
        val manager = app.getSystemService(NotificationManager::class.java)
        assertEquals(1, shadowOf(manager).size())
        Reminder.clear(app)
        assertEquals(0, shadowOf(manager).size())
    }
}
