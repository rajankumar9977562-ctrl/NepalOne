package com.nepalone.app.feature.chapters

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.nepalone.app.core.datastore.AppLanguage
import com.nepalone.app.domain.model.Chapter
import com.nepalone.app.domain.model.Topic

private val learningSections = listOf(
    "Introduction",
    "Study Notes",
    "Important Facts",
    "Topic-wise Learning",
    "Practice MCQs",
    "Chapter Test",
    "Detailed Explanations",
    "Bookmarks",
    "Revision",
    "Learning Progress"
)

@Composable
fun ChapterLearningScreen(
    chapter: Chapter,
    topics: List<Topic>,
    language: AppLanguage,
    onToggleComplete: (Boolean) -> Unit,
    onToggleBookmark: () -> Unit,
    modifier: Modifier = Modifier
) {
    var selectedSection by remember { mutableStateOf(learningSections.first()) }
    val title = if (language == AppLanguage.NEPALI) chapter.titleNe else chapter.titleEn
    val desc = if (language == AppLanguage.NEPALI) chapter.descriptionNe else chapter.descriptionEn

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(text = title, style = MaterialTheme.typography.headlineMedium)
                Text(
                    text = "Chapter ${chapter.chapterNumber} · ${chapter.estimatedMinutes} min · Demo",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(learningSections) { section ->
                    FilterChip(
                        selected = selectedSection == section,
                        onClick = { selectedSection = section },
                        label = { Text(section) }
                    )
                }
            }
        }

        item {
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(text = selectedSection, style = MaterialTheme.typography.titleMedium)
                    when (selectedSection) {
                        "Introduction" -> Text(desc, style = MaterialTheme.typography.bodyLarge)
                        "Topic-wise Learning" -> {
                            if (topics.isEmpty()) {
                                Text("Demo topics ready to be imported.", style = MaterialTheme.typography.bodyMedium)
                            } else {
                                topics.forEach { topic ->
                                    Text(
                                        text = "• ${if (language == AppLanguage.NEPALI) topic.titleNe else topic.titleEn}",
                                        style = MaterialTheme.typography.bodyLarge
                                    )
                                }
                            }
                        }
                        "Bookmarks" -> Button(onClick = onToggleBookmark) {
                            Text(if (chapter.isBookmarked) "Remove Bookmark" else "Bookmark Chapter")
                        }
                        "Learning Progress" -> Button(
                            onClick = { onToggleComplete(!chapter.isCompleted) }
                        ) {
                            Text(if (chapter.isCompleted) "Mark Pending" else "Mark Completed")
                        }
                        else -> Text(
                            text = "Demo section placeholder. Connect verified curriculum content and questions before production release.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }
    }
}
