package com.stayhard.app

/**
 * The Iron Coach: every line he can shout, kept in one file so the swearing
 * can be swapped out in one place before a public release. He rages at the
 * habit and the excuses; shame about the person only feeds a relapse.
 */
object Coach {
    data class Line(val headline: String, val body: String)

    private val LIMIT = listOf(
        Line("ВРЕМЯ ВЫШЛО, БЛЯДЬ!", "Лимит на %s сожран. Хватит кормить эту хуйню своей жизнью. Встал и пошёл!"),
        Line("ОПЯТЬ СДАЁШЬСЯ?!", "%s уже получил своё на сегодня. Больше ни минуты этой ленте, нахуй!"),
        Line("КТО БУДЕТ ТАЩИТЬ ЛОДКИ?!", "Точно не %s! Лента за тебя ни хрена не сделает. Поднял жопу и вперёд!"),
        Line("СЕРЬЁЗНО?! ЕЩЁ 15 МИНУТ?!", "Не бывает «ещё 15 минут», это пиздёж! %s закрыт. Иди делай дело!"),
    )

    private val FULL = listOf(
        Line("КУДА ПОЛЕЗ?!", "%s в бане, блядь! Ты сам его туда отправил, и правильно сделал. Держи слово!"),
        Line("ЗАКРЫТО НАХУЙ!", "%s тебе ни хрена не даёт, только жрёт время. Разворачивайся!"),
        Line("НЕТ ЗНАЧИТ НЕТ!", "Сколько раз ткнёшь в %s, столько раз я тебя вышвырну. Я, сука, не устаю!"),
    )

    private val NIGHT = listOf(
        Line("СПАТЬ, БЛЯДЬ!", "Какой нахуй %s ночью?! Завтра ты нужен себе живой. Телефон на стол, морду в подушку!"),
        Line("ТЫ ВРЕМЯ ВИДЕЛ?!", "Бессонные ночи закончились. %s подождёт до утра, а твоя башка нет. Отбой!"),
        Line("ОТБОЙ! ЭТО ПРИКАЗ!", "Сон — это тоже тренировка, мать её! %s закрыт. Глаза закрыл и спать!"),
    )

    private val ADULT = listOf(
        Line("СТОЙ, БЛЯДЬ!", "Это не ты хочешь, это привычка орёт. Пошла она нахуй! Через 10–15 минут её отпустит."),
        Line("НИ ХУЯ ПОДОБНОГО!", "Ты не для того всё это ставил, чтобы слить за пять минут! Эта тяга — пустой пиздёж в голове. Перетерпи!"),
        Line("РУКИ НА СТОЛ!", "Закрыл эту хуйню и встал! Ты сильнее этой дряни, и ты это уже доказывал!"),
        Line("НЕ СЕГОДНЯ, СУКА!", "Скажи это своей тяге вслух! Она сдохнет, если её не кормить. Стой до конца!"),
    )

    private val ADULT_ORDERS = listOf(
        "20 отжиманий. ПРЯМО СЕЙЧАС!",
        "Умойся ледяной водой. БЕГОМ!",
        "Встал и вышел из комнаты. Телефон остаётся тут!",
        "30 приседаний. Считай вслух!",
    )

    private val SHORTS = listOf(
        "Нахуй %s! Займись делом!",
        "Какие %s, блядь?! Вышел отсюда!",
        "%s? Ни хрена! STAY HARD!",
        "Опять %s?! Кто будет тащить лодки?!",
    )

    private val IDLE = listOf(
        "Кто будет тащить лодки?!",
        "Сегодня забираем души!",
        "Они ни хрена о тебе не знают!",
        "Не останавливайся, когда устал. Остановись, когда ЗАКОНЧИЛ!",
        "Характер куётся здесь, блядь!",
    )

    private val UNLOCKING = listOf(
        "Ты чего удумал?! Это тяга за тебя кнопки жмёт!",
        "Пять минут. Подумай, нахуя тебе это ослаблять!",
        "Дисциплина ломается прямо сейчас. Жми «Передумал»!",
    )

    private val PRAISE = listOf(
        "ВОТ ЭТО, БЛЯДЬ, ХАРАКТЕР!",
        "Красава! Так и куётся дисциплина!",
        "Респект! Держи строй!",
    )

    /** One list per reminder: each next one is angrier. */
    private val NAGS = listOf(
        listOf(
            Line("ПОДЪЁМ! ВРЕМЯ ТРЕНИРОВКИ!", "15 минут, и ты красавчик."),
            Line("КТО БУДЕТ ТАЩИТЬ ЛОДКИ?!", "Телефон в сторону, упал-отжался!"),
        ),
        listOf(
            Line("НУ И ГДЕ ТЫ, БЛЯДЬ?!", "Полчаса прошло! Лень орёт громче меня? Заткни её!"),
            Line("Я ВСЁ ЕЩЁ ЖДУ!", "Хватит договариваться с диваном, он ни хрена не даст!"),
        ),
        listOf(
            Line("ПОСЛЕДНИЙ ШАНС, МАТЬ ТВОЮ!", "Сделай хотя бы один подход. Один! Дальше само пойдёт."),
            Line("ОДИН ПОДХОД, СУКА! ОДИН!", "Лень сдохнет после первых десяти повторов. Начинай!"),
        ),
    )

    private val lastPick = HashMap<List<*>, Int>()

    /** Random, but never the same line twice in a row. */
    private fun <T> pick(list: List<T>): T {
        val previous = lastPick[list]
        val index = list.indices.filter { it != previous }.random()
        lastPick[list] = index
        return list[index]
    }

    fun forBlock(reason: String, app: String): Line {
        if (reason == BlockActivity.REASON_ADULT) {
            val line = pick(ADULT)
            return line.copy(body = line.body + "\n\n" + pick(ADULT_ORDERS))
        }
        val line = pick(
            when (reason) {
                BlockActivity.REASON_NIGHT -> NIGHT
                BlockActivity.REASON_FULL -> FULL
                else -> LIMIT
            }
        )
        return line.copy(body = line.body.replace("%s", app))
    }

    fun shorts(what: String): String = pick(SHORTS).replace("%s", what)
    fun nag(number: Int): Line = pick(NAGS[number.coerceIn(NAGS.indices)])
    fun idle(): String = pick(IDLE)
    fun unlocking(): String = pick(UNLOCKING)
    fun praise(): String = pick(PRAISE)
}
