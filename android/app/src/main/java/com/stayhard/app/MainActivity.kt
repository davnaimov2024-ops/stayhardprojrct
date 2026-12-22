package com.stayhard.app

import android.Manifest
import android.app.Activity
import android.app.AlertDialog
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.Toast
import java.util.Calendar

/**
 * Control panel. Anything that makes the rules stricter works at once;
 * anything that loosens them needs the settings lock to be open, and opening
 * it takes a five-minute wait so a 2 a.m. urge has time to pass.
 */
class MainActivity : Activity() {

    private val handler = Handler(Looper.getMainLooper())
    private lateinit var content: LinearLayout

    // Chosen once per visit: the screen redraws every few seconds.
    private var idleLine = ""
    private var unlockLine = ""
    private var praiseLine: String? = null

    private val refresher = object : Runnable {
        override fun run() {
            render()
            handler.postDelayed(this, 5_000L)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Store.ensureFirstRun(this)
        window.statusBarColor = Palette.BG
        window.navigationBarColor = Palette.BG
        content = vbox().apply { setPadding(dp(16), dp(24), dp(16), dp(32)) }
        val scroll = ScrollView(this).apply {
            setBackgroundColor(Palette.BG)
            isFillViewport = true
            addView(content)
        }
        setContentView(scroll)
    }

    override fun onResume() {
        super.onResume()
        idleLine = Coach.idle()
        unlockLine = Coach.unlocking()
        praiseLine = null
        Reminder.schedule(this)
        handler.post(refresher)
    }

    override fun onPause() {
        handler.removeCallbacks(refresher)
        super.onPause()
    }

    /** Runs [action] only when the settings lock is open; otherwise explains why not. */
    private fun loosen(action: () -> Unit) {
        if (Store.isOpen(this)) {
            action()
        } else {
            Toast.makeText(
                this,
                "Ослабить правила можно только после 5 минут ожидания. Нажми «Хочу изменить настройки».",
                Toast.LENGTH_LONG,
            ).show()
        }
        render()
    }

    private fun render() {
        content.removeAllViews()
        content.addView(label("STAY HARD", 34f, Palette.RED, bold = true))
        content.addView(label("Блокировщик залипания", 15f, Palette.MUTED))
        content.addView(gap(20))

        renderCoach()
        renderServiceCard()
        if (Store.isNight(this) && Store.protection(this)) renderNightBanner()
        renderWorkout()
        renderToday()
        renderLockCard()
        renderTargets()
        renderExtras()
        renderDns()
        renderBattery()

        content.addView(
            label(
                "Блокировка работает, пока служба «Stay HARD — блокировщик» включена в Спец. " +
                    "возможностях. Данные никуда не отправляются.",
                12f,
                Palette.MUTED,
            )
        )
    }

    private fun renderCoach() {
        val waiting = Store.lockState(this) is LockState.Waiting
        val praise = praiseLine
        val (image, text) = when {
            waiting -> R.drawable.coach_roast to unlockLine
            praise != null -> R.drawable.coach_praise to praise
            else -> R.drawable.coach_normal to idleLine
        }
        val card = card(if (waiting) Palette.RED else Palette.BORDER)
        val row = hbox()
        row.addView(coachImage(image, 96))
        row.addView(
            label(text, 17f, if (waiting) Palette.RED else Palette.TEXT, bold = true).apply {
                setPadding(dp(14), 0, 0, 0)
                layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
            }
        )
        card.addView(row)
        content.addView(card)
    }

    private fun renderServiceCard() {
        val enabled = BlockerService.isEnabled(this)
        val on = enabled && Store.protection(this)
        val card = card(if (on) Palette.GREEN else Palette.RED)
        card.addView(
            label(
                if (on) "ЗАЩИТА АКТИВНА" else "ЗАЩИТА ВЫКЛЮЧЕНА",
                20f,
                if (on) Palette.GREEN else Palette.RED,
                bold = true,
            )
        )

        if (!enabled) {
            card.addView(gap(6))
            card.addView(
                label(
                    "Без этого шага приложение ничего не блокирует.\n\n" +
                        "1. Нажми «Включить блокировщик» → «Скачанные приложения» → " +
                        "«Stay HARD — блокировщик» → включи.\n" +
                        "2. Если Android пишет «Ограниченная настройка» — нажми кнопку ниже, " +
                        "в «О приложении» нажми ⋮ вверху справа → «Разрешить ограниченные " +
                        "настройки», и снова сделай шаг 1.",
                    14f,
                )
            )
            card.addView(button("1. Включить блокировщик") {
                startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
            })
            card.addView(button("2. Разрешить ограниченные настройки", primary = false) {
                startActivity(
                    Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName"))
                )
            })
        } else {
            val row = hbox().apply { setPadding(0, dp(8), 0, 0) }
            row.addView(label("Главный рубильник", 15f))
            row.addView(grow())
            row.addView(toggle(Store.protection(this)) { v ->
                if (v) {
                    Store.setProtection(this, true)
                    render()
                } else {
                    loosen { Store.setProtection(this, false) }
                }
            })
            card.addView(row)
        }
        content.addView(card)
    }

    private fun renderNightBanner() {
        val card = card(Palette.RED)
        card.addView(label("НОЧНОЙ РЕЖИМ", 18f, Palette.RED, bold = true))
        card.addView(
            label(
                "Все приложения из списка закрыты до %02d:00. Иди спать.".format(Store.nightEnd(this)),
                14f,
            )
        )
        content.addView(card)
    }

    private fun renderWorkout() {
        val done = WorkoutStore.doneToday(this)
        val days = WorkoutStore.days(this)
        val today = Program.isTrainingDay(days, System.currentTimeMillis())
        val workout = WorkoutStore.current(this)
        val card = card(if (today && !done) Palette.RED else Palette.BORDER)

        val top = hbox()
        top.addView(label("ТРЕНИРОВКИ", 13f, Palette.MUTED, bold = true))
        top.addView(grow())
        top.addView(label("сделано: ${WorkoutStore.total(this)}", 13f, Palette.MUTED))
        card.addView(top)
        card.addView(gap(6))

        when {
            done -> card.addView(label("Сегодня сделано. Красава!", 18f, Palette.GREEN, bold = true))
            today -> {
                card.addView(label("Сегодня: ${workout.title.lowercase()}", 18f, bold = true))
                card.addView(button("Погнали!") { openWorkout() })
            }
            else -> {
                card.addView(label("Сегодня отдых", 18f, bold = true))
                card.addView(label("Следующая: ${workout.title.lowercase()}", 14f, Palette.MUTED))
                card.addView(button("Всё равно потренироваться", primary = false) { openWorkout() })
            }
        }

        card.addView(gap(14))
        card.addView(label("Дни (лучше через день)", 14f, Palette.MUTED))
        card.addView(gap(6))
        val week = hbox()
        val names = listOf(
            Calendar.MONDAY to "Пн", Calendar.TUESDAY to "Вт", Calendar.WEDNESDAY to "Ср",
            Calendar.THURSDAY to "Чт", Calendar.FRIDAY to "Пт", Calendar.SATURDAY to "Сб",
            Calendar.SUNDAY to "Вс",
        )
        for ((day, name) in names) {
            week.addView(dayChip(name, day in days) {
                WorkoutStore.toggleDay(this, day)
                Reminder.schedule(this)
                render()
            })
        }
        card.addView(week)

        card.addView(gap(10))
        val hour = WorkoutStore.hour(this)
        fun setHour(h: Int) {
            WorkoutStore.setHour(this, h)
            Reminder.schedule(this)
            render()
        }
        val time = hbox()
        time.addView(label("Напомнить в", 15f))
        time.addView(grow())
        time.addView(smallButton("−") { setHour(hour - 1) })
        time.addView(label("%02d:00".format(hour), 15f).apply { setPadding(dp(12), 0, dp(12), 0) })
        time.addView(smallButton("+") { setHour(hour + 1) })
        card.addView(time)

        if (Reminder.allowed(this)) {
            card.addView(label("Не начнёшь — напомню ещё через 30 и 60 минут.", 13f, Palette.MUTED))
            card.addView(button("Проверить уведомление", primary = false) { Reminder.show(this, 0) })
        } else {
            card.addView(gap(6))
            card.addView(label("Уведомления выключены, напомнить не смогу.", 14f, Palette.RED))
            card.addView(button("Включить уведомления") { enableNotifications() })
        }
        content.addView(card)
    }

    private fun openWorkout() = startActivity(Intent(this, WorkoutActivity::class.java))

    /** The system dialog appears only on the first ask; after that, open settings. */
    private fun enableNotifications() {
        if (Build.VERSION.SDK_INT >= 33 && !WorkoutStore.askedPermission(this)) {
            WorkoutStore.markAskedPermission(this)
            requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 1)
        } else {
            startActivity(
                Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                    .putExtra(Settings.EXTRA_APP_PACKAGE, packageName)
            )
        }
    }

    private fun renderToday() {
        val card = card()
        card.addView(label("СЕГОДНЯ", 13f, Palette.MUTED, bold = true))
        val targets = Store.targets(this).filter { it.enabled }
        if (targets.isEmpty()) {
            card.addView(label("Ни одно приложение не под контролем.", 14f, Palette.MUTED))
        }
        for (t in targets) {
            card.addView(gap(10))
            val row = hbox()
            row.addView(label(t.name, 16f, bold = true))
            row.addView(grow())
            if (t.limitMin <= 0) {
                row.addView(label("полный блок", 14f, Palette.RED))
                card.addView(row)
                continue
            }
            val usedMin = Store.usageMs(this, t.pkg) / 60_000L
            val over = usedMin >= t.limitMin
            row.addView(
                label("$usedMin / ${t.limitMin} мин", 14f, if (over) Palette.RED else Palette.TEXT)
            )
            card.addView(row)
            card.addView(
                bar((usedMin * 100 / t.limitMin).toInt(), if (over) Palette.RED else Palette.GREEN)
            )
        }
        content.addView(card)
    }

    private fun renderLockCard() {
        val card = card()
        card.addView(label("НАСТРОЙКИ", 13f, Palette.MUTED, bold = true))
        card.addView(gap(4))
        when (val s = Store.lockState(this)) {
            is LockState.Locked -> {
                card.addView(label("🔒 Заперты", 18f, bold = true))
                card.addView(
                    label(
                        "Ужесточать правила можно всегда. Чтобы ослабить (поднять лимит, убрать " +
                            "приложение, выключить защиту) — надо подождать 5 минут. За это время " +
                            "импульс обычно проходит.",
                        14f,
                        Palette.MUTED,
                    )
                )
                card.addView(button("Хочу изменить настройки", primary = false) {
                    Store.requestUnlock(this)
                    unlockLine = Coach.unlocking()
                    praiseLine = null
                    render()
                })
            }
            is LockState.Waiting -> {
                card.addView(label("⏳ Жди: " + Store.formatDuration(s.msLeft), 18f, bold = true))
                card.addView(
                    label("Точно оно тебе надо? Можно просто передумать.", 14f, Palette.MUTED)
                )
                card.addView(button("Передумал, оставить как есть") {
                    Store.lockNow(this)
                    praiseLine = Coach.praise()
                    render()
                })
            }
            is LockState.Open -> {
                card.addView(
                    label("🔓 Открыты ещё " + Store.formatDuration(s.msLeft), 18f, Palette.GREEN, bold = true)
                )
                card.addView(button("Запереть сейчас") {
                    Store.lockNow(this)
                    praiseLine = Coach.praise()
                    render()
                })
            }
        }
        content.addView(card)
    }

    private fun renderTargets() {
        val card = card()
        card.addView(label("ПРИЛОЖЕНИЯ И ЛИМИТЫ В ДЕНЬ", 13f, Palette.MUTED, bold = true))
        val steps = Store.LIMIT_STEPS
        for (t in Store.targets(this)) {
            card.addView(gap(12))
            val top = hbox()
            top.addView(label(t.name, 16f, if (t.enabled) Palette.TEXT else Palette.MUTED, bold = true))
            top.addView(grow())
            top.addView(toggle(t.enabled) { v ->
                if (v) {
                    Store.updateTarget(this, t.pkg) { it.copy(enabled = true) }
                    render()
                } else {
                    loosen { Store.updateTarget(this, t.pkg) { it.copy(enabled = false) } }
                }
            })
            card.addView(top)

            val bottom = hbox()
            bottom.addView(smallButton("−") {
                // Lower limit = stricter, always allowed.
                val next = steps.lastOrNull { it < t.limitMin } ?: 0
                Store.updateTarget(this, t.pkg) { it.copy(limitMin = next) }
                render()
            })
            bottom.addView(
                label(
                    if (t.limitMin <= 0) "полный блок" else "${t.limitMin} мин",
                    15f,
                    if (t.limitMin <= 0) Palette.RED else Palette.TEXT,
                ).apply { setPadding(dp(14), 0, dp(14), 0) }
            )
            bottom.addView(smallButton("+") {
                val next = steps.firstOrNull { it > t.limitMin } ?: t.limitMin
                loosen { Store.updateTarget(this, t.pkg) { it.copy(limitMin = next) } }
            })
            bottom.addView(grow())
            bottom.addView(label("убрать", 13f, Palette.MUTED).apply {
                setPadding(dp(8), dp(8), 0, dp(8))
                setOnClickListener {
                    loosen { Store.saveTargets(this@MainActivity, Store.targets(this@MainActivity).filter { it.pkg != t.pkg }) }
                }
            })
            card.addView(bottom)
        }
        card.addView(gap(6))
        card.addView(button("+ Добавить приложение", primary = false) { pickApp() })
        content.addView(card)
    }

    private fun pickApp() {
        val existing = Store.targets(this).map { it.pkg }.toSet()
        val launcher = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
        val apps = packageManager.queryIntentActivities(launcher, 0)
            .map { it.activityInfo.packageName to it.loadLabel(packageManager).toString() }
            .filter { (pkg, _) -> pkg != packageName && pkg !in existing }
            .distinctBy { it.first }
            .sortedBy { it.second.lowercase() }
        if (apps.isEmpty()) {
            Toast.makeText(this, "Нечего добавить", Toast.LENGTH_SHORT).show()
            return
        }
        AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert)
            .setTitle("Что взять под контроль?")
            .setItems(apps.map { it.second }.toTypedArray()) { _, i ->
                val (pkg, name) = apps[i]
                // Adding an app is stricter, so it is always allowed.
                Store.saveTargets(this, Store.targets(this) + Target(pkg, name, 15, true))
                render()
            }
            .setNegativeButton("Отмена", null)
            .show()
    }

    private fun renderExtras() {
        val card = card()
        card.addView(label("ЖЁСТКИЕ ПРАВИЛА", 13f, Palette.MUTED, bold = true))

        fun switchRow(title: String, hint: String, value: Boolean, set: (Boolean) -> Unit) {
            card.addView(gap(12))
            val row = hbox()
            row.addView(label(title, 16f, bold = true))
            row.addView(grow())
            row.addView(toggle(value) { v ->
                if (v) {
                    set(true)
                    render()
                } else {
                    loosen { set(false) }
                }
            })
            card.addView(row)
            card.addView(label(hint, 13f, Palette.MUTED))
        }

        switchRow(
            "Анти-порно фильтр",
            "Выкидывает из браузера, если в адресе или поиске порно-сайт или запрос. " +
                "Отбито сегодня: ${Store.adultBlocksToday(this)}.",
            Store.adultFilter(this),
        ) { Store.setAdultFilter(this, it) }

        switchRow(
            "Без YouTube Shorts",
            "Выкидывает из Shorts, но обычные видео на YouTube смотреть можно.",
            Store.blockShorts(this),
        ) { Store.setBlockShorts(this, it) }

        switchRow(
            "Без Instagram Reels",
            "Выкидывает из ленты Reels, остальной Instagram работает.",
            Store.blockReels(this),
        ) { Store.setBlockReels(this, it) }

        val start = Store.nightStart(this)
        val end = Store.nightEnd(this)
        switchRow(
            "Ночной режим",
            "С %02d:00 до %02d:00 все приложения из списка закрыты полностью.".format(start, end),
            Store.nightEnabled(this),
        ) { Store.setNightEnabled(this, it) }

        fun hourRow(title: String, value: Int, set: (Int) -> Unit) {
            card.addView(gap(8))
            val row = hbox()
            row.addView(label(title, 14f, Palette.MUTED))
            row.addView(grow())
            row.addView(smallButton("−") { loosen { set((value + 23) % 24) } })
            row.addView(label("%02d:00".format(value), 15f).apply { setPadding(dp(12), 0, dp(12), 0) })
            row.addView(smallButton("+") { loosen { set((value + 1) % 24) } })
            card.addView(row)
        }
        hourRow("Начало ночи", start) { Store.setNightHours(this, it, end) }
        hourRow("Конец ночи", end) { Store.setNightHours(this, start, it) }

        content.addView(card)
    }

    private fun renderDns() {
        val on = AdultFilter.familyDnsOn(this)
        val card = card(if (on) Palette.GREEN else Palette.BORDER)
        card.addView(label("СЕМЕЙНЫЙ DNS", 13f, Palette.MUTED, bold = true))
        if (on) {
            card.addView(label("Включён: порно-сайты не открываются нигде на телефоне", 15f, Palette.GREEN, bold = true))
            content.addView(card)
            return
        }
        card.addView(label("Не включён", 18f, Palette.RED, bold = true))
        card.addView(
            label(
                "Второй слой защиты: телефон сам перестаёт открывать порно-сайты во всех " +
                    "браузерах и приложениях. Бесплатно, от Cloudflare.\n\n" +
                    "1. Скопируй адрес кнопкой ниже.\n" +
                    "2. Настройки → Подключение и общий доступ → Частный DNS-сервер " +
                    "(или найди в поиске настроек «DNS»).\n" +
                    "3. Выбери «Имя хоста», вставь адрес, сохрани.",
                14f,
            )
        )
        card.addView(button("Скопировать ${AdultFilter.FAMILY_DNS}", primary = false) {
            val clip = getSystemService(ClipboardManager::class.java)
            clip?.setPrimaryClip(ClipData.newPlainText("DNS", AdultFilter.FAMILY_DNS))
            Toast.makeText(this, "Скопировано", Toast.LENGTH_SHORT).show()
        })
        card.addView(button("Открыть настройки") {
            try {
                startActivity(Intent(Settings.ACTION_WIRELESS_SETTINGS))
            } catch (e: Exception) {
                startActivity(Intent(Settings.ACTION_SETTINGS))
            }
        })
        content.addView(card)
    }

    private fun renderBattery() {
        val power = getSystemService(PowerManager::class.java) ?: return
        if (power.isIgnoringBatteryOptimizations(packageName)) return
        val card = card()
        card.addView(label("ЧТОБЫ СИСТЕМА НЕ УБИВАЛА БЛОКИРОВЩИК", 13f, Palette.MUTED, bold = true))
        card.addView(
            label(
                "Некоторые телефоны (Xiaomi, Huawei, Samsung) выключают фоновые приложения ради батареи.",
                14f,
            )
        )
        card.addView(button("Разрешить работу в фоне", primary = false) {
            try {
                startActivity(
                    Intent(
                        Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                        Uri.parse("package:$packageName"),
                    )
                )
            } catch (e: Exception) {
                startActivity(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))
            }
        })
        content.addView(card)
    }
}
