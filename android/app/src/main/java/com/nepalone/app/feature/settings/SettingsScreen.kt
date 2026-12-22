package com.nepalone.app.feature.settings

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.nepalone.app.core.datastore.AppLanguage
import com.nepalone.app.core.datastore.ThemeMode
import com.nepalone.app.core.datastore.UserPreferences

/**
 * Full NepalOne Settings screen persisted through DataStore.
 * Never invents user profile details or claims unavailable support services are live.
 */
@Composable
fun SettingsScreen(
    preferences: UserPreferences,
    onSelectLanguage: (AppLanguage) -> Unit,
    onSelectTheme: (ThemeMode) -> Unit,
    onToggleNotifications: (Boolean) -> Unit,
    onToggleReminders: (Boolean) -> Unit,
    onTogglePrivacyOptIn: (Boolean) -> Unit,
    onSaveProfile: (name: String, email: String) -> Unit,
    onClearProfile: () -> Unit,
    modifier: Modifier = Modifier
) {
    var nameInput by remember(preferences.userName) { mutableStateOf(preferences.userName) }
    var emailInput by remember(preferences.userEmail) { mutableStateOf(preferences.userEmail) }
    var savedBanner by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = if (preferences.language == AppLanguage.NEPALI) "सेटिङहरू" else "Settings",
                    style = MaterialTheme.typography.headlineMedium
                )
                Text(
                    text = "Preferences are saved locally on your device using DataStore.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        // Language & Theme
        item {
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text("Language", style = MaterialTheme.typography.titleMedium)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        FilterChip(
                            selected = preferences.language == AppLanguage.ENGLISH,
                            onClick = { onSelectLanguage(AppLanguage.ENGLISH) },
                            label = { Text("English") }
                        )
                        FilterChip(
                            selected = preferences.language == AppLanguage.NEPALI,
                            onClick = { onSelectLanguage(AppLanguage.NEPALI) },
                            label = { Text("नेपाली") }
                        )
                    }
                    Text("Appearance", style = MaterialTheme.typography.titleMedium)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        FilterChip(
                            selected = preferences.themeMode == ThemeMode.LIGHT,
                            onClick = { onSelectTheme(ThemeMode.LIGHT) },
                            label = { Text("Light") }
                        )
                        FilterChip(
                            selected = preferences.themeMode == ThemeMode.DARK,
                            onClick = { onSelectTheme(ThemeMode.DARK) },
                            label = { Text("Dark") }
                        )
                        FilterChip(
                            selected = preferences.themeMode == ThemeMode.SYSTEM,
                            onClick = { onSelectTheme(ThemeMode.SYSTEM) },
                            label = { Text("System") }
                        )
                    }
                }
            }
        }

        // Notifications & Study Reminders
        item {
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text("Notifications & Reminders", style = MaterialTheme.typography.titleMedium)
                    SettingSwitchRow(
                        title = "App Notifications",
                        subtitle = "Allow local learning & vacancy alerts",
                        checked = preferences.notificationsEnabled,
                        onCheckedChange = onToggleNotifications
                    )
                    SettingSwitchRow(
                        title = "Study Reminders",
                        subtitle = "Daily revision reminder preference",
                        checked = preferences.studyRemindersEnabled,
                        onCheckedChange = onToggleReminders
                    )
                }
            }
        }

        // Privacy Settings
        item {
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text("Privacy Settings", style = MaterialTheme.typography.titleMedium)
                    SettingSwitchRow(
                        title = "Usage Analytics Opt-In",
                        subtitle = "Off by default. Your study records remain local in Room & DataStore.",
                        checked = preferences.privacyAnalyticsOptIn,
                        onCheckedChange = onTogglePrivacyOptIn
                    )
                }
            }
        }

        // Account Settings
        item {
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text("Account Settings", style = MaterialTheme.typography.titleMedium)
                    Text(
                        text = "Leave blank if you prefer not to store personal details locally.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    OutlinedTextField(
                        value = nameInput,
                        onValueChange = {
                            nameInput = it
                            savedBanner = false
                        },
                        label = { Text("Name (optional)") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = emailInput,
                        onValueChange = {
                            emailInput = it
                            savedBanner = false
                        },
                        label = { Text("Email (optional)") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(onClick = {
                            onSaveProfile(nameInput, emailInput)
                            savedBanner = true
                        }) {
                            Text("Save")
                        }
                        OutlinedButton(onClick = {
                            nameInput = ""
                            emailInput = ""
                            onClearProfile()
                            savedBanner = false
                        }) {
                            Text("Clear")
                        }
                    }
                    if (savedBanner) {
                        Text(
                            text = "Profile preferences saved locally.",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }
                }
            }
        }

        // About NepalOne
        item {
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Text("About NepalOne", style = MaterialTheme.typography.titleMedium)
                    Text("One Platform. Endless Possibilities.", style = MaterialTheme.typography.bodyMedium)
                    Text(
                        text = "Version 0.1.0 · Offline-first Demo architecture. No real payment or official government vacancy API is connected.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }

        // Help & Support
        item {
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Text("Help & Support", style = MaterialTheme.typography.titleMedium)
                    Text(
                        text = "Live support channel: Coming Soon. Use Demo AI Assistant for study planning tips.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
    }
}

@Composable
private fun SettingSwitchRow(
    title: String,
    subtitle: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f).padding(end = 12.dp)) {
            Text(title, style = MaterialTheme.typography.bodyLarge)
            Text(
                subtitle,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
        Switch(checked = checked, onCheckedChange = onCheckedChange)
    }
}
