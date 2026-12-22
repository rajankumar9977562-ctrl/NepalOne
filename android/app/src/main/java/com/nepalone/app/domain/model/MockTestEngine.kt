package com.nepalone.app.domain.model

enum class ExamCategory(val id: String, val labelEn: String, val labelNe: String) {
    GK("gk", "General Knowledge", "सामान्य ज्ञान"),
    IQ("iq", "Intelligence Quotient", "बौद्धिक परीक्षण"),
    LOKSEWA("loksewa", "Loksewa", "लोकसेवा"),
    BANKING("banking", "Banking", "बैंकिङ"),
    NEPAL_POLICE("nepal_police", "Nepal Police", "नेपाल प्रहरी"),
    ARMED_POLICE_FORCE("armed_police_force", "Armed Police Force", "सशस्त्र प्रहरी बल"),
    NEPAL_ARMY("nepal_army", "Nepal Army", "नेपाली सेना")
}

enum class MembershipTier(
    val isDemoPro: Boolean,
    val maxTestsPerDay: Int?,
    val maxQuestionsPerTest: Int,
    val maxBookmarks: Int?
) {
    FREE(
        isDemoPro = false,
        maxTestsPerDay = 1,
        maxQuestionsPerTest = 20,
        maxBookmarks = 20
    ),
    DEMO_PRO(
        isDemoPro = true,
        maxTestsPerDay = null,
        maxQuestionsPerTest = 100,
        maxBookmarks = null
    )
}

data class ScoredResult(
    val correctCount: Int,
    val incorrectCount: Int,
    val unansweredCount: Int,
    val totalMarks: Double,
    val scoreObtained: Double,
    val negativeDeduction: Double
)

/**
 * Pure Kotlin Smart Mock Test marking engine.
 * Correct = +full marks; Incorrect = -(negativeMarkRatio * marks) (default 20%); Unanswered = 0.
 */
object MockTestScoringEngine {

    fun calculateScore(
        questions: List<Pair<String, Pair<Int, Double>>>, // (questionId, (correctIndex, marks))
        selectedAnswers: Map<String, Int?>,
        negativeMarkRatio: Double = 0.20
    ): ScoredResult {
        var correct = 0
        var incorrect = 0
        var unanswered = 0
        var totalMarks = 0.0
        var deduction = 0.0
        var earned = 0.0

        questions.forEach { (id, meta) ->
            val (correctIndex, marks) = meta
            totalMarks += marks
            val chosen = selectedAnswers[id]
            when {
                chosen == null -> unanswered++
                chosen == correctIndex -> {
                    correct++
                    earned += marks
                }
                else -> {
                    incorrect++
                    deduction += marks * negativeMarkRatio
                }
            }
        }

        val finalScore = earned - deduction
        return ScoredResult(
            correctCount = correct,
            incorrectCount = incorrect,
            unansweredCount = unanswered,
            totalMarks = totalMarks,
            scoreObtained = kotlin.math.round(finalScore * 100.0) / 100.0,
            negativeDeduction = kotlin.math.round(deduction * 100.0) / 100.0
        )
    }

    fun canStartTest(tier: MembershipTier, testsTakenToday: Int, requestedQuestions: Int): Boolean {
        val dailyOk = tier.maxTestsPerDay == null || testsTakenToday < tier.maxTestsPerDay
        val countOk = requestedQuestions in 1..tier.maxQuestionsPerTest
        return dailyOk && countOk
    }

    fun canAddBookmark(tier: MembershipTier, currentBookmarkCount: Int): Boolean {
        return tier.maxBookmarks == null || currentBookmarkCount < tier.maxBookmarks
    }
}
