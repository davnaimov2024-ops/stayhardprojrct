package com.stayhard.app

import android.content.Context
import android.content.res.ColorStateList
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.view.Gravity
import android.view.View
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.Switch
import android.widget.TextView

/** Colors of the "Cyber-Minimalism / Hardcore Discipline" look of the web app. */
object Palette {
    const val BG = 0xFF0A0A0A.toInt()
    const val CARD = 0xFF141414.toInt()
    const val BORDER = 0xFF2A2A2A.toInt()
    const val RED = 0xFFFF2D2D.toInt()
    const val GREEN = 0xFF22E07A.toInt()
    const val TEXT = 0xFFFFFFFF.toInt()
    const val MUTED = 0xFF8C8C8C.toInt()
}

fun Context.dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()

fun Context.label(
    s: String,
    sizeSp: Float = 15f,
    color: Int = Palette.TEXT,
    bold: Boolean = false,
): TextView = TextView(this).apply {
    text = s
    textSize = sizeSp
    setTextColor(color)
    if (bold) typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
}

fun Context.vbox(): LinearLayout = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }

fun Context.hbox(): LinearLayout = LinearLayout(this).apply {
    orientation = LinearLayout.HORIZONTAL
    gravity = Gravity.CENTER_VERTICAL
}

fun Context.card(accent: Int = Palette.BORDER): LinearLayout = vbox().apply {
    background = GradientDrawable().apply {
        setColor(Palette.CARD)
        cornerRadius = dp(6).toFloat()
        setStroke(dp(1), accent)
    }
    setPadding(dp(16), dp(14), dp(16), dp(14))
    layoutParams = LinearLayout.LayoutParams(
        LinearLayout.LayoutParams.MATCH_PARENT,
        LinearLayout.LayoutParams.WRAP_CONTENT,
    ).apply { bottomMargin = dp(12) }
}

fun Context.button(text: String, primary: Boolean = true, onClick: () -> Unit): TextView =
    label(text, 15f, if (primary) Palette.BG else Palette.TEXT, bold = true).apply {
        gravity = Gravity.CENTER
        setPadding(dp(14), dp(12), dp(14), dp(12))
        background = GradientDrawable().apply {
            setColor(if (primary) Palette.RED else Palette.CARD)
            cornerRadius = dp(4).toFloat()
            setStroke(dp(1), if (primary) Palette.RED else Palette.BORDER)
        }
        isClickable = true
        setOnClickListener { onClick() }
        layoutParams = LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT,
        ).apply { topMargin = dp(8) }
    }

fun Context.smallButton(text: String, onClick: () -> Unit): TextView =
    label(text, 18f, Palette.TEXT, bold = true).apply {
        gravity = Gravity.CENTER
        background = GradientDrawable().apply {
            setColor(Palette.BG)
            cornerRadius = dp(4).toFloat()
            setStroke(dp(1), Palette.BORDER)
        }
        isClickable = true
        setOnClickListener { onClick() }
        layoutParams = LinearLayout.LayoutParams(dp(40), dp(40))
    }

@Suppress("DEPRECATION")
fun Context.toggle(checked: Boolean, onChange: (Boolean) -> Unit): Switch = Switch(this).apply {
    isChecked = checked
    thumbTintList = ColorStateList(
        arrayOf(intArrayOf(android.R.attr.state_checked), intArrayOf()),
        intArrayOf(Palette.RED, Palette.MUTED),
    )
    trackTintList = ColorStateList(
        arrayOf(intArrayOf(android.R.attr.state_checked), intArrayOf()),
        intArrayOf(0x88FF2D2D.toInt(), Palette.BORDER),
    )
    setOnCheckedChangeListener { _, v -> onChange(v) }
}

fun Context.bar(progress: Int, color: Int): ProgressBar =
    ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
        max = 100
        this.progress = progress.coerceIn(0, 100)
        progressTintList = ColorStateList.valueOf(color)
        progressBackgroundTintList = ColorStateList.valueOf(Palette.BORDER)
        layoutParams = LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            dp(6),
        ).apply { topMargin = dp(6) }
    }

/** One day of the week; the seven of them share the row equally. */
fun Context.dayChip(text: String, on: Boolean, onClick: () -> Unit): TextView =
    label(text, 14f, if (on) Palette.BG else Palette.MUTED, bold = true).apply {
        gravity = Gravity.CENTER
        background = GradientDrawable().apply {
            setColor(if (on) Palette.RED else Palette.BG)
            cornerRadius = dp(4).toFloat()
            setStroke(dp(1), if (on) Palette.RED else Palette.BORDER)
        }
        setOnClickListener { onClick() }
        layoutParams = LinearLayout.LayoutParams(0, dp(40), 1f).apply {
            marginStart = dp(2)
            marginEnd = dp(2)
        }
    }

fun Context.coachImage(res: Int, sizeDp: Int): ImageView = ImageView(this).apply {
    setImageResource(res)
    scaleType = ImageView.ScaleType.FIT_CENTER
    contentDescription = "Железный тренер"
    layoutParams = LinearLayout.LayoutParams(dp(sizeDp), dp(sizeDp))
}

/** A horizontal spacer that pushes the following views to the right. */
fun Context.grow(): View = View(this).apply {
    layoutParams = LinearLayout.LayoutParams(0, 1, 1f)
}

fun Context.gap(h: Int): View = View(this).apply {
    layoutParams = LinearLayout.LayoutParams(1, dp(h))
}
