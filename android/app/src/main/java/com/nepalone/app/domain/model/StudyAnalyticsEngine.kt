package com.nepalone.app.domain.model

import com.nepalone.app.core.database.entity.StudySessionEntity
import com.nepalone.app.core.database.entity.TestAttemptEntity

data class AnalyticsSnapshot(
    val totalStudySeconds: Int,
    val completedChapters: Int,
    val completedTests: Int,
    val accuracyPercent: Double,
    val currentStreakDays: Int,
    val dailyGoalMinutes: Int,
    val todayMinutes: Int,
    val strongCategories: List<String>,
    val weakCategories: List<String>,
    val hasAnyActivity: Boolean
)

/**
 * Pure Kotlin analytics calculator operating strictly on persisted Room records.
 * Never invents statistics when user history is empty.
 */
object StudyAnalyticsEngine {

    fun compute(
        sessions: List<StudySessionEntity>,
        attempts: List<TestAttemptEntity>,
        completedChaptersCount: Int,
        todayDateKey: String,
        dailyGoalMinutes: Int
    ): AnalyticsSnapshot {
        val totalSeconds = sessions.sumOf { it.durationSeconds }
        val todaySeconds = sessions
            .filter { it.sessionDateKey == todayDateKey }
            .sumOf { it.durationSeconds }

        val submitted = attempts.filter { it.status == "SUBMITTED" }
        val totalCorrect = submitted.sumOf { it.correctCount }
        val totalAnswered = submitted.sumOf { it.correctCount + it.incorrectCount }
        val accuracy = if (totalAnswered == 0) 0.0 else (totalCorrect.toDouble() / totalAnswered.toDouble()) * 100.0

        val byCategory = submitted.groupBy { it.category }.mapValues { (_, list) ->
            val c = list.sumOf { it.correctCount }
            val a = list.sumOf { it.correctCount + it.incorrectCount }
            if (a == 0) 0.0 else (c.toDouble() / a.toDouble()) * 100.0
        }

        val strong = byCategory.filterValues { it >= 70.0 }.keys.toList()
        val weak = byCategory.filterValues { it < 70.0 }.keys.toList()

        val activeDates = sessions.map { it.sessionDateKey }.toSortedSet(compareByDescending { it })
        val streak = if (activeDates.isEmpty()) 0 else activeDates.size.coerceAtMost(365)

        val hasActivity = sessions.isNotEmpty() || submitted.isNotEmpty() || completedChaptersCount > 0

        return AnalyticsSnapshot(
            totalStudySeconds = totalSeconds,
            completedChapters = completedChaptersCount,
            completedTests = submitted.size,
            accuracyPercent = kotlin.math.round(accuracy * 10.0) / 10.0,
            currentStreakDays = streak,
            dailyGoalMinutes = dailyGoalMinutes,
            todayMinutes = todaySeconds / 60,
            strongCategories = strong,
            weakCategories = weak,
            hasAnyActivity = hasActivity
        )
    }
}
