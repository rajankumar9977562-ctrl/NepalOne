package com.nepalone.app

import com.nepalone.app.core.database.entity.StudySessionEntity
import com.nepalone.app.core.database.entity.TestAttemptEntity
import com.nepalone.app.data.local.VacancyCatalogDemo
import com.nepalone.app.domain.model.StudyAnalyticsEngine
import com.nepalone.app.feature.vacancy.OfficialPortalConfig
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class AnalyticsAndVacancyTest {

    @Test
    fun `empty database records yield hasAnyActivity false and zero accuracy`() {
        val snapshot = StudyAnalyticsEngine.compute(
            sessions = emptyList(),
            attempts = emptyList(),
            completedChaptersCount = 0,
            todayDateKey = "2026-12-20",
            dailyGoalMinutes = 60
        )
        assertFalse(snapshot.hasAnyActivity)
        assertEquals(0, snapshot.totalStudySeconds)
        assertEquals(0.0, snapshot.accuracyPercent, 0.001)
    }

    @Test
    fun `computes study duration, accuracy, and strong vs weak categories accurately`() {
        val sessions = listOf(
            StudySessionEntity("s1", "gk", "Geography", 1800, "2026-12-20", 10L),
            StudySessionEntity("s2", "iq", "Series", 1200, "2026-12-19", 9L)
        )
        val attempts = listOf(
            TestAttemptEntity("a1", "m1", "gk", "SUBMITTED", 0, 0, 8, 2, 0, 15.2, 20.0, 1L, 2L),
            TestAttemptEntity("a2", "m2", "iq", "SUBMITTED", 0, 0, 5, 5, 0, 8.0, 20.0, 3L, 4L)
        )

        val snapshot = StudyAnalyticsEngine.compute(sessions, attempts, 2, "2026-12-20", 60)
        assertTrue(snapshot.hasAnyActivity)
        assertEquals(3000, snapshot.totalStudySeconds)
        assertEquals(30, snapshot.todayMinutes)
        assertEquals(65.0, snapshot.accuracyPercent, 0.001)
        assertTrue("gk" in snapshot.strongCategories)
        assertTrue("iq" in snapshot.weakCategories)
    }

    @Test
    fun `all unverified official portals keep empty URLs and demo vacancies are strictly labeled`() {
        assertTrue(OfficialPortalConfig.entries.all { it.officialUrl.isEmpty() && !it.isVerified })
        assertEquals(8, VacancyCatalogDemo.provinces.size) // Federal + 7 provinces
        assertTrue(VacancyCatalogDemo.demoRecords.all { it.isDemo && it.officialPortalUrl.isEmpty() })
    }
}
