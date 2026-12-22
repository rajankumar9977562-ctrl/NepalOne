package com.nepalone.app.feature.loksewa

/**
 * Separate configuration schema per Loksewa level.
 * Clearly labeled DEMO structure — never claims to represent official PSC schedules.
 */
enum class LoksewaLevelId(val id: String, val labelEn: String, val labelNe: String) {
    KHARIDAR("kharidar", "Kharidar", "खरिदार"),
    NAYAB_SUBBA("nayab_subba", "Nayab Subba", "नायब सुब्बा"),
    SECTION_OFFICER("section_officer", "Section Officer", "शाखा अधिकृत")
}

enum class LoksewaPageType {
    DAILY_PREPARATION,
    FIRST_PAPER,
    SECOND_PAPER,
    THIRD_PAPER,
    INTERVIEW
}

data class PaperConfig(
    val pageType: LoksewaPageType,
    val titleEn: String,
    val titleNe: String,
    val enabledInConfig: Boolean,
    val questionCategoryId: String? = null,
    val questionCount: Int = 20,
    val durationMinutes: Int = 30,
    val marksPerQuestion: Double = 2.0,
    val isDemo: Boolean = true
)

data class LoksewaLevelConfig(
    val level: LoksewaLevelId,
    val subtitleEn: String,
    val subtitleNe: String,
    val papers: List<PaperConfig>,
    val isDemo: Boolean = true
)

object LoksewaConfigs {

    val kharidar = LoksewaLevelConfig(
        level = LoksewaLevelId.KHARIDAR,
        subtitleEn = "Demo preparation structure for Kharidar level",
        subtitleNe = "खरिदार तहका लागि डेमो तयारी संरचना",
        papers = listOf(
            PaperConfig(LoksewaPageType.DAILY_PREPARATION, "Daily Preparation", "दैनिक तयारी", true),
            PaperConfig(LoksewaPageType.FIRST_PAPER, "First Paper (Objective)", "प्रथम पत्र (वस्तुगत)", true, "loksewa", 20, 30, 2.0),
            PaperConfig(LoksewaPageType.SECOND_PAPER, "Second Paper (Subjective)", "द्वितीय पत्र (विषयगत)", true, durationMinutes = 45),
            PaperConfig(LoksewaPageType.THIRD_PAPER, "Third Paper (Subjective)", "तृतीय पत्र (विषयगत)", true, durationMinutes = 45),
            PaperConfig(LoksewaPageType.INTERVIEW, "Interview", "अन्तर्वार्ता", true, durationMinutes = 15)
        )
    )

    val nayabSubba = LoksewaLevelConfig(
        level = LoksewaLevelId.NAYAB_SUBBA,
        subtitleEn = "Demo preparation structure for Nayab Subba level",
        subtitleNe = "नायब सुब्बा तहका लागि डेमो तयारी संरचना",
        papers = listOf(
            PaperConfig(LoksewaPageType.DAILY_PREPARATION, "Daily Preparation", "दैनिक तयारी", true),
            PaperConfig(LoksewaPageType.FIRST_PAPER, "First Paper (Objective)", "प्रथम पत्र (वस्तुगत)", true, "loksewa", 20, 30, 2.0),
            PaperConfig(LoksewaPageType.SECOND_PAPER, "Second Paper (Subjective)", "द्वितीय पत्र (विषयगत)", true, durationMinutes = 60),
            PaperConfig(LoksewaPageType.THIRD_PAPER, "Third Paper (Subjective)", "तृतीय पत्र (विषयगत)", true, durationMinutes = 60),
            PaperConfig(LoksewaPageType.INTERVIEW, "Interview", "अन्तर्वार्ता", true, durationMinutes = 20)
        )
    )

    val sectionOfficer = LoksewaLevelConfig(
        level = LoksewaLevelId.SECTION_OFFICER,
        subtitleEn = "Demo preparation structure for Section Officer level",
        subtitleNe = "शाखा अधिकृत तहका लागि डेमो तयारी संरचना",
        papers = listOf(
            PaperConfig(LoksewaPageType.DAILY_PREPARATION, "Daily Preparation", "दैनिक तयारी", true),
            PaperConfig(LoksewaPageType.FIRST_PAPER, "First Paper (Objective)", "प्रथम पत्र (वस्तुगत)", true, "loksewa", 20, 30, 2.0),
            PaperConfig(LoksewaPageType.SECOND_PAPER, "Second Paper (Subjective)", "द्वितीय पत्र (विषयगत)", true, durationMinutes = 60),
            PaperConfig(LoksewaPageType.THIRD_PAPER, "Third Paper (Subjective)", "तृतीय पत्र (विषयगत)", true, durationMinutes = 60),
            PaperConfig(LoksewaPageType.INTERVIEW, "Interview", "अन्तर्वार्ता", true, durationMinutes = 25)
        )
    )

    val all: List<LoksewaLevelConfig> = listOf(kharidar, nayabSubba, sectionOfficer)
}
