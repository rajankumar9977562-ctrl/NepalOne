package com.nepalone.app.core.database.entity

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(
    tableName = "study_sessions",
    indices = [Index(value = ["session_date_key"]), Index(value = ["subject_id"])]
)
data class StudySessionEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "subject_id")
    val subjectId: String,
    @ColumnInfo(name = "topic_label")
    val topicLabel: String,
    @ColumnInfo(name = "duration_seconds")
    val durationSeconds: Int,
    @ColumnInfo(name = "session_date_key")
    val sessionDateKey: String, // YYYY-MM-DD
    @ColumnInfo(name = "completed_at_epoch_ms")
    val completedAtEpochMs: Long
)

@Entity(
    tableName = "provinces",
    indices = [Index(value = ["sort_order"])]
)
data class ProvinceEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "name_en")
    val nameEn: String,
    @ColumnInfo(name = "name_ne")
    val nameNe: String,
    @ColumnInfo(name = "is_federal")
    val isFederal: Boolean = false,
    @ColumnInfo(name = "sort_order")
    val sortOrder: Int = 0
)

@Entity(
    tableName = "vacancies",
    foreignKeys = [
        ForeignKey(
            entity = ProvinceEntity::class,
            parentColumns = ["id"],
            childColumns = ["province_id"],
            onDelete = ForeignKey.RESTRICT
        )
    ],
    indices = [
        Index(value = ["province_id"]),
        Index(value = ["category"]),
        Index(value = ["is_demo"])
    ]
)
data class VacancyEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "title_en")
    val titleEn: String,
    @ColumnInfo(name = "title_ne")
    val titleNe: String,
    @ColumnInfo(name = "organization")
    val organization: String,
    @ColumnInfo(name = "province_id")
    val provinceId: String, // federal | koshi | madhesh | bagmati | gandaki | lumbini | karnali | sudurpashchim
    @ColumnInfo(name = "category")
    val category: String,
    @ColumnInfo(name = "published_date")
    val publishedDate: String,
    @ColumnInfo(name = "application_deadline")
    val applicationDeadline: String,
    @ColumnInfo(name = "deadline_status")
    val deadlineStatus: String,
    @ColumnInfo(name = "description")
    val description: String,
    @ColumnInfo(name = "official_portal_url")
    val officialPortalUrl: String = "", // Unverified URLs remain strictly empty
    @ColumnInfo(name = "is_demo")
    val isDemo: Boolean = true
)

@Entity(
    tableName = "vacancy_bookmarks",
    indices = [Index(value = ["vacancy_id"], unique = true)]
)
data class VacancyBookmarkEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "vacancy_id")
    val vacancyId: String,
    @ColumnInfo(name = "created_at_epoch_ms")
    val createdAtEpochMs: Long
)

@Entity(
    tableName = "vacancy_reminders",
    indices = [Index(value = ["vacancy_id"], unique = true)]
)
data class VacancyReminderEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "vacancy_id")
    val vacancyId: String,
    @ColumnInfo(name = "label")
    val label: String,
    @ColumnInfo(name = "remind_date")
    val remindDate: String,
    @ColumnInfo(name = "created_at_epoch_ms")
    val createdAtEpochMs: Long
)
