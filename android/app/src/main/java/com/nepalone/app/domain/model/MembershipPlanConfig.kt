package com.nepalone.app.domain.model

/**
 * Membership plan definitions and honest Demo Pro labeling for NepalOne.
 * Reuses MembershipTier from MockTestEngine.kt to avoid duplicate enums.
 */
object MembershipPlanConfig {
    const val DEMO_MEMBERSHIP_NOTICE = "Demo Membership – No Real Payment"
    const val PAYMENT_STATUS_LABEL = "Coming Soon"

    val freePlanFeatures = listOf(
        "Today's learning tasks",
        "1 mock test per day",
        "Maximum 20 questions per test",
        "Maximum 20 bookmarks",
        "Basic analytics & 7-day study trend",
        "Vacancy Center access (always FREE)",
        "Basic study materials"
    )

    val proPlanFeatures = listOf(
        "Unlimited mock tests",
        "Up to 100 questions per test",
        "Unlimited bookmarks",
        "Historical learning content",
        "Mock interview practice",
        "Full analytics & detailed study history",
        "Pro digital books (when available)"
    )

    fun activeTier(demoProEnabled: Boolean): MembershipTier =
        if (demoProEnabled) MembershipTier.DEMO_PRO else MembershipTier.FREE
}
