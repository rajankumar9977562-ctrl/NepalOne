package com.nepalone.app.data.local

import com.nepalone.app.core.database.entity.LearningTrackEntity

/**
 * Clearly labeled demo track metadata for Phase 1 local database verification.
 * No official examination questions or vacancies are included.
 */
object DemoTrackCatalog {
    val items: List<LearningTrackEntity> = listOf(
        LearningTrackEntity(
            id = "loksewa",
            titleEn = "Loksewa Preparation",
            titleNe = "लोकसेवा तयारी",
            descriptionEn = "Demo track structure for civil service preparation.",
            descriptionNe = "निजामती सेवा तयारीका लागि डेमो संरचना।",
            isDemo = true,
            sortOrder = 1
        ),
        LearningTrackEntity(
            id = "banking",
            titleEn = "Banking & Finance",
            titleNe = "बैंकिङ तथा वित्त",
            descriptionEn = "Demo track structure for banking examinations.",
            descriptionNe = "बैंकिङ परीक्षाका लागि डेमो संरचना।",
            isDemo = true,
            sortOrder = 2
        ),
        LearningTrackEntity(
            id = "education",
            titleEn = "Education & Teaching",
            titleNe = "शिक्षा तथा शिक्षण",
            descriptionEn = "Demo track structure for education students.",
            descriptionNe = "शिक्षा विद्यार्थीहरूका लागि डेमो संरचना।",
            isDemo = true,
            sortOrder = 3
        ),
        LearningTrackEntity(
            id = "security",
            titleEn = "Security Forces",
            titleNe = "सुरक्षा निकाय",
            descriptionEn = "Demo track structure for security service candidates.",
            descriptionNe = "सुरक्षा निकायका परीक्षार्थीहरूका लागि डेमो संरचना।",
            isDemo = true,
            sortOrder = 4
        )
    )
}
