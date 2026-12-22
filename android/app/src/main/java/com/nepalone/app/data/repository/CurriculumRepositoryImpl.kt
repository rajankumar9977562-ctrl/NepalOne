package com.nepalone.app.data.repository

import com.nepalone.app.core.common.AppResult
import com.nepalone.app.core.database.dao.CurriculumDao
import com.nepalone.app.core.database.dao.ProgressDao
import com.nepalone.app.core.database.entity.BookmarkEntity
import com.nepalone.app.core.database.entity.ExamReminderEntity
import com.nepalone.app.core.database.entity.LearningProgressEntity
import com.nepalone.app.core.database.entity.RevisionHistoryEntity
import com.nepalone.app.core.database.entity.SecurityBranch
import com.nepalone.app.core.database.entity.StudyNoteEntity
import com.nepalone.app.core.utils.DispatcherProvider
import com.nepalone.app.data.local.CurriculumDemoSeed
import com.nepalone.app.domain.model.Bookmark
import com.nepalone.app.domain.model.Chapter
import com.nepalone.app.domain.model.ExamReminder
import com.nepalone.app.domain.model.RevisionEntry
import com.nepalone.app.domain.model.StudyNote
import com.nepalone.app.domain.model.Subject
import com.nepalone.app.domain.model.Subtopic
import com.nepalone.app.domain.model.Topic
import com.nepalone.app.domain.repository.CurriculumRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.withContext
import java.util.UUID
import javax.inject.Inject

class CurriculumRepositoryImpl @Inject constructor(
    private val curriculumDao: CurriculumDao,
    private val progressDao: ProgressDao,
    private val dispatchers: DispatcherProvider
) : CurriculumRepository {

    override suspend fun seedDemoCurriculumIfEmpty(): AppResult<Unit> =
        withContext(dispatchers.io) {
            runCatching {
                if (curriculumDao.countSubjects() == 0) {
                    curriculumDao.seedCurriculum(
                        subjects = CurriculumDemoSeed.subjects,
                        chapters = CurriculumDemoSeed.chapters,
                        topics = CurriculumDemoSeed.topics,
                        subtopics = CurriculumDemoSeed.subtopics,
                        notes = CurriculumDemoSeed.notes
                    )
                }
                AppResult.Success(Unit)
            }.getOrElse { error ->
                AppResult.Error(error.message ?: "Unable to initialize demo curriculum.", error)
            }
        }

    override fun observeSubjects(): Flow<List<Subject>> = combine(
        curriculumDao.observeSubjects(),
        curriculumDao.observeAllChapters(),
        progressDao.observeAllProgress()
    ) { subjects, chapters, progress ->
        val completedChapterIds = progress
            .filter { it.itemType == "CHAPTER" && it.isCompleted }
            .map { it.chapterId }
            .toSet()

        subjects.map { s ->
            val subjectChapters = chapters.filter { it.subjectId == s.id }
            Subject(
                id = s.id,
                titleEn = s.titleEn,
                titleNe = s.titleNe,
                descriptionEn = s.descriptionEn,
                descriptionNe = s.descriptionNe,
                categoryKey = s.categoryKey,
                isSecurityHub = s.isSecurityHub,
                isDemo = s.isDemo,
                totalChapters = subjectChapters.size,
                completedChapters = subjectChapters.count { it.id in completedChapterIds }
            )
        }
    }

    override fun observeChapters(subjectId: String, branch: SecurityBranch?): Flow<List<Chapter>> {
        val chapterFlow = if (branch != null) {
            curriculumDao.observeSecurityChapters(subjectId, branch)
        } else {
            curriculumDao.observeChaptersForSubject(subjectId)
        }

        return combine(
            chapterFlow,
            progressDao.observeAllProgress(),
            progressDao.observeBookmarks()
        ) { chapters, progress, bookmarks ->
            val bookmarkedChapterIds = bookmarks.filter { it.topicId == null }.map { it.chapterId }.toSet()
            chapters.map { c ->
                val p = progress.firstOrNull { it.itemId == "CHAPTER:${c.id}" }
                Chapter(
                    id = c.id,
                    subjectId = c.subjectId,
                    securityBranch = c.securityBranch,
                    chapterNumber = c.chapterNumber,
                    titleEn = c.titleEn,
                    titleNe = c.titleNe,
                    descriptionEn = c.descriptionEn,
                    descriptionNe = c.descriptionNe,
                    difficulty = c.difficulty,
                    estimatedMinutes = c.estimatedMinutes,
                    isDemo = c.isDemo,
                    isCompleted = p?.isCompleted == true,
                    isBookmarked = c.id in bookmarkedChapterIds,
                    progressPercent = if (p?.isCompleted == true) 100 else 0,
                    lastVisitedEpochMs = p?.lastVisitedEpochMs
                )
            }
        }
    }

    override fun observeChapterDetail(chapterId: String): Flow<Chapter?> = combine(
        curriculumDao.observeChapterById(chapterId),
        progressDao.observeChapterProgress(chapterId),
        progressDao.observeBookmarks()
    ) { entity, progress, bookmarks ->
        entity?.let { c ->
            val p = progress.firstOrNull { it.itemId == "CHAPTER:${c.id}" }
            Chapter(
                id = c.id,
                subjectId = c.subjectId,
                securityBranch = c.securityBranch,
                chapterNumber = c.chapterNumber,
                titleEn = c.titleEn,
                titleNe = c.titleNe,
                descriptionEn = c.descriptionEn,
                descriptionNe = c.descriptionNe,
                difficulty = c.difficulty,
                estimatedMinutes = c.estimatedMinutes,
                isDemo = c.isDemo,
                isCompleted = p?.isCompleted == true,
                isBookmarked = bookmarks.any { it.chapterId == c.id && it.topicId == null },
                progressPercent = if (p?.isCompleted == true) 100 else 0,
                lastVisitedEpochMs = p?.lastVisitedEpochMs
            )
        }
    }

    override fun observeTopics(chapterId: String): Flow<List<Topic>> = combine(
        curriculumDao.observeTopicsForChapter(chapterId),
        curriculumDao.observeSubtopicsForChapter(chapterId),
        progressDao.observeChapterProgress(chapterId)
    ) { topics, subtopics, progress ->
        val completedIds = progress.filter { it.isCompleted }.map { it.itemId }.toSet()
        topics.map { t ->
            Topic(
                id = t.id,
                chapterId = t.chapterId,
                titleEn = t.titleEn,
                titleNe = t.titleNe,
                summaryEn = t.summaryEn,
                summaryNe = t.summaryNe,
                isCompleted = "TOPIC:${t.id}" in completedIds,
                subtopics = subtopics.filter { it.topicId == t.id }.map { s ->
                    Subtopic(
                        id = s.id,
                        topicId = s.topicId,
                        titleEn = s.titleEn,
                        titleNe = s.titleNe,
                        contentEn = s.contentEn,
                        contentNe = s.contentNe,
                        isCompleted = "SUBTOPIC:${s.id}" in completedIds
                    )
                }
            )
        }
    }

    override fun observeNotes(chapterId: String): Flow<List<StudyNote>> =
        curriculumDao.observeNotesForChapter(chapterId).map { list ->
            list.map {
                StudyNote(
                    id = it.id,
                    chapterId = it.chapterId,
                    title = it.noteTitle,
                    body = it.noteBody,
                    isImportantFact = it.isImportantFact,
                    isDemo = it.isDemo,
                    updatedAtEpochMs = it.updatedAtEpochMs
                )
            }
        }

    override fun observeBookmarks(): Flow<List<Bookmark>> =
        progressDao.observeBookmarks().map { list ->
            list.map {
                Bookmark(
                    id = it.id,
                    chapterId = it.chapterId,
                    topicId = it.topicId,
                    label = it.label,
                    createdAtEpochMs = it.createdAtEpochMs
                )
            }
        }

    override fun observeRevisions(chapterId: String): Flow<List<RevisionEntry>> =
        progressDao.observeRevisions(chapterId).map { list ->
            list.map {
                RevisionEntry(
                    id = it.id,
                    chapterId = it.chapterId,
                    summary = it.summary,
                    minutesSpent = it.minutesSpent,
                    revisedAtEpochMs = it.revisedAtEpochMs
                )
            }
        }

    override fun observeReminders(): Flow<List<ExamReminder>> =
        progressDao.observeReminders().map { list ->
            list.map {
                ExamReminder(
                    id = it.id,
                    title = it.title,
                    notes = it.notes,
                    dueEpochMs = it.dueEpochMs,
                    isCompleted = it.isCompleted
                )
            }
        }

    override fun searchChapters(query: String): Flow<List<Chapter>> =
        curriculumDao.searchChapters(query).map { list ->
            list.map { c ->
                Chapter(
                    id = c.id,
                    subjectId = c.subjectId,
                    securityBranch = c.securityBranch,
                    chapterNumber = c.chapterNumber,
                    titleEn = c.titleEn,
                    titleNe = c.titleNe,
                    descriptionEn = c.descriptionEn,
                    descriptionNe = c.descriptionNe,
                    difficulty = c.difficulty,
                    estimatedMinutes = c.estimatedMinutes,
                    isDemo = c.isDemo
                )
            }
        }

    override suspend fun toggleChapterCompleted(
        subjectId: String,
        chapterId: String,
        completed: Boolean
    ): AppResult<Unit> = withContext(dispatchers.io) {
        runCatching {
            progressDao.upsertProgress(
                LearningProgressEntity(
                    itemId = "CHAPTER:$chapterId",
                    itemType = "CHAPTER",
                    subjectId = subjectId,
                    chapterId = chapterId,
                    isCompleted = completed,
                    lastVisitedEpochMs = System.currentTimeMillis()
                )
            )
            AppResult.Success(Unit)
        }.getOrElse { AppResult.Error(it.message ?: "Unable to save chapter progress.", it) }
    }

    override suspend fun toggleTopicCompleted(
        subjectId: String,
        chapterId: String,
        topicId: String,
        completed: Boolean
    ): AppResult<Unit> = withContext(dispatchers.io) {
        runCatching {
            progressDao.upsertProgress(
                LearningProgressEntity(
                    itemId = "TOPIC:$topicId",
                    itemType = "TOPIC",
                    subjectId = subjectId,
                    chapterId = chapterId,
                    isCompleted = completed,
                    lastVisitedEpochMs = System.currentTimeMillis()
                )
            )
            AppResult.Success(Unit)
        }.getOrElse { AppResult.Error(it.message ?: "Unable to save topic progress.", it) }
    }

    override suspend fun recordChapterVisit(
        subjectId: String,
        chapterId: String,
        minutesDelta: Int
    ): AppResult<Unit> = withContext(dispatchers.io) {
        runCatching {
            val current = progressDao.observeChapterProgress(chapterId)
                .first()
                .firstOrNull { it.itemId == "CHAPTER:$chapterId" }
            progressDao.upsertProgress(
                LearningProgressEntity(
                    itemId = "CHAPTER:$chapterId",
                    itemType = "CHAPTER",
                    subjectId = subjectId,
                    chapterId = chapterId,
                    isCompleted = current?.isCompleted == true,
                    studyMinutes = (current?.studyMinutes ?: 0) + minutesDelta,
                    lastTestScorePercent = current?.lastTestScorePercent,
                    lastVisitedEpochMs = System.currentTimeMillis()
                )
            )
            AppResult.Success(Unit)
        }.getOrElse { AppResult.Error(it.message ?: "Unable to record visit.", it) }
    }

    override suspend fun toggleBookmark(
        chapterId: String,
        topicId: String?,
        label: String
    ): AppResult<Unit> = withContext(dispatchers.io) {
        runCatching {
            val id = if (topicId == null) "bm_ch_$chapterId" else "bm_tp_${chapterId}_$topicId"
            val existing = progressDao.observeBookmarks().first().any { it.id == id }
            if (existing) {
                progressDao.deleteBookmark(id)
            } else {
                progressDao.upsertBookmark(
                    BookmarkEntity(
                        id = id,
                        chapterId = chapterId,
                        topicId = topicId,
                        label = label,
                        createdAtEpochMs = System.currentTimeMillis()
                    )
                )
            }
            AppResult.Success(Unit)
        }.getOrElse { AppResult.Error(it.message ?: "Unable to update bookmark.", it) }
    }

    override suspend fun addNote(
        chapterId: String,
        title: String,
        body: String,
        isImportantFact: Boolean
    ): AppResult<Unit> = withContext(dispatchers.io) {
        runCatching {
            curriculumDao.upsertNote(
                StudyNoteEntity(
                    id = UUID.randomUUID().toString(),
                    chapterId = chapterId,
                    noteTitle = title,
                    noteBody = body,
                    isImportantFact = isImportantFact,
                    isDemo = false,
                    updatedAtEpochMs = System.currentTimeMillis()
                )
            )
            AppResult.Success(Unit)
        }.getOrElse { AppResult.Error(it.message ?: "Unable to save note.", it) }
    }

    override suspend fun logRevision(
        chapterId: String,
        summary: String,
        minutesSpent: Int
    ): AppResult<Unit> = withContext(dispatchers.io) {
        runCatching {
            progressDao.insertRevision(
                RevisionHistoryEntity(
                    id = UUID.randomUUID().toString(),
                    chapterId = chapterId,
                    summary = summary,
                    minutesSpent = minutesSpent,
                    revisedAtEpochMs = System.currentTimeMillis()
                )
            )
            AppResult.Success(Unit)
        }.getOrElse { AppResult.Error(it.message ?: "Unable to record revision.", it) }
    }

    override suspend fun saveReminder(
        title: String,
        notes: String,
        dueEpochMs: Long
    ): AppResult<Unit> = withContext(dispatchers.io) {
        runCatching {
            progressDao.upsertReminder(
                ExamReminderEntity(
                    id = UUID.randomUUID().toString(),
                    title = title,
                    notes = notes,
                    dueEpochMs = dueEpochMs
                )
            )
            AppResult.Success(Unit)
        }.getOrElse { AppResult.Error(it.message ?: "Unable to save reminder.", it) }
    }

    override suspend fun deleteReminder(reminderId: String): AppResult<Unit> =
        withContext(dispatchers.io) {
            runCatching {
                progressDao.deleteReminder(reminderId)
                AppResult.Success(Unit)
            }.getOrElse { AppResult.Error(it.message ?: "Unable to remove reminder.", it) }
        }
}
