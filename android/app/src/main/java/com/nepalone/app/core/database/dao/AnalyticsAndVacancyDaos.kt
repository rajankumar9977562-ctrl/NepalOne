package com.nepalone.app.core.database.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import com.nepalone.app.core.database.entity.ProvinceEntity
import com.nepalone.app.core.database.entity.StudySessionEntity
import com.nepalone.app.core.database.entity.VacancyBookmarkEntity
import com.nepalone.app.core.database.entity.VacancyEntity
import com.nepalone.app.core.database.entity.VacancyReminderEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface AnalyticsDao {

    @Query("SELECT * FROM study_sessions ORDER BY completed_at_epoch_ms DESC")
    fun observeStudySessions(): Flow<List<StudySessionEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertStudySession(session: StudySessionEntity)

    @Query("DELETE FROM study_sessions WHERE id = :sessionId")
    suspend fun deleteStudySession(sessionId: String)
}

@Dao
interface VacancyDao {

    @Query("SELECT * FROM provinces ORDER BY sort_order ASC")
    fun observeProvinces(): Flow<List<ProvinceEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertProvinces(items: List<ProvinceEntity>)

    @Query("SELECT * FROM vacancies ORDER BY id ASC")
    fun observeAllVacancies(): Flow<List<VacancyEntity>>

    @Query(
        """
        SELECT * FROM vacancies
        WHERE (:provinceId IS NULL OR province_id = :provinceId)
          AND (:category IS NULL OR category = :category)
          AND (
            :query = ''
            OR title_en LIKE '%' || :query || '%'
            OR title_ne LIKE '%' || :query || '%'
            OR organization LIKE '%' || :query || '%'
          )
        ORDER BY id ASC
        """
    )
    fun filterVacancies(
        provinceId: String?,
        category: String?,
        query: String
    ): Flow<List<VacancyEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertVacancies(items: List<VacancyEntity>)

    @Query("SELECT * FROM vacancy_bookmarks ORDER BY created_at_epoch_ms DESC")
    fun observeBookmarks(): Flow<List<VacancyBookmarkEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertBookmark(bookmark: VacancyBookmarkEntity)

    @Query("DELETE FROM vacancy_bookmarks WHERE vacancy_id = :vacancyId")
    suspend fun deleteBookmark(vacancyId: String)

    @Query("SELECT * FROM vacancy_reminders ORDER BY created_at_epoch_ms DESC")
    fun observeReminders(): Flow<List<VacancyReminderEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertReminder(reminder: VacancyReminderEntity)

    @Query("DELETE FROM vacancy_reminders WHERE vacancy_id = :vacancyId")
    suspend fun deleteReminder(vacancyId: String)
}
