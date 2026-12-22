package com.nepalone.app.domain.model

import com.nepalone.app.core.database.entity.ChapterEntity
import com.nepalone.app.core.database.entity.LibraryDocumentEntity
import com.nepalone.app.core.database.entity.QuestionEntity
import com.nepalone.app.core.database.entity.StudyNoteEntity
import com.nepalone.app.core.database.entity.SubjectEntity
import com.nepalone.app.core.database.entity.SubtopicEntity
import com.nepalone.app.core.database.entity.TopicEntity
import com.nepalone.app.core.database.entity.VacancyEntity

enum class SearchResultType(val label: String) {
    SUBJECT("Subjects"),
    CHAPTER("Chapters"),
    TOPIC("Topics"),
    SUBTOPIC("Subtopics"),
    QUESTION("Questions"),
    BOOK("Books"),
    MATERIAL("Materials"),
    VACANCY("Vacancies")
}

/**
 * Unified search result item.
 * PRIVACY / INTEGRITY RULE: Correct quiz answers and explanations are NEVER included.
 */
data class UnifiedSearchResult(
    val id: String,
    val type: SearchResultType,
    val titleEn: String,
    val titleNe: String,
    val subtitle: String,
    val targetId: String
)

object SmartSearchEngine {

    private fun relevanceScore(query: String, vararg fields: String): Int {
        var best = Int.MAX_VALUE
        fields.forEach { raw ->
            val value = raw.trim().lowercase()
            if (value.isEmpty()) return@forEach
            val score = when {
                value == query -> 0
                value.startsWith(query) -> 1
                value.contains(query) -> 2
                else -> Int.MAX_VALUE
            }
            if (score < best) best = score
        }
        return best
    }

    fun search(
        query: String,
        filter: SearchResultType?,
        subjects: List<SubjectEntity>,
        chapters: List<ChapterEntity>,
        topics: List<TopicEntity>,
        questions: List<QuestionEntity>,
        documents: List<LibraryDocumentEntity>,
        vacancies: List<VacancyEntity>,
        subtopics: List<SubtopicEntity> = emptyList(),
        notes: List<StudyNoteEntity> = emptyList()
    ): List<UnifiedSearchResult> {
        val q = query.trim().lowercase()
        if (q.isEmpty()) return emptyList()

        val ranked = mutableListOf<Pair<Int, UnifiedSearchResult>>()

        if (filter == null || filter == SearchResultType.SUBJECT) {
            subjects.forEach {
                val score = relevanceScore(q, it.titleEn, it.titleNe, it.descriptionEn, it.descriptionNe)
                if (score < Int.MAX_VALUE) {
                    ranked.add(
                        score to UnifiedSearchResult(
                            "sub_${it.id}",
                            SearchResultType.SUBJECT,
                            it.titleEn,
                            it.titleNe,
                            "Subject · Demo",
                            it.id
                        )
                    )
                }
            }
        }
        if (filter == null || filter == SearchResultType.CHAPTER) {
            chapters.forEach {
                val score = relevanceScore(q, it.titleEn, it.titleNe, it.descriptionEn, it.descriptionNe)
                if (score < Int.MAX_VALUE) {
                    ranked.add(
                        score to UnifiedSearchResult(
                            "ch_${it.id}",
                            SearchResultType.CHAPTER,
                            it.titleEn,
                            it.titleNe,
                            "Chapter ${it.chapterNumber} · Demo",
                            it.subjectId
                        )
                    )
                }
            }
        }
        if (filter == null || filter == SearchResultType.TOPIC) {
            topics.forEach {
                val score = relevanceScore(q, it.titleEn, it.titleNe, it.summaryEn, it.summaryNe)
                if (score < Int.MAX_VALUE) {
                    ranked.add(
                        score to UnifiedSearchResult(
                            "tp_${it.id}",
                            SearchResultType.TOPIC,
                            it.titleEn,
                            it.titleNe,
                            "Topic · Demo",
                            it.chapterId
                        )
                    )
                }
            }
        }
        if (filter == null || filter == SearchResultType.SUBTOPIC) {
            subtopics.forEach {
                val score = relevanceScore(q, it.titleEn, it.titleNe, it.contentEn, it.contentNe)
                if (score < Int.MAX_VALUE) {
                    ranked.add(
                        score to UnifiedSearchResult(
                            "stp_${it.id}",
                            SearchResultType.SUBTOPIC,
                            it.titleEn,
                            it.titleNe,
                            "Subtopic · Demo",
                            it.topicId
                        )
                    )
                }
            }
        }
        if (filter == null || filter == SearchResultType.QUESTION) {
            // Deliberately omits correctOptionIndex and explanation!
            questions.forEach {
                val score = relevanceScore(q, it.questionEn, it.questionNe, it.category)
                if (score < Int.MAX_VALUE) {
                    ranked.add(
                        score to UnifiedSearchResult(
                            id = "q_${it.id}",
                            type = SearchResultType.QUESTION,
                            titleEn = it.questionEn,
                            titleNe = it.questionNe,
                            subtitle = "Question (${it.category}) · Answer hidden in search",
                            targetId = it.category
                        )
                    )
                }
            }
        }
        if (filter == null || filter == SearchResultType.BOOK) {
            documents.forEach {
                val score = relevanceScore(q, it.title, it.authorOrSource, it.category)
                if (score < Int.MAX_VALUE) {
                    ranked.add(
                        score to UnifiedSearchResult(
                            "doc_${it.id}",
                            SearchResultType.BOOK,
                            it.title,
                            it.title,
                            "PDF · ${it.authorOrSource}",
                            it.id
                        )
                    )
                }
            }
        }
        if (filter == null || filter == SearchResultType.MATERIAL) {
            notes.forEach {
                val score = relevanceScore(q, it.noteTitle, it.noteBody)
                if (score < Int.MAX_VALUE) {
                    ranked.add(
                        score to UnifiedSearchResult(
                            "mat_${it.id}",
                            SearchResultType.MATERIAL,
                            it.noteTitle,
                            it.noteTitle,
                            if (it.isDemo) "Learning Material · Demo" else "Saved Study Note",
                            it.chapterId
                        )
                    )
                }
            }
        }
        if (filter == null || filter == SearchResultType.VACANCY) {
            vacancies.forEach {
                val score = relevanceScore(q, it.titleEn, it.titleNe, it.organization, it.category)
                if (score < Int.MAX_VALUE) {
                    ranked.add(
                        score to UnifiedSearchResult(
                            "vac_${it.id}",
                            SearchResultType.VACANCY,
                            it.titleEn,
                            it.titleNe,
                            if (it.isDemo) "Demo – Not a Real Vacancy" else it.organization,
                            it.id
                        )
                    )
                }
            }
        }

        return ranked
            .sortedBy { it.first }
            .map { it.second }
    }

    fun calculateReadingProgressPercent(lastPage: Int, totalPages: Int): Int {
        if (totalPages <= 0) return 0
        val clamped = lastPage.coerceIn(1, totalPages)
        return ((clamped.toDouble() / totalPages.toDouble()) * 100.0).toInt().coerceIn(0, 100)
    }
}
