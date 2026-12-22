package com.nepalone.app.core.database.entity

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(
    tableName = "questions",
    indices = [
        Index(value = ["category"]),
        Index(value = ["topic_id", "chapter_id"])
    ]
)
data class QuestionEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "category")
    val category: String,
    @ColumnInfo(name = "question_en")
    val questionEn: String,
    @ColumnInfo(name = "question_ne")
    val questionNe: String,
    @ColumnInfo(name = "correct_option_index")
    val correctOptionIndex: Int,
    @ColumnInfo(name = "explanation_en")
    val explanationEn: String,
    @ColumnInfo(name = "explanation_ne")
    val explanationNe: String,
    @ColumnInfo(name = "topic_id")
    val topicId: String,
    @ColumnInfo(name = "chapter_id")
    val chapterId: String,
    @ColumnInfo(name = "difficulty")
    val difficulty: DifficultyLevel = DifficultyLevel.MEDIUM,
    @ColumnInfo(name = "marks")
    val marks: Double = 2.0,
    @ColumnInfo(name = "is_demo")
    val isDemo: Boolean = true
)

@Entity(
    tableName = "question_options",
    foreignKeys = [
        ForeignKey(
            entity = QuestionEntity::class,
            parentColumns = ["id"],
            childColumns = ["question_id"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index(value = ["question_id", "option_index"], unique = true)]
)
data class OptionEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "question_id")
    val questionId: String,
    @ColumnInfo(name = "option_index")
    val optionIndex: Int,
    @ColumnInfo(name = "text_en")
    val textEn: String,
    @ColumnInfo(name = "text_ne")
    val textNe: String
)

@Entity(
    tableName = "mock_tests",
    indices = [Index(value = ["category", "created_at_epoch_ms"])]
)
data class MockTestEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "title")
    val title: String,
    @ColumnInfo(name = "category")
    val category: String,
    @ColumnInfo(name = "question_ids_csv")
    val questionIdsCsv: String,
    @ColumnInfo(name = "duration_seconds")
    val durationSeconds: Int,
    @ColumnInfo(name = "marks_per_question")
    val marksPerQuestion: Double,
    @ColumnInfo(name = "negative_mark_ratio")
    val negativeMarkRatio: Double = 0.20,
    @ColumnInfo(name = "created_at_epoch_ms")
    val createdAtEpochMs: Long
)

@Entity(
    tableName = "test_attempts",
    foreignKeys = [
        ForeignKey(
            entity = MockTestEntity::class,
            parentColumns = ["id"],
            childColumns = ["mock_test_id"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index(value = ["mock_test_id"]), Index(value = ["status"])]
)
data class TestAttemptEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "mock_test_id")
    val mockTestId: String,
    @ColumnInfo(name = "category")
    val category: String,
    @ColumnInfo(name = "status")
    val status: String, // IN_PROGRESS | SUBMITTED
    @ColumnInfo(name = "current_index")
    val currentIndex: Int = 0,
    @ColumnInfo(name = "remaining_seconds")
    val remainingSeconds: Int,
    @ColumnInfo(name = "correct_count")
    val correctCount: Int = 0,
    @ColumnInfo(name = "incorrect_count")
    val incorrectCount: Int = 0,
    @ColumnInfo(name = "unanswered_count")
    val unansweredCount: Int = 0,
    @ColumnInfo(name = "score_obtained")
    val scoreObtained: Double = 0.0,
    @ColumnInfo(name = "total_marks")
    val totalMarks: Double = 0.0,
    @ColumnInfo(name = "started_at_epoch_ms")
    val startedAtEpochMs: Long,
    @ColumnInfo(name = "submitted_at_epoch_ms")
    val submittedAtEpochMs: Long? = null
)

@Entity(
    tableName = "user_answers",
    foreignKeys = [
        ForeignKey(
            entity = TestAttemptEntity::class,
            parentColumns = ["id"],
            childColumns = ["attempt_id"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index(value = ["attempt_id", "question_id"], unique = true)]
)
data class UserAnswerEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "attempt_id")
    val attemptId: String,
    @ColumnInfo(name = "question_id")
    val questionId: String,
    @ColumnInfo(name = "selected_option_index")
    val selectedOptionIndex: Int? = null,
    @ColumnInfo(name = "is_skipped")
    val isSkipped: Boolean = false,
    @ColumnInfo(name = "is_marked_for_review")
    val isMarkedForReview: Boolean = false
)

@Entity(
    tableName = "question_bookmarks",
    indices = [Index(value = ["question_id"], unique = true)]
)
data class QuestionBookmarkEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "question_id")
    val questionId: String,
    @ColumnInfo(name = "category")
    val category: String,
    @ColumnInfo(name = "created_at_epoch_ms")
    val createdAtEpochMs: Long
)

@Entity(
    tableName = "writing_drafts",
    indices = [Index(value = ["level_id", "paper_id", "updated_at_epoch_ms"])]
)
data class WritingDraftEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "level_id")
    val levelId: String, // kharidar | nayab_subba | section_officer
    @ColumnInfo(name = "paper_id")
    val paperId: String, // paper_2 | paper_3
    @ColumnInfo(name = "prompt_title")
    val promptTitle: String,
    @ColumnInfo(name = "draft_body")
    val draftBody: String,
    @ColumnInfo(name = "word_count")
    val wordCount: Int,
    @ColumnInfo(name = "elapsed_seconds")
    val elapsedSeconds: Int,
    @ColumnInfo(name = "checklist_completed_count")
    val checklistCompletedCount: Int,
    @ColumnInfo(name = "updated_at_epoch_ms")
    val updatedAtEpochMs: Long
)

@Entity(
    tableName = "interview_practices",
    indices = [Index(value = ["level_id", "practiced_at_epoch_ms"])]
)
data class InterviewPracticeEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "level_id")
    val levelId: String,
    @ColumnInfo(name = "question_text")
    val questionText: String,
    @ColumnInfo(name = "notes")
    val notes: String,
    @ColumnInfo(name = "duration_seconds")
    val durationSeconds: Int,
    @ColumnInfo(name = "self_rating")
    val selfRating: Int, // 1..5
    @ColumnInfo(name = "practiced_at_epoch_ms")
    val practicedAtEpochMs: Long
)

@Entity(
    tableName = "loksewa_lesson_progress",
    indices = [Index(value = ["level_id", "day_number"])]
)
data class LoksewaLessonProgressEntity(
    @PrimaryKey
    @ColumnInfo(name = "lesson_id")
    val lessonId: String,
    @ColumnInfo(name = "level_id")
    val levelId: String,
    @ColumnInfo(name = "page_id")
    val pageId: String,
    @ColumnInfo(name = "day_number")
    val dayNumber: Int,
    @ColumnInfo(name = "is_completed")
    val isCompleted: Boolean,
    @ColumnInfo(name = "updated_at_epoch_ms")
    val updatedAtEpochMs: Long
)
