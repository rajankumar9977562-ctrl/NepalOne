package com.nepalone.app.domain.repository

import com.nepalone.app.core.database.entity.ProvinceEntity
import com.nepalone.app.core.database.entity.VacancyEntity
import kotlinx.coroutines.flow.Flow

/**
 * Vacancy access is ALWAYS FREE for all users.
 * Future verified backend API integration will implement remote sync behind this contract.
 */
interface VacancyRepository {
    fun observeProvinces(): Flow<List<ProvinceEntity>>
    fun observeVacancies(provinceId: String?, category: String?, query: String): Flow<List<VacancyEntity>>
    fun observeBookmarkedIds(): Flow<Set<String>>
    suspend fun toggleBookmark(vacancyId: String)
    suspend fun saveReminder(vacancyId: String, label: String, remindDate: String)
    suspend fun removeReminder(vacancyId: String)
}
