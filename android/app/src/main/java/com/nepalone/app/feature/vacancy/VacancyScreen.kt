package com.nepalone.app.feature.vacancy

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AccountBalance
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.nepalone.app.R
import com.nepalone.app.core.datastore.AppLanguage
import com.nepalone.app.core.designsystem.components.EmptyStateView

private val vacancyScopes = listOf(
    "Federal Government",
    "Koshi",
    "Madhesh",
    "Bagmati",
    "Gandaki",
    "Lumbini",
    "Karnali",
    "Sudurpashchim"
)

@Composable
fun VacancyScreen(
    language: AppLanguage = AppLanguage.ENGLISH,
    onOpenOfficialLinks: () -> Unit = {},
    modifier: Modifier = Modifier
) {
    val isNepali = language == AppLanguage.NEPALI
    var selectedScope by remember { mutableStateOf(vacancyScopes.first()) }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = stringResource(R.string.home_vacancy_center),
                    style = MaterialTheme.typography.headlineMedium
                )
                Text(
                    text = stringResource(R.string.vacancy_verified_only_note),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
        item {
            Card(modifier = Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(
                            text = if (isNepali) "आधिकारिक सरकारी लिङ्क केन्द्र" else "Official Government Links Center",
                            style = MaterialTheme.typography.titleSmall
                        )
                        Text(
                            text = if (isNepali) "संघीय र ७ प्रदेश लोक सेवा आयोग (.gov.np)" else "Verified .gov.np portals for Federal & 7 Provincial PSCs",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Button(onClick = onOpenOfficialLinks) {
                        Icon(Icons.Outlined.AccountBalance, contentDescription = null, modifier = Modifier.padding(end = 4.dp))
                        Text(if (isNepali) "खोल्नुहोस्" else "Open")
                    }
                }
            }
        }
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(vacancyScopes) { scope ->
                    FilterChip(
                        selected = selectedScope == scope,
                        onClick = { selectedScope = scope },
                        label = { Text(scope) }
                    )
                }
            }
        }
        item {
            EmptyStateView(
                title = "No verified notices in $selectedScope",
                message = stringResource(R.string.vacancy_empty_message),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 48.dp)
            )
        }
    }
}
