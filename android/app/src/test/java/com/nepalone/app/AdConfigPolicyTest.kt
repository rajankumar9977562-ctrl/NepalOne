package com.nepalone.app

import com.nepalone.app.core.ads.AdManagementConfig
import com.nepalone.app.core.ads.AdPlacement
import com.nepalone.app.core.ads.DefaultAdPolicy
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class AdConfigPolicyTest {

    @Test
    fun `default configuration keeps ads disabled with test mode and consent required`() {
        val cfg = DefaultAdPolicy.safeDefault
        assertFalse(cfg.adsEnabled)
        assertTrue(cfg.testAdsOnly)
        assertTrue(cfg.consentRequired)
        assertFalse(cfg.consentGranted)
        assertTrue(cfg.childSafeMode)
        assertEquals("NONE_CONFIGURED", cfg.providerKey)
        assertFalse(cfg.canRenderAd(AdPlacement.HOME_BOTTOM_BANNER, isDebugBuild = true))
        assertFalse(cfg.canRenderAd(AdPlacement.HOME_BOTTOM_BANNER, isDebugBuild = false))
    }

    @Test
    fun `forbidden placements are always blocked even when ads and consent are enabled`() {
        val active = AdManagementConfig(
            providerKey = "TEST_ONLY",
            adsEnabled = true,
            testAdsOnly = false,
            consentRequired = true,
            consentGranted = true,
            enabledPlacements = AdPlacement.entries.toSet()
        )
        assertFalse(active.canRenderAd(AdPlacement.QUIZ_ANSWER, isDebugBuild = true))
        assertFalse(active.canRenderAd(AdPlacement.MOCK_TEST_TIMER, isDebugBuild = true))
        assertFalse(active.canRenderAd(AdPlacement.NAVIGATION_BAR, isDebugBuild = true))
        assertFalse(active.canRenderAd(AdPlacement.LESSON_CONTENT, isDebugBuild = true))
        assertTrue(active.canRenderAd(AdPlacement.HOME_BOTTOM_BANNER, isDebugBuild = true))
        assertTrue(active.canRenderAd(AdPlacement.LIBRARY_LIST_FOOTER, isDebugBuild = true))
    }

    @Test
    fun `ads stay blocked without consent`() {
        val noConsent = AdManagementConfig(
            adsEnabled = true,
            testAdsOnly = false,
            consentRequired = true,
            consentGranted = false
        )
        assertFalse(noConsent.canRenderAd(AdPlacement.HOME_BOTTOM_BANNER, isDebugBuild = false))
    }
}
