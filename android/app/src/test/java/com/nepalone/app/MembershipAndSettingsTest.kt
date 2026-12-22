package com.nepalone.app

import com.nepalone.app.core.datastore.UserPreferences
import com.nepalone.app.domain.model.MembershipPlanConfig
import com.nepalone.app.domain.model.MembershipTier
import com.nepalone.app.domain.model.MockTestScoringEngine
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class MembershipAndSettingsTest {

    @Test
    fun `free plan restricts daily mock tests, question count, and bookmarks`() {
        val free = MembershipPlanConfig.activeTier(demoProEnabled = false)
        assertEquals(MembershipTier.FREE, free)
        assertTrue(MockTestScoringEngine.canStartTest(free, testsTakenToday = 0, requestedQuestions = 20))
        assertFalse(MockTestScoringEngine.canStartTest(free, testsTakenToday = 1, requestedQuestions = 10))
        assertFalse(MockTestScoringEngine.canStartTest(free, testsTakenToday = 0, requestedQuestions = 25))
        assertTrue(MockTestScoringEngine.canAddBookmark(free, currentBookmarkCount = 19))
        assertFalse(MockTestScoringEngine.canAddBookmark(free, currentBookmarkCount = 20))
    }

    @Test
    fun `demo pro unlocks unlimited tests, up to 100 questions, and unlimited bookmarks`() {
        val pro = MembershipPlanConfig.activeTier(demoProEnabled = true)
        assertEquals(MembershipTier.DEMO_PRO, pro)
        assertTrue(pro.isDemoPro)
        assertTrue(MockTestScoringEngine.canStartTest(pro, testsTakenToday = 10, requestedQuestions = 100))
        assertFalse(MockTestScoringEngine.canStartTest(pro, testsTakenToday = 0, requestedQuestions = 101))
        assertTrue(MockTestScoringEngine.canAddBookmark(pro, currentBookmarkCount = 500))
    }

    @Test
    fun `honest demo membership and payment coming soon labels are present`() {
        assertEquals("Demo Membership – No Real Payment", MembershipPlanConfig.DEMO_MEMBERSHIP_NOTICE)
        assertEquals("Coming Soon", MembershipPlanConfig.PAYMENT_STATUS_LABEL)
        assertTrue(MembershipPlanConfig.freePlanFeatures.any { it.contains("Vacancy") })
        assertTrue(MembershipPlanConfig.proPlanFeatures.any { it.contains("100 questions") })
    }

    @Test
    fun `default user preferences never invent personal info or enable payment`() {
        val defaults = UserPreferences()
        assertEquals("", defaults.userName)
        assertEquals("", defaults.userEmail)
        assertFalse(defaults.demoProEnabled)
        assertFalse(defaults.privacyAnalyticsOptIn)
    }
}
