package com.nepalone.app.core.database.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Transaction
import com.nepalone.app.core.database.entity.InterviewPracticeEntity
import com.nepalone.app.core.database.entity.LoksewaLessonProgressEntity
import com.nepalone.app.core.database.entity.MockTestEntity
import com.nepalone.app.core.database.entity.OptionEntity
import com.nepalone.app.core.database.entity.QuestionBookmarkEntity
import com.nepalone.app.core.database.entity.QuestionEntity
import com.nepalone.app.core.database.entity.TestAttemptEntity
import com.nepalone.app.core.database.entity.UserAnswerEntity
import com.nepalone.app.core.database.entity.WritingDraftEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface MockTestDao {

    @Query("SELECT COUNT(*) FROM questions")
    suspend fun countQuestions(): Int

    @Query("SELECT * FROM questions WHERE category = :category")
    suspend fun getQuestionsByCategory(category: String): List<QuestionEntity>

    @Query("SELECT * FROM questions")
    fun observeAllQuestions(): Flow<List<QuestionEntity>>

    @Query("SELECT * FROM question_options WHERE question_id IN (:questionIds) ORDER BY option_index ASC")
    suspend fun getOptionsForQuestions(questionIds: List<String>): List<OptionEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertQuestions(questions: List<QuestionEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertOptions(options: List<OptionEntity>)

    @Transaction
    suspend fun seedQuestions(questions: List<QuestionEntity>, options: List<OptionEntity>) {
        upsertQuestions(questions)
        upsertOptions(options)
    }

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertMockTest(test: MockTestEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertAttempt(attempt: TestAttemptEntity)

    @Query("SELECT * FROM test_attempts WHERE status = 'IN_PROGRESS' ORDER BY started_at_epoch_ms DESC LIMIT 1")
    fun observeActiveAttempt(): Flow<TestAttemptEntity?>

    @Query("SELECT * FROM test_attempts ORDER BY started_at_epoch_ms DESC")
    fun observeAttemptHistory(): Flow<List<TestAttemptEntity>>

    @Query("SELECT COUNT(*) FROM test_attempts WHERE started_at_epoch_ms >= :startOfDayEpochMs")
    suspend fun countAttemptsSince(startOfDayEpochMs: Long): Int

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertAnswer(answer: UserAnswerEntity)

    @Query("SELECT * FROM user_answers WHERE attempt_id = :attemptId")
    fun observeAnswersForAttempt(attemptId: String): Flow<List<UserAnswerEntity>>

    @Query("SELECT * FROM question_bookmarks ORDER BY created_at_epoch_ms DESC")
    fun observeQuestionBookmarks(): Flow<List<QuestionBookmarkEntity>>

    @Query("SELECT COUNT(*) FROM question_bookmarks")
    suspend fun countQuestionBookmarks(): Int

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertQuestionBookmark(bookmark: QuestionBookmarkEntity)

    @Query("DELETE FROM question_bookmarks WHERE question_id = :questionId")
    suspend fun deleteQuestionBookmark(questionId: String)
}

@Dao
interface LoksewaDao {

    @Query("SELECT * FROM writing_drafts WHERE level_id = :levelId AND paper_id = :paperId ORDER BY updated_at_epoch_ms DESC")
    fun observeWritingDrafts(levelId: String, paperId: String): Flow<List<WritingDraftEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertWritingDraft(draft: WritingDraftEntity)

    @Query("SELECT * FROM interview_practices WHERE level_id = :levelId ORDER BY practiced_at_epoch_ms DESC")
    fun observeInterviewPractices(levelId: String): Flow<List<InterviewPracticeEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertInterviewPractice(practice: InterviewPracticeEntity)

    @Query("SELECT * FROM loksewa_lesson_progress WHERE level_id = :levelId")
    fun observeLessonProgress(levelId: String): Flow<List<LoksewaLessonProgressEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertLessonProgress(progress: LoksewaLessonProgressEntity)
}
