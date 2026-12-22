package com.nepalone.app.core.database.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Transaction
import com.nepalone.app.core.database.entity.BookmarkEntity
import com.nepalone.app.core.database.entity.ChapterEntity
import com.nepalone.app.core.database.entity.ExamReminderEntity
import com.nepalone.app.core.database.entity.LearningProgressEntity
import com.nepalone.app.core.database.entity.RevisionHistoryEntity
import com.nepalone.app.core.database.entity.SecurityBranch
import com.nepalone.app.core.database.entity.StudyNoteEntity
import com.nepalone.app.core.database.entity.SubjectEntity
import com.nepalone.app.core.database.entity.SubtopicEntity
import com.nepalone.app.core.database.entity.TopicEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface CurriculumDao {

    @Query("SELECT * FROM subjects ORDER BY sort_order ASC")
    fun observeSubjects(): Flow<List<SubjectEntity>>

    @Query("SELECT * FROM subjects WHERE id = :subjectId LIMIT 1")
    suspend fun getSubjectById(subjectId: String): SubjectEntity?

    @Query("SELECT * FROM chapters WHERE subject_id = :subjectId ORDER BY chapter_number ASC")
    fun observeChaptersForSubject(subjectId: String): Flow<List<ChapterEntity>>

    @Query(
        """
        SELECT * FROM chapters
        WHERE subject_id = :subjectId AND security_branch = :branch
        ORDER BY chapter_number ASC
        """
    )
    fun observeSecurityChapters(
        subjectId: String,
        branch: SecurityBranch
    ): Flow<List<ChapterEntity>>

    @Query("SELECT * FROM chapters ORDER BY subject_id ASC, chapter_number ASC")
    fun observeAllChapters(): Flow<List<ChapterEntity>>

    @Query("SELECT * FROM chapters WHERE id = :chapterId LIMIT 1")
    fun observeChapterById(chapterId: String): Flow<ChapterEntity?>

    @Query(
        """
        SELECT * FROM chapters
        WHERE title_en LIKE '%' || :query || '%'
           OR title_ne LIKE '%' || :query || '%'
           OR description_en LIKE '%' || :query || '%'
           OR description_ne LIKE '%' || :query || '%'
        ORDER BY chapter_number ASC
        """
    )
    fun searchChapters(query: String): Flow<List<ChapterEntity>>

    @Query("SELECT * FROM topics WHERE chapter_id = :chapterId ORDER BY sort_order ASC")
    fun observeTopicsForChapter(chapterId: String): Flow<List<TopicEntity>>

    @Query("SELECT * FROM topics ORDER BY chapter_id ASC, sort_order ASC")
    fun observeAllTopics(): Flow<List<TopicEntity>>

    @Query("SELECT * FROM subtopics ORDER BY topic_id ASC, sort_order ASC")
    fun observeAllSubtopics(): Flow<List<SubtopicEntity>>

    @Query(
        """
        SELECT s.* FROM subtopics s
        INNER JOIN topics t ON s.topic_id = t.id
        WHERE t.chapter_id = :chapterId
        ORDER BY s.sort_order ASC
        """
    )
    fun observeSubtopicsForChapter(chapterId: String): Flow<List<SubtopicEntity>>

    @Query("SELECT * FROM study_notes WHERE chapter_id = :chapterId ORDER BY updated_at_epoch_ms DESC")
    fun observeNotesForChapter(chapterId: String): Flow<List<StudyNoteEntity>>

    @Query("SELECT * FROM study_notes ORDER BY updated_at_epoch_ms DESC")
    fun observeAllNotes(): Flow<List<StudyNoteEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertSubjects(items: List<SubjectEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertChapters(items: List<ChapterEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertTopics(items: List<TopicEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertSubtopics(items: List<SubtopicEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertNotes(items: List<StudyNoteEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertNote(note: StudyNoteEntity)

    @Query("SELECT COUNT(*) FROM subjects")
    suspend fun countSubjects(): Int

    @Transaction
    suspend fun seedCurriculum(
        subjects: List<SubjectEntity>,
        chapters: List<ChapterEntity>,
        topics: List<TopicEntity>,
        subtopics: List<SubtopicEntity>,
        notes: List<StudyNoteEntity>
    ) {
        upsertSubjects(subjects)
        upsertChapters(chapters)
        upsertTopics(topics)
        upsertSubtopics(subtopics)
        upsertNotes(notes)
    }
}

@Dao
interface ProgressDao {

    @Query("SELECT * FROM learning_progress ORDER BY last_visited_epoch_ms DESC")
    fun observeAllProgress(): Flow<List<LearningProgressEntity>>

    @Query("SELECT * FROM learning_progress WHERE chapter_id = :chapterId")
    fun observeChapterProgress(chapterId: String): Flow<List<LearningProgressEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertProgress(progress: LearningProgressEntity)

    @Query("SELECT * FROM bookmarks ORDER BY created_at_epoch_ms DESC")
    fun observeBookmarks(): Flow<List<BookmarkEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertBookmark(bookmark: BookmarkEntity)

    @Query("DELETE FROM bookmarks WHERE id = :bookmarkId")
    suspend fun deleteBookmark(bookmarkId: String)

    @Query("SELECT * FROM revision_history WHERE chapter_id = :chapterId ORDER BY revised_at_epoch_ms DESC")
    fun observeRevisions(chapterId: String): Flow<List<RevisionHistoryEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertRevision(revision: RevisionHistoryEntity)

    @Query("SELECT * FROM exam_reminders ORDER BY due_epoch_ms ASC")
    fun observeReminders(): Flow<List<ExamReminderEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertReminder(reminder: ExamReminderEntity)

    @Query("DELETE FROM exam_reminders WHERE id = :reminderId")
    suspend fun deleteReminder(reminderId: String)
}
