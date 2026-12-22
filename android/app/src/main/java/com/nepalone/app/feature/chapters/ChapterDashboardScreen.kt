package com.nepalone.app.feature.chapters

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
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.nepalone.app.R
import com.nepalone.app.core.database.entity.SecurityBranch
import com.nepalone.app.core.datastore.AppLanguage
import com.nepalone.app.domain.model.Chapter

@Composable
fun ChapterDashboardScreen(
    subjectTitle: String,
    isSecurityHub: Boolean,
    selectedBranch: SecurityBranch,
    chapters: List<Chapter>,
    language: AppLanguage,
    onSelectBranch: (SecurityBranch) -> Unit,
    onOpenChapter: (Chapter) -> Unit,
    onToggleBookmark: (Chapter) -> Unit,
    modifier: Modifier = Modifier
) {
    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text(text = subjectTitle, style = MaterialTheme.typography.headlineMedium)
        }

        if (isSecurityHub) {
            item {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(SecurityBranch.entries) { branch ->
                        FilterChip(
                            selected = selectedBranch == branch,
                            onClick = { onSelectBranch(branch) },
                            label = {
                                Text(
                                    if (language == AppLanguage.NEPALI) branch.labelNe else branch.labelEn
                                )
                            }
                        )
                    }
                }
            }
        }

        items(chapters, key = { it.id }) { chapter ->
            val title = if (language == AppLanguage.NEPALI) chapter.titleNe else chapter.titleEn
            val desc = if (language == AppLanguage.NEPALI) chapter.descriptionNe else chapter.descriptionEn

            Card(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(
                        text = "${chapter.chapterNumber}. $title",
                        style = MaterialTheme.typography.titleMedium
                    )
                    Text(
                        text = desc,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Text(
                        text = "${chapter.difficulty.name} · ${chapter.estimatedMinutes} min · ${stringResource(R.string.label_demo)}",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    LinearProgressIndicator(
                        progress = { chapter.progressPercent / 100f },
                        modifier = Modifier.fillMaxWidth()
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(onClick = { onOpenChapter(chapter) }) {
                            Text(
                                if (chapter.lastVisitedEpochMs != null) {
                                    stringResource(R.string.action_continue_learning)
                                } else {
                                    stringResource(R.string.action_start_learning)
                                }
                            )
                        }
                        OutlinedButton(onClick = { onToggleBookmark(chapter) }) {
                            Text(if (chapter.isBookmarked) "Bookmarked" else "Bookmark")
                        }
                    }
                }
            }
        }
    }
}
