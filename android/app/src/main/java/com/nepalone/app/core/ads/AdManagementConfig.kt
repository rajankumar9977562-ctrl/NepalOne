package com.nepalone.app.core.ads

/**
 * Policy-compliant, standalone advertising configuration separated from core learning code.
 *
 * STRICT COMPLIANCE RULES:
 * - Disabled by default (adsEnabled = false) until an approved provider & account exist.
 * - No real ad SDK or production ad unit IDs are bundled in this build.
 * - Forbidden placements (quiz answers, timers, navigation bars, lesson content) are rejected
 *   programmatically so ads never interfere with learning or cause accidental clicks.
 * - Zero revenue claims or guaranteed earnings exist anywhere in the app.
 */
enum class AdPlacement(val isAllowed: Boolean, val label: String) {
    HOME_BOTTOM_BANNER(isAllowed = true, label = "Home Bottom Banner (Non-disruptive)"),
    LIBRARY_LIST_FOOTER(isAllowed = true, label = "Library List Footer (Non-disruptive)"),
    QUIZ_ANSWER(isAllowed = false, label = "Quiz Answers (Forbidden)"),
    MOCK_TEST_TIMER(isAllowed = false, label = "Mock Test Timer (Forbidden)"),
    NAVIGATION_BAR(isAllowed = false, label = "Bottom Navigation Bar (Forbidden)"),
    LESSON_CONTENT(isAllowed = false, label = "Lesson Content (Forbidden)")
}

data class AdManagementConfig(
    val providerKey: String = "NONE_CONFIGURED",
    val adsEnabled: Boolean = false,
    val testAdsOnly: Boolean = true,
    val consentRequired: Boolean = true,
    val consentGranted: Boolean = false,
    val childSafeMode: Boolean = true,
    val maxBannersPerSession: Int = 2,
    val enabledPlacements: Set<AdPlacement> = setOf(
        AdPlacement.HOME_BOTTOM_BANNER,
        AdPlacement.LIBRARY_LIST_FOOTER
    )
) {
    /**
     * Returns true ONLY when every policy gate passes AND the requested placement is explicitly allowed.
     */
    fun canRenderAd(placement: AdPlacement, isDebugBuild: Boolean): Boolean {
        if (!placement.isAllowed) return false
        if (!adsEnabled) return false
        if (!isDebugBuild && testAdsOnly) return false
        if (consentRequired && !consentGranted) return false
        return enabledPlacements.contains(placement)
    }
}

object DefaultAdPolicy {
    val safeDefault = AdManagementConfig()
}
