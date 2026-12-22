package com.nepalone.app.data.local

import com.nepalone.app.core.database.entity.ProvinceEntity
import com.nepalone.app.core.database.entity.VacancyEntity

/**
 * Demo placeholder records for UI verification only.
 * EVERY record is explicitly labeled: "Demo – Not a Real Vacancy".
 * No real deadlines or unverified URLs are fabricated.
 */
object VacancyCatalogDemo {

    const val DEMO_LABEL = "Demo – Not a Real Vacancy"

    val provinces: List<ProvinceEntity> = listOf(
        ProvinceEntity("federal", "Federal Government", "संघीय सरकार", isFederal = true, sortOrder = 0),
        ProvinceEntity("koshi", "Koshi Province", "कोशी प्रदेश", sortOrder = 1),
        ProvinceEntity("madhesh", "Madhesh Province", "मधेश प्रदेश", sortOrder = 2),
        ProvinceEntity("bagmati", "Bagmati Province", "बागमती प्रदेश", sortOrder = 3),
        ProvinceEntity("gandaki", "Gandaki Province", "गण्डकी प्रदेश", sortOrder = 4),
        ProvinceEntity("lumbini", "Lumbini Province", "लुम्बिनी प्रदेश", sortOrder = 5),
        ProvinceEntity("karnali", "Karnali Province", "कर्णाली प्रदेश", sortOrder = 6),
        ProvinceEntity("sudurpashchim", "Sudurpashchim Province", "सुदूरपश्चिम प्रदेश", sortOrder = 7)
    )

    val demoRecords: List<VacancyEntity> = listOf(
        VacancyEntity(
            id = "demo_vac_01",
            titleEn = "Demo Notice: Administrative Officer Sample Layout",
            titleNe = "डेमो सूचना: प्रशासनिक पदको नमूना ढाँचा",
            organization = "Demo Placeholder Organization",
            provinceId = "federal",
            category = "loksewa",
            publishedDate = "Not published (Demo)",
            applicationDeadline = "No real deadline",
            deadlineStatus = DEMO_LABEL,
            description = "Demo – Not a Real Vacancy. Displays how verified federal notices will appear once connected.",
            officialPortalUrl = "",
            isDemo = true
        ),
        VacancyEntity(
            id = "demo_vac_02",
            titleEn = "Demo Notice: Banking Trainee Sample Layout",
            titleNe = "डेमो सूचना: बैंकिङ प्रशिक्षार्थी नमूना ढाँचा",
            organization = "Demo Financial Institution",
            provinceId = "bagmati",
            category = "banking",
            publishedDate = "Not published (Demo)",
            applicationDeadline = "No real deadline",
            deadlineStatus = DEMO_LABEL,
            description = "Demo – Not a Real Vacancy. Vacancy Center remains FREE for all users.",
            officialPortalUrl = "",
            isDemo = true
        )
    )
}
