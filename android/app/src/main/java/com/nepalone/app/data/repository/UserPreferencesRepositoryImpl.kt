package com.nepalone.app.data.repository

import com.nepalone.app.core.datastore.AppLanguage
import com.nepalone.app.core.datastore.ThemeMode
import com.nepalone.app.core.datastore.UserPreferences
import com.nepalone.app.core.datastore.UserPreferencesDataStore
import com.nepalone.app.domain.repository.UserPreferencesRepository
import kotlinx.coroutines.flow.Flow
import javax.inject.Inject

class UserPreferencesRepositoryImpl @Inject constructor(
    private val dataStore: UserPreferencesDataStore
) : UserPreferencesRepository {

    override fun observePreferences(): Flow<UserPreferences> = dataStore.userPreferences

    override suspend fun updateThemeMode(mode: ThemeMode) = dataStore.setThemeMode(mode)

    override suspend fun updateLanguage(language: AppLanguage) = dataStore.setLanguage(language)

    override suspend fun updateSelectedTrack(trackId: String?) =
        dataStore.setSelectedTrackId(trackId)

    override suspend fun setOnboardingCompleted(completed: Boolean) =
        dataStore.setOnboardingCompleted(completed)
}
