package com.nepalone.app.feature.profile

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.nepalone.app.R
import com.nepalone.app.core.datastore.AppLanguage
import com.nepalone.app.core.datastore.ThemeMode
import com.nepalone.app.core.datastore.UserPreferences
import com.nepalone.app.domain.model.MembershipPlanConfig

@Composable
fun ProfileScreen(
    language: AppLanguage,
    themeMode: ThemeMode,
    bookmarksCount: Int,
    preferences: UserPreferences = UserPreferences(themeMode = themeMode, language = language),
    onSelectLanguage: (AppLanguage) -> Unit,
    onSelectTheme: (ThemeMode) -> Unit,
    onToggleDemoPro: (Boolean) -> Unit = {},
    onSelectDailyGoal: (Int) -> Unit = {},
    onOpenSettings: () -> Unit = {},
    onOpenMockTests: () -> Unit = {},
    onOpenLoksewa: () -> Unit = {},
    onOpenAnalytics: () -> Unit = {},
    onOpenSearch: () -> Unit = {},
    onOpenAssistant: () -> Unit = {},
    modifier: Modifier = Modifier
) {
    var showPaymentNotice by remember { mutableStateOf(false) }

    Column(
        modifier = modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text(
            text = stringResource(R.string.nav_profile),
            style = MaterialTheme.typography.headlineMedium
        )

        // Profile Summary (never invents name or email)
        Card(modifier = Modifier.fillMaxWidth()) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Text(
                    text = preferences.userName.ifBlank { "Student Profile (Not set)" },
                    style = MaterialTheme.typography.titleMedium
                )
                Text(
                    text = preferences.userEmail.ifBlank { "No email saved · Optional in Settings" },
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Text(
                    text = "Saved Bookmarks: $bookmarksCount · Daily Goal: ${preferences.dailyGoalMinutes} min",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                OutlinedButton(
                    onClick = onOpenSettings,
                    modifier = Modifier.padding(top = 6.dp)
                ) {
                    Text("Edit Profile & Settings")
                }
            }
        }

        // Membership Card: Free vs Demo Pro + Payment Coming Soon
        Card(modifier = Modifier.fillMaxWidth()) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text(
                    text = if (preferences.demoProEnabled) {
                        "Membership: Pro (Demo)"
                    } else {
                        "Membership: Free Plan"
                    },
                    style = MaterialTheme.typography.titleMedium
                )
                Text(
                    text = MembershipPlanConfig.DEMO_MEMBERSHIP_NOTICE,
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.primary
                )
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Preview Pro (Demo)", style = MaterialTheme.typography.bodyLarge)
                    Switch(
                        checked = preferences.demoProEnabled,
                        onCheckedChange = onToggleDemoPro
                    )
                }

                Text("Free Plan Includes:", style = MaterialTheme.typography.labelLarge)
                MembershipPlanConfig.freePlanFeatures.forEach { feature ->
                    Text("· $feature", style = MaterialTheme.typography.bodySmall)
                }

                Text("Pro Plan Includes:", style = MaterialTheme.typography.labelLarge)
                MembershipPlanConfig.proPlanFeatures.forEach { feature ->
                    Text("· $feature", style = MaterialTheme.typography.bodySmall)
                }

                Button(
                    onClick = { showPaymentNotice = true },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Upgrade to Pro (${MembershipPlanConfig.PAYMENT_STATUS_LABEL})")
                }
                if (showPaymentNotice) {
                    Text(
                        text = "Payment gateway: ${MembershipPlanConfig.PAYMENT_STATUS_LABEL}. No real payment has been processed.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }

        // Study Goal
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Daily Study Goal", style = MaterialTheme.typography.titleMedium)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(30, 60, 90, 120).forEach { goal ->
                    FilterChip(
                        selected = preferences.dailyGoalMinutes == goal,
                        onClick = { onSelectDailyGoal(goal) },
                        label = { Text("${goal}m") }
                    )
                }
            }
        }

        // Language & Theme quick toggles
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(stringResource(R.string.pref_language), style = MaterialTheme.typography.titleMedium)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FilterChip(
                    selected = language == AppLanguage.ENGLISH,
                    onClick = { onSelectLanguage(AppLanguage.ENGLISH) },
                    label = { Text("English") }
                )
                FilterChip(
                    selected = language == AppLanguage.NEPALI,
                    onClick = { onSelectLanguage(AppLanguage.NEPALI) },
                    label = { Text("नेपाली") }
                )
            }
        }

        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(stringResource(R.string.pref_theme), style = MaterialTheme.typography.titleMedium)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FilterChip(
                    selected = themeMode == ThemeMode.LIGHT,
                    onClick = { onSelectTheme(ThemeMode.LIGHT) },
                    label = { Text(stringResource(R.string.theme_light)) }
                )
                FilterChip(
                    selected = themeMode == ThemeMode.DARK,
                    onClick = { onSelectTheme(ThemeMode.DARK) },
                    label = { Text(stringResource(R.string.theme_dark)) }
                )
                FilterChip(
                    selected = themeMode == ThemeMode.SYSTEM,
                    onClick = { onSelectTheme(ThemeMode.SYSTEM) },
                    label = { Text(stringResource(R.string.theme_system)) }
                )
            }
        }

        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Study Tools", style = MaterialTheme.typography.titleMedium)
            OutlinedButton(onClick = onOpenMockTests, modifier = Modifier.fillMaxWidth()) {
                Text("Smart Mock Test Engine")
            }
            OutlinedButton(onClick = onOpenLoksewa, modifier = Modifier.fillMaxWidth()) {
                Text("Loksewa Preparation Module")
            }
            OutlinedButton(onClick = onOpenAnalytics, modifier = Modifier.fillMaxWidth()) {
                Text("Study Analytics & Timer")
            }
            OutlinedButton(onClick = onOpenSearch, modifier = Modifier.fillMaxWidth()) {
                Text("Unified Smart Search")
            }
            OutlinedButton(onClick = onOpenAssistant, modifier = Modifier.fillMaxWidth()) {
                Text("Demo AI Assistant")
            }
        }
    }
}
