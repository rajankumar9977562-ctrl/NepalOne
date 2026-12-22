package com.nepalone.app.core.datastore

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

private val Context.nepalOneDataStore: DataStore<Preferences> by preferencesDataStore(
    name = "nepalone_user_preferences"
)

enum class ThemeMode { SYSTEM, LIGHT, DARK }
enum class AppLanguage(val code: String) { ENGLISH("en"), NEPALI("ne") }

data class UserPreferences(
    val themeMode: ThemeMode = ThemeMode.SYSTEM,
    val language: AppLanguage = AppLanguage.ENGLISH,
    val onboardingCompleted: Boolean = false,
    val selectedTrackId: String? = null,
    val userName: String = "",
    val userEmail: String = "",
    val dailyGoalMinutes: Int = 60,
    val demoProEnabled: Boolean = false,
    val notificationsEnabled: Boolean = true,
    val studyRemindersEnabled: Boolean = true,
    val privacyAnalyticsOptIn: Boolean = false
)

@Singleton
class UserPreferencesDataStore @Inject constructor(
    @ApplicationContext private val context: Context
) {
    private object Keys {
        val THEME_MODE = stringPreferencesKey("theme_mode")
        val LANGUAGE = stringPreferencesKey("language_code")
        val ONBOARDING_COMPLETED = booleanPreferencesKey("onboarding_completed")
        val SELECTED_TRACK_ID = stringPreferencesKey("selected_track_id")
        val USER_NAME = stringPreferencesKey("user_name")
        val USER_EMAIL = stringPreferencesKey("user_email")
        val DAILY_GOAL_MINUTES = intPreferencesKey("daily_goal_minutes")
        val DEMO_PRO_ENABLED = booleanPreferencesKey("demo_pro_enabled")
        val NOTIFICATIONS_ENABLED = booleanPreferencesKey("notifications_enabled")
        val STUDY_REMINDERS_ENABLED = booleanPreferencesKey("study_reminders_enabled")
        val PRIVACY_ANALYTICS_OPT_IN = booleanPreferencesKey("privacy_analytics_opt_in")
    }

    val userPreferences: Flow<UserPreferences> = context.nepalOneDataStore.data.map { prefs ->
        UserPreferences(
            themeMode = runCatching {
                ThemeMode.valueOf(prefs[Keys.THEME_MODE] ?: ThemeMode.SYSTEM.name)
            }.getOrDefault(ThemeMode.SYSTEM),
            language = when (prefs[Keys.LANGUAGE]) {
                AppLanguage.NEPALI.code -> AppLanguage.NEPALI
                else -> AppLanguage.ENGLISH
            },
            onboardingCompleted = prefs[Keys.ONBOARDING_COMPLETED] ?: false,
            selectedTrackId = prefs[Keys.SELECTED_TRACK_ID],
            userName = prefs[Keys.USER_NAME].orEmpty(),
            userEmail = prefs[Keys.USER_EMAIL].orEmpty(),
            dailyGoalMinutes = (prefs[Keys.DAILY_GOAL_MINUTES] ?: 60).coerceIn(15, 480),
            demoProEnabled = prefs[Keys.DEMO_PRO_ENABLED] ?: false,
            notificationsEnabled = prefs[Keys.NOTIFICATIONS_ENABLED] ?: true,
            studyRemindersEnabled = prefs[Keys.STUDY_REMINDERS_ENABLED] ?: true,
            privacyAnalyticsOptIn = prefs[Keys.PRIVACY_ANALYTICS_OPT_IN] ?: false
        )
    }

    suspend fun setThemeMode(mode: ThemeMode) {
        context.nepalOneDataStore.edit { prefs -> prefs[Keys.THEME_MODE] = mode.name }
    }

    suspend fun setLanguage(language: AppLanguage) {
        context.nepalOneDataStore.edit { prefs -> prefs[Keys.LANGUAGE] = language.code }
    }

    suspend fun setOnboardingCompleted(completed: Boolean) {
        context.nepalOneDataStore.edit { prefs -> prefs[Keys.ONBOARDING_COMPLETED] = completed }
    }

    suspend fun setSelectedTrackId(trackId: String?) {
        context.nepalOneDataStore.edit { prefs ->
            if (trackId == null) prefs.remove(Keys.SELECTED_TRACK_ID)
            else prefs[Keys.SELECTED_TRACK_ID] = trackId
        }
    }

    suspend fun updateProfile(name: String, email: String) {
        context.nepalOneDataStore.edit { prefs ->
            prefs[Keys.USER_NAME] = name.trim()
            prefs[Keys.USER_EMAIL] = email.trim()
        }
    }

    suspend fun clearProfile() {
        context.nepalOneDataStore.edit { prefs ->
            prefs.remove(Keys.USER_NAME)
            prefs.remove(Keys.USER_EMAIL)
        }
    }

    suspend fun setDailyGoalMinutes(minutes: Int) {
        context.nepalOneDataStore.edit { prefs ->
            prefs[Keys.DAILY_GOAL_MINUTES] = minutes.coerceIn(15, 480)
        }
    }

    suspend fun setDemoProEnabled(enabled: Boolean) {
        context.nepalOneDataStore.edit { prefs -> prefs[Keys.DEMO_PRO_ENABLED] = enabled }
    }

    suspend fun setNotificationsEnabled(enabled: Boolean) {
        context.nepalOneDataStore.edit { prefs -> prefs[Keys.NOTIFICATIONS_ENABLED] = enabled }
    }

    suspend fun setStudyRemindersEnabled(enabled: Boolean) {
        context.nepalOneDataStore.edit { prefs -> prefs[Keys.STUDY_REMINDERS_ENABLED] = enabled }
    }

    suspend fun setPrivacyAnalyticsOptIn(optIn: Boolean) {
        context.nepalOneDataStore.edit { prefs -> prefs[Keys.PRIVACY_ANALYTICS_OPT_IN] = optIn }
    }
}
