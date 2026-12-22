package com.nepalone.app.core.database.entity

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.PrimaryKey

enum class DifficultyLevel { EASY, MEDIUM, HARD }

enum class SecurityBranch(val labelEn: String, val labelNe: String) {
    NEPAL_POLICE("Nepal Police", "नेपाल प्रहरी"),
    ARMED_POLICE_FORCE("Armed Police Force", "सशस्त्र प्रहरी बल"),
    NEPAL_ARMY("Nepal Army", "नेपाली सेना")
}

@Entity(
    tableName = "subjects",
    indices = [Index(value = ["sort_order"])]
)
data class SubjectEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "title_en")
    val titleEn: String,
    @ColumnInfo(name = "title_ne")
    val titleNe: String,
    @ColumnInfo(name = "description_en")
    val descriptionEn: String,
    @ColumnInfo(name = "description_ne")
    val descriptionNe: String,
    @ColumnInfo(name = "category_key")
    val categoryKey: String,
    @ColumnInfo(name = "is_security_hub")
    val isSecurityHub: Boolean = false,
    @ColumnInfo(name = "is_demo")
    val isDemo: Boolean = true,
    @ColumnInfo(name = "sort_order")
    val sortOrder: Int = 0
)

@Entity(
    tableName = "chapters",
    foreignKeys = [
        ForeignKey(
            entity = SubjectEntity::class,
            parentColumns = ["id"],
            childColumns = ["subject_id"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [
        Index(value = ["subject_id"]),
        Index(value = ["subject_id", "security_branch", "chapter_number"])
    ]
)
data class ChapterEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "subject_id")
    val subjectId: String,
    @ColumnInfo(name = "security_branch")
    val securityBranch: SecurityBranch? = null,
    @ColumnInfo(name = "chapter_number")
    val chapterNumber: Int,
    @ColumnInfo(name = "title_en")
    val titleEn: String,
    @ColumnInfo(name = "title_ne")
    val titleNe: String,
    @ColumnInfo(name = "description_en")
    val descriptionEn: String,
    @ColumnInfo(name = "description_ne")
    val descriptionNe: String,
    @ColumnInfo(name = "difficulty")
    val difficulty: DifficultyLevel = DifficultyLevel.MEDIUM,
    @ColumnInfo(name = "estimated_minutes")
    val estimatedMinutes: Int = 30,
    @ColumnInfo(name = "is_demo")
    val isDemo: Boolean = true
)

@Entity(
    tableName = "topics",
    foreignKeys = [
        ForeignKey(
            entity = ChapterEntity::class,
            parentColumns = ["id"],
            childColumns = ["chapter_id"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index(value = ["chapter_id", "sort_order"])]
)
data class TopicEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "chapter_id")
    val chapterId: String,
    @ColumnInfo(name = "title_en")
    val titleEn: String,
    @ColumnInfo(name = "title_ne")
    val titleNe: String,
    @ColumnInfo(name = "summary_en")
    val summaryEn: String,
    @ColumnInfo(name = "summary_ne")
    val summaryNe: String,
    @ColumnInfo(name = "sort_order")
    val sortOrder: Int = 0
)

@Entity(
    tableName = "subtopics",
    foreignKeys = [
        ForeignKey(
            entity = TopicEntity::class,
            parentColumns = ["id"],
            childColumns = ["topic_id"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index(value = ["topic_id", "sort_order"])]
)
data class SubtopicEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "topic_id")
    val topicId: String,
    @ColumnInfo(name = "title_en")
    val titleEn: String,
    @ColumnInfo(name = "title_ne")
    val titleNe: String,
    @ColumnInfo(name = "content_en")
    val contentEn: String,
    @ColumnInfo(name = "content_ne")
    val contentNe: String,
    @ColumnInfo(name = "sort_order")
    val sortOrder: Int = 0
)

@Entity(
    tableName = "study_notes",
    foreignKeys = [
        ForeignKey(
            entity = ChapterEntity::class,
            parentColumns = ["id"],
            childColumns = ["chapter_id"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index(value = ["chapter_id", "updated_at_epoch_ms"])]
)
data class StudyNoteEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "chapter_id")
    val chapterId: String,
    @ColumnInfo(name = "topic_id")
    val topicId: String? = null,
    @ColumnInfo(name = "note_title")
    val noteTitle: String,
    @ColumnInfo(name = "note_body")
    val noteBody: String,
    @ColumnInfo(name = "is_important_fact")
    val isImportantFact: Boolean = false,
    @ColumnInfo(name = "is_demo")
    val isDemo: Boolean = true,
    @ColumnInfo(name = "updated_at_epoch_ms")
    val updatedAtEpochMs: Long
)

@Entity(
    tableName = "bookmarks",
    indices = [Index(value = ["chapter_id", "topic_id"], unique = true)]
)
data class BookmarkEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "chapter_id")
    val chapterId: String,
    @ColumnInfo(name = "topic_id")
    val topicId: String? = null,
    @ColumnInfo(name = "label")
    val label: String,
    @ColumnInfo(name = "created_at_epoch_ms")
    val createdAtEpochMs: Long
)

@Entity(
    tableName = "learning_progress",
    indices = [Index(value = ["chapter_id"]), Index(value = ["last_visited_epoch_ms"])]
)
data class LearningProgressEntity(
    @PrimaryKey
    @ColumnInfo(name = "item_id")
    val itemId: String,
    @ColumnInfo(name = "item_type")
    val itemType: String, // CHAPTER | TOPIC | SUBTOPIC
    @ColumnInfo(name = "subject_id")
    val subjectId: String,
    @ColumnInfo(name = "chapter_id")
    val chapterId: String,
    @ColumnInfo(name = "is_completed")
    val isCompleted: Boolean = false,
    @ColumnInfo(name = "study_minutes")
    val studyMinutes: Int = 0,
    @ColumnInfo(name = "last_test_score_percent")
    val lastTestScorePercent: Int? = null,
    @ColumnInfo(name = "last_visited_epoch_ms")
    val lastVisitedEpochMs: Long
)

@Entity(
    tableName = "revision_history",
    foreignKeys = [
        ForeignKey(
            entity = ChapterEntity::class,
            parentColumns = ["id"],
            childColumns = ["chapter_id"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index(value = ["chapter_id", "revised_at_epoch_ms"])]
)
data class RevisionHistoryEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "chapter_id")
    val chapterId: String,
    @ColumnInfo(name = "summary")
    val summary: String,
    @ColumnInfo(name = "minutes_spent")
    val minutesSpent: Int = 0,
    @ColumnInfo(name = "revised_at_epoch_ms")
    val revisedAtEpochMs: Long
)

@Entity(
    tableName = "exam_reminders",
    indices = [Index(value = ["due_epoch_ms"])]
)
data class ExamReminderEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "title")
    val title: String,
    @ColumnInfo(name = "notes")
    val notes: String,
    @ColumnInfo(name = "due_epoch_ms")
    val dueEpochMs: Long,
    @ColumnInfo(name = "is_completed")
    val isCompleted: Boolean = false
)
