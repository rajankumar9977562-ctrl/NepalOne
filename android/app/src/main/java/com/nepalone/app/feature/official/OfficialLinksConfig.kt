package com.nepalone.app.feature.official

import java.net.URI

/**
 * Verified link wrapper for official government resources.
 * Unverified URLs MUST remain empty ("") with isVerified = false so the UI displays
 * "Link Verification Pending" instead of inventing or guessing URLs.
 */
data class OfficialLinkResource(
    val url: String = "",
    val isVerified: Boolean = false
) {
    val isUsableOfficialLink: Boolean
        get() = isVerified && OfficialLinksConfig.isSafeOfficialGovUrl(url)
}

data class OfficialCommissionEntry(
    val id: String,
    val nameEn: String,
    val nameNe: String,
    val shortCode: String,
    val scopeLabelEn: String,
    val scopeLabelNe: String,
    val locationEn: String,
    val locationNe: String,
    val isFederal: Boolean,
    val officialWebsite: OfficialLinkResource,
    val alternateWebsite: OfficialLinkResource = OfficialLinkResource(),
    val vacancyNotices: OfficialLinkResource = OfficialLinkResource(),
    val syllabus: OfficialLinkResource = OfficialLinkResource(),
    val examResults: OfficialLinkResource = OfficialLinkResource(),
    val onlineApplication: OfficialLinkResource = OfficialLinkResource(),
    val verificationDate: String = "2026-12-21"
)

object OfficialLinksConfig {
    /**
     * Enforces HTTPS and an authentic .gov.np domain suffix (rejecting spoofed subdomains like
     * https://psc.gov.np.example.com or cleartext http:// URLs).
     */
    fun isSafeOfficialGovUrl(rawUrl: String): Boolean {
        if (rawUrl.isBlank()) return false
        return runCatching {
            val uri = URI(rawUrl.trim())
            val scheme = uri.scheme?.lowercase() ?: return false
            val host = uri.host?.lowercase() ?: return false
            scheme == "https" && (host == "gov.np" || host.endsWith(".gov.np"))
        }.getOrDefault(false)
    }

    /**
     * All 8 official Nepal Public Service Commissions (1 Federal + 7 Provincial).
     * Deep links for Vacancy Notices, Syllabus, and Exam Results are kept unverified ("") until
     * stable direct paths are formally verified; users access them safely via the verified homepage.
     */
    val commissions: List<OfficialCommissionEntry> = listOf(
        OfficialCommissionEntry(
            id = "federal_psc",
            nameEn = "Public Service Commission (Federal)",
            nameNe = "लोक सेवा आयोग (संघीय)",
            shortCode = "PSC",
            scopeLabelEn = "Federal Government",
            scopeLabelNe = "संघीय सरकार",
            locationEn = "Kathmandu, Nepal",
            locationNe = "काठमाडौं, नेपाल",
            isFederal = true,
            officialWebsite = OfficialLinkResource("https://psc.gov.np", isVerified = true),
            onlineApplication = OfficialLinkResource("https://psconline.psc.gov.np", isVerified = true)
        ),
        OfficialCommissionEntry(
            id = "koshi_ppsc",
            nameEn = "Province Public Service Commission, Koshi",
            nameNe = "प्रदेश लोक सेवा आयोग, कोशी प्रदेश",
            shortCode = "KP",
            scopeLabelEn = "Koshi Province",
            scopeLabelNe = "कोशी प्रदेश",
            locationEn = "Biratnagar, Koshi",
            locationNe = "विराटनगर, कोशी",
            isFederal = false,
            officialWebsite = OfficialLinkResource("https://psc.p1.gov.np", isVerified = true),
            alternateWebsite = OfficialLinkResource("https://psc.koshi.gov.np", isVerified = true),
            onlineApplication = OfficialLinkResource("https://ppsconline.p1.gov.np", isVerified = true)
        ),
        OfficialCommissionEntry(
            id = "madhesh_ppsc",
            nameEn = "Province Public Service Commission, Madhesh",
            nameNe = "प्रदेश लोक सेवा आयोग, मधेश प्रदेश",
            shortCode = "MP",
            scopeLabelEn = "Madhesh Province",
            scopeLabelNe = "मधेश प्रदेश",
            locationEn = "Janakpurdham, Madhesh",
            locationNe = "जनकपुरधाम, मधेश",
            isFederal = false,
            officialWebsite = OfficialLinkResource("https://ppsc.p2.gov.np", isVerified = true),
            onlineApplication = OfficialLinkResource("https://ppsconline.p2.gov.np", isVerified = true)
        ),
        OfficialCommissionEntry(
            id = "bagmati_ppsc",
            nameEn = "Province Public Service Commission, Bagmati",
            nameNe = "प्रदेश लोक सेवा आयोग, बागमती प्रदेश",
            shortCode = "BP",
            scopeLabelEn = "Bagmati Province",
            scopeLabelNe = "बागमती प्रदेश",
            locationEn = "Hetauda, Bagmati",
            locationNe = "हेटौंडा, बागमती",
            isFederal = false,
            officialWebsite = OfficialLinkResource("https://spsc.bagamati.gov.np", isVerified = true),
            onlineApplication = OfficialLinkResource("https://ppsconline.bagamati.gov.np", isVerified = true)
        ),
        OfficialCommissionEntry(
            id = "gandaki_ppsc",
            nameEn = "Province Public Service Commission, Gandaki",
            nameNe = "प्रदेश लोक सेवा आयोग, गण्डकी प्रदेश",
            shortCode = "GP",
            scopeLabelEn = "Gandaki Province",
            scopeLabelNe = "गण्डकी प्रदेश",
            locationEn = "Pokhara, Gandaki",
            locationNe = "पोखरा, गण्डकी",
            isFederal = false,
            officialWebsite = OfficialLinkResource("https://ppsc.gandaki.gov.np", isVerified = true),
            // Separate online portal subdomain not independently verified; access via official website.
            onlineApplication = OfficialLinkResource("", isVerified = false)
        ),
        OfficialCommissionEntry(
            id = "lumbini_ppsc",
            nameEn = "Province Public Service Commission, Lumbini",
            nameNe = "प्रदेश लोक सेवा आयोग, लुम्बिनी प्रदेश",
            shortCode = "LP",
            scopeLabelEn = "Lumbini Province",
            scopeLabelNe = "लुम्बिनी प्रदेश",
            locationEn = "Butwal, Lumbini",
            locationNe = "बुटवल, लुम्बिनी",
            isFederal = false,
            officialWebsite = OfficialLinkResource("https://ppsc.lumbini.gov.np", isVerified = true),
            onlineApplication = OfficialLinkResource("https://ppsconline.lumbini.gov.np", isVerified = true)
        ),
        OfficialCommissionEntry(
            id = "karnali_ppsc",
            nameEn = "Province Public Service Commission, Karnali",
            nameNe = "प्रदेश लोक सेवा आयोग, कर्णाली प्रदेश",
            shortCode = "KA",
            scopeLabelEn = "Karnali Province",
            scopeLabelNe = "कर्णाली प्रदेश",
            locationEn = "Birendranagar, Karnali",
            locationNe = "वीरेन्द्रनगर, कर्णाली",
            isFederal = false,
            officialWebsite = OfficialLinkResource("https://ppsc.karnali.gov.np", isVerified = true),
            onlineApplication = OfficialLinkResource("https://ppsconline.karnali.gov.np", isVerified = true)
        ),
        OfficialCommissionEntry(
            id = "sudurpashchim_ppsc",
            nameEn = "Province Public Service Commission, Sudurpashchim",
            nameNe = "प्रदेश लोक सेवा आयोग, सुदूरपश्चिम प्रदेश",
            shortCode = "SP",
            scopeLabelEn = "Sudurpashchim Province",
            scopeLabelNe = "सुदूरपश्चिम प्रदेश",
            locationEn = "Dhangadhi, Sudurpashchim",
            locationNe = "धनगढी, सुदूरपश्चिम",
            isFederal = false,
            officialWebsite = OfficialLinkResource("https://psc.sudurpashchim.gov.np", isVerified = true),
            onlineApplication = OfficialLinkResource("https://ppsconline.sudurpashchim.gov.np", isVerified = true)
        )
    )
}
