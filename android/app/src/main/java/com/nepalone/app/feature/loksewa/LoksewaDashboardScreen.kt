package com.nepalone.app.feature.loksewa

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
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

@Composable
fun LoksewaDashboardScreen(
    onOpenPaper: (LoksewaLevelId, LoksewaPageType) -> Unit,
    modifier: Modifier = Modifier
) {
    var selectedLevel by remember { mutableStateOf(LoksewaConfigs.kharidar) }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text("Loksewa Preparation", style = MaterialTheme.typography.headlineMedium)
                Text(
                    "Demo preparation structures — never claimed as official examination schedules.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(LoksewaConfigs.all, key = { it.level.id }) { cfg ->
                    FilterChip(
                        selected = selectedLevel.level == cfg.level,
                        onClick = { selectedLevel = cfg },
                        label = { Text(cfg.level.labelEn) }
                    )
                }
            }
        }

        items(selectedLevel.papers.filter { it.enabledInConfig }) { paper ->
            Card(
                onClick = { onOpenPaper(selectedLevel.level, paper.pageType) },
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Text(
                        text = "${paper.titleEn} · Demo",
                        style = MaterialTheme.typography.titleMedium
                    )
                    Text(
                        text = "${paper.titleNe} · ${paper.durationMinutes} min",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
    }
}
