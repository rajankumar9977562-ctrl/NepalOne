package com.nepalone.app.core.navigation

import kotlinx.serialization.Serializable

/**
 * Type-safe Navigation Compose routes for NepalOne.
 */
sealed interface NepalOneDestination {
    @Serializable data object Splash : NepalOneDestination
    @Serializable data object Onboarding : NepalOneDestination

    // 5 Primary Bottom Navigation Destinations
    @Serializable data object Dashboard : NepalOneDestination
    @Serializable data object Learning : NepalOneDestination
    @Serializable data object Vacancy : NepalOneDestination
    @Serializable data object Library : NepalOneDestination
    @Serializable data class PdfReader(val docId: String) : NepalOneDestination
    @Serializable data object Profile : NepalOneDestination

    // Curriculum & Supporting Destinations
    @Serializable data class ChapterDashboard(val subjectId: String) : NepalOneDestination
    @Serializable data class ChapterLearning(val subjectId: String, val chapterId: String) : NepalOneDestination
    @Serializable data object Search : NepalOneDestination
    @Serializable data object Analytics : NepalOneDestination
    @Serializable data object MockTest : NepalOneDestination
    @Serializable data object Loksewa : NepalOneDestination
    @Serializable data object Assistant : NepalOneDestination
    @Serializable data object OfficialLinks : NepalOneDestination
    @Serializable data object Settings : NepalOneDestination
}
