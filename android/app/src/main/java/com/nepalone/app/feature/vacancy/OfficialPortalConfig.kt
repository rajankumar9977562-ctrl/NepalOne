package com.nepalone.app.feature.vacancy

/**
 * Separate configuration for official government/institution portals.
 * SECURITY & INTEGRITY RULE: Unverified URLs remain strictly EMPTY ("").
 * Never invent URLs or render fake "Apply Now" links.
 */
data class OfficialPortalEntry(
    val categoryId: String,
    val label: String,
    val officialUrl: String = "",
    val isVerified: Boolean = false
)

object OfficialPortalConfig {
    val entries: List<OfficialPortalEntry> = listOf(
        OfficialPortalEntry("loksewa", "Public Service Commission (Loksewa)", "https://psc.gov.np", true),
        OfficialPortalEntry("banking", "Banking & Financial Institutions", "", false),
        OfficialPortalEntry("education", "Education Service Commission", "", false),
        OfficialPortalEntry("nepal_police", "Nepal Police", "", false),
        OfficialPortalEntry("armed_police_force", "Armed Police Force Nepal", "", false),
        OfficialPortalEntry("nepal_army", "Nepal Army", "", false),
        OfficialPortalEntry("other", "Other Government Organizations", "", false)
    )
}
