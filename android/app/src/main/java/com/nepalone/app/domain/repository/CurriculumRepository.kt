package com.nepalone.app.domain.repository

import com.nepalone.app.core.common.AppResult
import com.nepalone.app.core.database.entity.SecurityBranch
import com.nepalone.app.domain.model.Bookmark
import com.nepalone.app.domain.model.Chapter
import com.nepalone.app.domain.model.ExamReminder
import com.nepalone.app.domain.model.RevisionEntry
import com.nepalone.app.domain.model.StudyNote
import com.nepalone.app.domain.model.Subject
import com.nepalone.app.domain.model.Topic
import kotlinx.coroutines.flow.Flow

interface CurriculumRepository {
    suspend fun seedDemoCurriculumIfEmpty(): AppResult<Unit>
    fun observeSubjects(): Flow<List<Subject>>
    fun observeChapters(subjectId: String, branch: SecurityBranch? = null): Flow<List<Chapter>>
    fun observeChapterDetail(chapterId: String): Flow<Chapter?>
    fun observeTopics(chapterId: String): Flow<List<Topic>>
    fun observeNotes(chapterId: String): Flow<List<StudyNote>>
    fun observeBookmarks(): Flow<List<Bookmark>>
    fun observeRevisions(chapterId: String): Flow<List<RevisionEntry>>
    fun observeReminders(): Flow<List<ExamReminder>>
    fun searchChapters(query: String): Flow<List<Chapter>>

    suspend fun toggleChapterCompleted(subjectId: String, chapterId: String, completed: Boolean): AppResult<Unit>
    suspend fun toggleTopicCompleted(subjectId: String, chapterId: String, topicId: String, completed: Boolean): AppResult<Unit>
    suspend fun recordChapterVisit(subjectId: String, chapterId: String, minutesDelta: Int = 0): AppResult<Unit>
    suspend fun toggleBookmark(chapterId: String, topicId: String?, label: String): AppResult<Unit>
    suspend fun addNote(chapterId: String, title: String, body: String, isImportantFact: Boolean): AppResult<Unit>
    suspend fun logRevision(chapterId: String, summary: String, minutesSpent: Int): AppResult<Unit>
    suspend fun saveReminder(title: String, notes: String, dueEpochMs: Long): AppResult<Unit>
    suspend fun deleteReminder(reminderId: String): AppResult<Unit>
}
