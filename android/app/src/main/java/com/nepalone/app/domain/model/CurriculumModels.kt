package com.nepalone.app.domain.model

import com.nepalone.app.core.database.entity.DifficultyLevel
import com.nepalone.app.core.database.entity.SecurityBranch

data class Subject(
    val id: String,
    val titleEn: String,
    val titleNe: String,
    val descriptionEn: String,
    val descriptionNe: String,
    val categoryKey: String,
    val isSecurityHub: Boolean,
    val isDemo: Boolean,
    val totalChapters: Int = 0,
    val completedChapters: Int = 0
) {
    val pendingChapters: Int get() = (totalChapters - completedChapters).coerceAtLeast(0)
    val progressFraction: Float
        get() = if (totalChapters == 0) 0f else completedChapters.toFloat() / totalChapters.toFloat()
}

data class Chapter(
    val id: String,
    val subjectId: String,
    val securityBranch: SecurityBranch?,
    val chapterNumber: Int,
    val titleEn: String,
    val titleNe: String,
    val descriptionEn: String,
    val descriptionNe: String,
    val difficulty: DifficultyLevel,
    val estimatedMinutes: Int,
    val isDemo: Boolean,
    val isCompleted: Boolean = false,
    val isBookmarked: Boolean = false,
    val progressPercent: Int = 0,
    val lastVisitedEpochMs: Long? = null
)

data class Topic(
    val id: String,
    val chapterId: String,
    val titleEn: String,
    val titleNe: String,
    val summaryEn: String,
    val summaryNe: String,
    val isCompleted: Boolean = false,
    val subtopics: List<Subtopic> = emptyList()
)

data class Subtopic(
    val id: String,
    val topicId: String,
    val titleEn: String,
    val titleNe: String,
    val contentEn: String,
    val contentNe: String,
    val isCompleted: Boolean = false
)

data class StudyNote(
    val id: String,
    val chapterId: String,
    val title: String,
    val body: String,
    val isImportantFact: Boolean,
    val isDemo: Boolean,
    val updatedAtEpochMs: Long
)

data class Bookmark(
    val id: String,
    val chapterId: String,
    val topicId: String?,
    val label: String,
    val createdAtEpochMs: Long
)

data class RevisionEntry(
    val id: String,
    val chapterId: String,
    val summary: String,
    val minutesSpent: Int,
    val revisedAtEpochMs: Long
)

data class ExamReminder(
    val id: String,
    val title: String,
    val notes: String,
    val dueEpochMs: Long,
    val isCompleted: Boolean
)
