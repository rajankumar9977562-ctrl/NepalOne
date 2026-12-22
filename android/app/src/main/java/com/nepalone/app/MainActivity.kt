package com.nepalone.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.getValue
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.nepalone.app.core.datastore.AppLanguage
import com.nepalone.app.core.datastore.ThemeMode
import com.nepalone.app.core.datastore.UserPreferences
import com.nepalone.app.core.datastore.UserPreferencesDataStore
import com.nepalone.app.core.designsystem.theme.NepalOneTheme
import com.nepalone.app.core.navigation.NepalOneNavHost
import dagger.hilt.android.AndroidEntryPoint
import javax.inject.Inject

/**
 * Single-activity host for the Jetpack Compose UI hierarchy.
 */
@AndroidEntryPoint
class MainActivity : ComponentActivity() {

    @Inject
    lateinit var userPreferencesDataStore: UserPreferencesDataStore

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        setContent {
            val preferences by userPreferencesDataStore.userPreferences
                .collectAsStateWithLifecycle(initialValue = UserPreferences())

            val themeMode = preferences.themeMode
            val darkTheme = when (themeMode) {
                ThemeMode.LIGHT -> false
                ThemeMode.DARK -> true
                ThemeMode.SYSTEM -> isSystemInDarkTheme()
            }
            val language = preferences.language

            NepalOneTheme(
                darkTheme = darkTheme,
                language = language
            ) {
                NepalOneNavHost(
                    currentLanguage = language,
                    currentThemeMode = themeMode,
                    onboardingCompleted = preferences.onboardingCompleted,
                    userPreferences = preferences,
                    onUpdateLanguage = { userPreferencesDataStore.setLanguage(it) },
                    onUpdateThemeMode = { userPreferencesDataStore.setThemeMode(it) },
                    onCompleteOnboarding = { userPreferencesDataStore.setOnboardingCompleted(true) },
                    onUpdateDemoPro = { userPreferencesDataStore.setDemoProEnabled(it) },
                    onUpdateDailyGoal = { userPreferencesDataStore.setDailyGoalMinutes(it) },
                    onUpdateNotifications = { userPreferencesDataStore.setNotificationsEnabled(it) },
                    onUpdateReminders = { userPreferencesDataStore.setStudyRemindersEnabled(it) },
                    onUpdatePrivacyOptIn = { userPreferencesDataStore.setPrivacyAnalyticsOptIn(it) },
                    onUpdateProfile = { name, email -> userPreferencesDataStore.updateProfile(name, email) },
                    onClearProfile = { userPreferencesDataStore.clearProfile() }
                )
            }
        }
    }
}
