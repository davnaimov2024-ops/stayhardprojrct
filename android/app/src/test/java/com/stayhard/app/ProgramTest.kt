package com.stayhard.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.util.Calendar

class ProgramTest {
    private val days = setOf(Calendar.MONDAY, Calendar.WEDNESDAY, Calendar.FRIDAY)

    // 21 December 2026 is a Monday.
    private fun at(day: Int, hour: Int, minute: Int) = Calendar.getInstance().apply {
        clear()
        set(2026, Calendar.DECEMBER, day, hour, minute)
    }.timeInMillis

    @Test fun remindsThreeTimesThenStops() {
        assertNull(Program.dueNag(days, 18, false, at(21, 17, 59)))
        assertEquals(0, Program.dueNag(days, 18, false, at(21, 18, 0)))
        assertEquals(1, Program.dueNag(days, 18, false, at(21, 18, 30)))
        assertEquals(2, Program.dueNag(days, 18, false, at(21, 19, 29)))
        assertNull(Program.dueNag(days, 18, false, at(21, 19, 30)))
    }

    @Test fun quietOnRestDaysAndWhenDone() {
        assertNull(Program.dueNag(days, 18, false, at(22, 18, 5)))
        assertNull(Program.dueNag(days, 18, true, at(21, 18, 5)))
    }

    @Test fun schedulesNextReminder() {
        assertEquals(at(21, 18, 0), Program.nextNagAt(days, 18, false, at(21, 9, 0)))
        assertEquals(at(21, 18, 30), Program.nextNagAt(days, 18, false, at(21, 18, 0)))
        assertEquals(at(23, 18, 0), Program.nextNagAt(days, 18, true, at(21, 18, 10)))
        assertEquals(at(23, 18, 0), Program.nextNagAt(days, 18, false, at(21, 20, 0)))
        assertEquals(at(28, 18, 0), Program.nextNagAt(setOf(Calendar.MONDAY), 18, true, at(21, 18, 0)))
        assertNull(Program.nextNagAt(emptySet(), 18, false, at(21, 9, 0)))
    }

    @Test fun loadGrowsButIsCapped() {
        for (i in 0 until Program.COUNT) {
            val first = Program.workout(i, 0).exercises
            val later = Program.workout(i, 4).exercises
            val far = Program.workout(i, 1000).exercises
            first.indices.forEach {
                assertTrue(later[it].amount > first[it].amount)
                assertTrue(far[it].amount <= 90)
            }
        }
    }
}
