package com.nepalone.app.core.database.entity

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.PrimaryKey

/**
 * Room entity representing an exam or learning track (e.g., Loksewa, Banking, Education, Security).
 */
@Entity(tableName = "learning_tracks")
data class LearningTrackEntity(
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
    @ColumnInfo(name = "is_demo")
    val isDemo: Boolean = true,
    @ColumnInfo(name = "sort_order")
    val sortOrder: Int = 0
)
