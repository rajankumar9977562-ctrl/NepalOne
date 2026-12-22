package com.nepalone.app

import com.nepalone.app.domain.model.MembershipTier
import com.nepalone.app.domain.model.MockTestScoringEngine
import com.nepalone.app.feature.loksewa.LoksewaConfigs
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class MockTestEngineTest {

    @Test
    fun `negative marking deducts 20 percent per incorrect answer and zero for unanswered`() {
        val questions = listOf(
            "q1" to (0 to 2.0),
            "q2" to (1 to 2.0),
            "q3" to (2 to 2.0),
            "q4" to (3 to 2.0)
        )
        val answers = mapOf(
            "q1" to 0, // +2.0
            "q2" to 0, // -0.4
            "q3" to 2, // +2.0
            "q4" to null // 0.0
        )

        val result = MockTestScoringEngine.calculateScore(questions, answers, negativeMarkRatio = 0.20)

        assertEquals(2, result.correctCount)
        assertEquals(1, result.incorrectCount)
        assertEquals(1, result.unansweredCount)
        assertEquals(8.0, result.totalMarks, 0.001)
        assertEquals(0.4, result.negativeDeduction, 0.001)
        assertEquals(3.6, result.scoreObtained, 0.001)
    }

    @Test
    fun `free tier enforces 1 test per day, max 20 questions, and max 20 bookmarks`() {
        assertTrue(MockTestScoringEngine.canStartTest(MembershipTier.FREE, 0, 20))
        assertFalse(MockTestScoringEngine.canStartTest(MembershipTier.FREE, 1, 10))
        assertFalse(MockTestScoringEngine.canStartTest(MembershipTier.FREE, 0, 21))
        assertTrue(MockTestScoringEngine.canAddBookmark(MembershipTier.FREE, 19))
        assertFalse(MockTestScoringEngine.canAddBookmark(MembershipTier.FREE, 20))
    }

    @Test
    fun `demo pro tier allows unlimited tests, up to 100 questions, and unlimited bookmarks`() {
        assertTrue(MockTestScoringEngine.canStartTest(MembershipTier.DEMO_PRO, 10, 100))
        assertFalse(MockTestScoringEngine.canStartTest(MembershipTier.DEMO_PRO, 0, 101))
        assertTrue(MockTestScoringEngine.canAddBookmark(MembershipTier.DEMO_PRO, 500))
    }

    @Test
    fun `all three Loksewa levels have distinct configs labeled Demo`() {
        assertEquals(3, LoksewaConfigs.all.size)
        assertTrue(LoksewaConfigs.all.all { it.isDemo })
        assertTrue(LoksewaConfigs.all.all { it.papers.size == 5 })
    }
}
