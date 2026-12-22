package com.nepalone.app.feature.mocktest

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
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.nepalone.app.domain.model.ExamCategory
import com.nepalone.app.domain.model.MembershipTier

data class MockTestSetupState(
    val selectedCategory: ExamCategory = ExamCategory.GK,
    val questionCount: Int = 20,
    val durationMinutes: Int = 20,
    val marksPerQuestion: Double = 2.0,
    val negativeMarkRatio: Double = 0.20,
    val tier: MembershipTier = MembershipTier.FREE,
    val testsTakenToday: Int = 0,
    val hasUnfinishedAttempt: Boolean = false
)

@Composable
fun MockTestHubScreen(
    state: MockTestSetupState,
    onSelectCategory: (ExamCategory) -> Unit,
    onToggleDemoPro: () -> Unit,
    onStartTest: () -> Unit,
    onResumeTest: () -> Unit,
    modifier: Modifier = Modifier
) {
    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text("Smart Mock Test Engine", style = MaterialTheme.typography.headlineMedium)
                Text(
                    "Demo Question Bank · 20 bilingual questions per category · Negative marking: -20%",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        item {
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(
                        text = if (state.tier.isDemoPro) "Tier: Demo Pro (Unlimited)" else "Tier: Free (1/day · Max 20 Q · Max 20 Bookmarks)",
                        style = MaterialTheme.typography.titleMedium
                    )
                    OutlinedButton(onClick = onToggleDemoPro) {
                        Text(if (state.tier.isDemoPro) "Switch to Free" else "Try Demo Pro")
                    }
                }
            }
        }

        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(ExamCategory.entries) { category ->
                    FilterChip(
                        selected = state.selectedCategory == category,
                        onClick = { onSelectCategory(category) },
                        label = { Text(category.labelEn) }
                    )
                }
            }
        }

        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(onClick = onStartTest) { Text("Start Mock Test") }
                if (state.hasUnfinishedAttempt) {
                    OutlinedButton(onClick = onResumeTest) { Text("Resume Test") }
                }
            }
        }
    }
}
