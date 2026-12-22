package com.nepalone.app

import com.nepalone.app.feature.official.OfficialLinksConfig
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class OfficialLinksConfigTest {

    @Test
    fun `contains exactly 8 commissions covering federal and all 7 provinces`() {
        val list = OfficialLinksConfig.commissions
        assertEquals(8, list.size)
        assertEquals(1, list.count { it.isFederal })
        assertEquals(7, list.count { !it.isFederal })
    }

    @Test
    fun `every verified URL uses https and authentic gov np domain`() {
        OfficialLinksConfig.commissions.forEach { entry ->
            listOf(
                entry.officialWebsite,
                entry.alternateWebsite,
                entry.vacancyNotices,
                entry.syllabus,
                entry.examResults,
                entry.onlineApplication
            ).forEach { res ->
                if (res.isVerified) {
                    assertTrue("Expected valid .gov.np HTTPS URL for ${entry.id}: ${res.url}", res.isUsableOfficialLink)
                } else {
                    assertEquals("Unverified URL must remain empty for ${entry.id}", "", res.url)
                }
            }
        }
    }

    @Test
    fun `validator rejects cleartext http and spoofed lookalike domains`() {
        assertTrue(OfficialLinksConfig.isSafeOfficialGovUrl("https://psc.gov.np"))
        assertTrue(OfficialLinksConfig.isSafeOfficialGovUrl("https://ppsconline.bagamati.gov.np"))
        assertFalse(OfficialLinksConfig.isSafeOfficialGovUrl("http://psc.gov.np"))
        assertFalse(OfficialLinksConfig.isSafeOfficialGovUrl("https://psc.gov.np.evil.com"))
        assertFalse(OfficialLinksConfig.isSafeOfficialGovUrl("https://example.com"))
        assertFalse(OfficialLinksConfig.isSafeOfficialGovUrl(""))
    }
}
