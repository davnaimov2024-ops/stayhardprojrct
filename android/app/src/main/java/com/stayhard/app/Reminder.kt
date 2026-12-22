package com.stayhard.app

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/**
 * Workout reminders. An alarm wakes the app at the right time, and the blocker
 * service checks too, because Xiaomi often swallows alarms of sideloaded apps.
 */
object Reminder {
    private const val CHANNEL = "workout"
    private const val NOTIFICATION_ID = 1

    fun allowed(c: Context): Boolean =
        c.getSystemService(NotificationManager::class.java)?.areNotificationsEnabled() == true

    /** Shows the reminder if one is due and was not shown yet. */
    fun check(c: Context) {
        val nag = Program.dueNag(
            WorkoutStore.days(c), WorkoutStore.hour(c), WorkoutStore.doneToday(c),
            System.currentTimeMillis(),
        ) ?: return
        // No shouting at someone who is already training.
        if (WorkoutStore.startedToday(c) || !allowed(c)) return
        if (WorkoutStore.claimNag(c, nag)) show(c, nag)
    }

    fun show(c: Context, nag: Int) {
        val manager = c.getSystemService(NotificationManager::class.java) ?: return
        manager.createNotificationChannel(
            NotificationChannel(CHANNEL, "Тренировки", NotificationManager.IMPORTANCE_HIGH).apply {
                description = "Напоминания в дни тренировок"
                enableVibration(true)
            }
        )
        val open = PendingIntent.getActivity(
            c, 0,
            Intent(c, WorkoutActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )
        val line = Coach.nag(nag)
        val body = "${line.body} Сегодня: ${WorkoutStore.current(c).title.lowercase()}."
        manager.notify(
            NOTIFICATION_ID,
            Notification.Builder(c, CHANNEL)
                .setSmallIcon(R.drawable.ic_notify)
                .setColor(Palette.RED)
                .setContentTitle(line.headline)
                .setContentText(body)
                .setStyle(Notification.BigTextStyle().bigText(body))
                .setContentIntent(open)
                .setAutoCancel(true)
                .build(),
        )
    }

    fun clear(c: Context) {
        c.getSystemService(NotificationManager::class.java)?.cancel(NOTIFICATION_ID)
    }

    fun schedule(c: Context) {
        val alarms = c.getSystemService(AlarmManager::class.java) ?: return
        val wake = PendingIntent.getBroadcast(
            c, 0, Intent(c, ReminderReceiver::class.java),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )
        alarms.cancel(wake)
        val at = Program.nextNagAt(
            WorkoutStore.days(c), WorkoutStore.hour(c), WorkoutStore.doneToday(c),
            System.currentTimeMillis(),
        ) ?: return
        alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, wake)
    }
}

/** Fires on the alarm, after a reboot, an app update or a clock change. */
class ReminderReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        Reminder.check(context)
        Reminder.schedule(context)
    }
}
