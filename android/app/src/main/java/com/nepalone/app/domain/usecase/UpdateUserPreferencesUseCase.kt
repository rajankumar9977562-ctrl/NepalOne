package com.nepalone.app.domain.usecase

import com.nepalone.app.core.datastore.AppLanguage
import com.nepalone.app.core.datastore.ThemeMode
import com.nepalone.app.domain.repository.UserPreferencesRepository
import javax.inject.Inject

class UpdateUserPreferencesUseCase @Inject constructor(
    private val repository: UserPreferencesRepository
) {
    suspend fun setThemeMode(mode: ThemeMode) = repository.updateThemeMode(mode)
    suspend fun setLanguage(language: AppLanguage) = repository.updateLanguage(language)
    suspend fun setSelectedTrack(trackId: String?) = repository.updateSelectedTrack(trackId)
}
