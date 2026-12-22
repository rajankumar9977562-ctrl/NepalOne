package com.nepalone.app.domain.repository

import com.nepalone.app.core.datastore.AppLanguage
import com.nepalone.app.core.datastore.ThemeMode
import com.nepalone.app.core.datastore.UserPreferences
import kotlinx.coroutines.flow.Flow

interface UserPreferencesRepository {
    fun observePreferences(): Flow<UserPreferences>
    suspend fun updateThemeMode(mode: ThemeMode)
    suspend fun updateLanguage(language: AppLanguage)
    suspend fun updateSelectedTrack(trackId: String?)
    suspend fun setOnboardingCompleted(completed: Boolean)
}
