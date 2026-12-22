package com.nepalone.app.data.local

import com.nepalone.app.core.database.entity.DifficultyLevel
import com.nepalone.app.core.database.entity.OptionEntity
import com.nepalone.app.core.database.entity.QuestionEntity

/**
 * Bilingual Demo Question schema contract matching the 140-question dataset
 * (20 carefully checked Demo questions × 7 categories).
 * Clearly labeled DEMO — never labeled as official past examination questions.
 */
object DemoQuestionBankSpec {
    const val QUESTIONS_PER_CATEGORY = 20
    const val TOTAL_CATEGORIES = 7
    const val TOTAL_DEMO_QUESTIONS = QUESTIONS_PER_CATEGORY * TOTAL_CATEGORIES

    fun sample(): Pair<QuestionEntity, List<OptionEntity>> {
        val q = QuestionEntity(
            id = "gk_01",
            category = "gk",
            questionEn = "Which is the highest peak in the world?",
            questionNe = "विश्वको सर्वोच्च शिखर कुन हो?",
            correctOptionIndex = 0,
            explanationEn = "Mount Everest (Sagarmatha) stands at 8,848.86 meters above sea level.",
            explanationNe = "सगरमाथाको उचाइ समुद्री सतहबाट ८,८४८.८६ मिटर छ।",
            topicId = "gk_01_t1",
            chapterId = "gk_01",
            difficulty = DifficultyLevel.EASY,
            marks = 2.0,
            isDemo = true
        )
        val opts = listOf(
            OptionEntity("gk_01_o0", q.id, 0, "Mount Everest (Sagarmatha)", "सगरमाथा"),
            OptionEntity("gk_01_o1", q.id, 1, "K2", "के-टु"),
            OptionEntity("gk_01_o2", q.id, 2, "Kanchenjunga", "कञ्चनजङ्घा"),
            OptionEntity("gk_01_o3", q.id, 3, "Makalu", "मकालु")
        )
        return q to opts
    }
}
