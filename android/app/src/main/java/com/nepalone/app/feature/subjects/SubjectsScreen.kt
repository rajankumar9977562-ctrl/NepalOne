package com.nepalone.app.feature.subjects

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Card
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.nepalone.app.R
import com.nepalone.app.core.datastore.AppLanguage
import com.nepalone.app.domain.model.Subject

@Composable
fun SubjectsScreen(
    subjects: List<Subject>,
    searchQuery: String,
    language: AppLanguage,
    onSearchChange: (String) -> Unit,
    onOpenSubject: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val filtered = subjects.filter { subject ->
        val q = searchQuery.trim().lowercase()
        q.isEmpty() ||
            subject.titleEn.lowercase().contains(q) ||
            subject.titleNe.lowercase().contains(q) ||
            subject.descriptionEn.lowercase().contains(q)
    }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = stringResource(R.string.feature_subjects),
                    style = MaterialTheme.typography.headlineMedium
                )
                Text(
                    text = stringResource(R.string.curriculum_demo_disclaimer),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = onSearchChange,
                    label = { Text(stringResource(R.string.search_subjects_hint)) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }

        items(filtered, key = { it.id }) { subject ->
            val title = if (language == AppLanguage.NEPALI) subject.titleNe else subject.titleEn
            val desc = if (language == AppLanguage.NEPALI) subject.descriptionNe else subject.descriptionEn

            Card(
                onClick = { onOpenSubject(subject.id) },
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(
                        text = if (subject.isDemo) "$title · ${stringResource(R.string.label_demo)}" else title,
                        style = MaterialTheme.typography.titleMedium
                    )
                    Text(
                        text = desc,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    LinearProgressIndicator(
                        progress = { subject.progressFraction },
                        modifier = Modifier.fillMaxWidth()
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = "Total: ${subject.totalChapters}",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Text(
                            text = "Done: ${subject.completedChapters} · Pending: ${subject.pendingChapters}",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }
    }
}
