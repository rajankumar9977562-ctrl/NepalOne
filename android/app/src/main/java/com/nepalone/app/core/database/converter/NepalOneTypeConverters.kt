package com.nepalone.app.core.database.converter

import androidx.room.TypeConverter
import com.nepalone.app.core.database.entity.DifficultyLevel
import com.nepalone.app.core.database.entity.SecurityBranch

class NepalOneTypeConverters {

    @TypeConverter
    fun fromDifficulty(value: DifficultyLevel): String = value.name

    @TypeConverter
    fun toDifficulty(value: String): DifficultyLevel =
        runCatching { DifficultyLevel.valueOf(value) }.getOrDefault(DifficultyLevel.MEDIUM)

    @TypeConverter
    fun fromSecurityBranch(value: SecurityBranch?): String? = value?.name

    @TypeConverter
    fun toSecurityBranch(value: String?): SecurityBranch? =
        value?.let { name ->
            runCatching { SecurityBranch.valueOf(name) }.getOrNull()
        }
}
