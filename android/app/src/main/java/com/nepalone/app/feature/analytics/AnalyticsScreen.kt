package com.nepalone.app.feature.analytics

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
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import com.nepalone.app.core.database.dao.AnalyticsDao
import com.nepalone.app.core.database.dao.MockTestDao
import com.nepalone.app.core.database.dao.ProgressDao
import com.nepalone.app.core.database.entity.StudySessionEntity
import com.nepalone.app.core.designsystem.components.EmptyStateView
import com.nepalone.app.domain.model.AnalyticsSnapshot
import com.nepalone.app.domain.model.StudyAnalyticsEngine
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID
import javax.inject.Inject

data class AnalyticsUiState(
    val snapshot: AnalyticsSnapshot = AnalyticsSnapshot(
        totalStudySeconds = 0,
        completedChapters = 0,
        completedTests = 0,
        accuracyPercent = 0.0,
        currentStreakDays = 0,
        dailyGoalMinutes = 60,
        todayMinutes = 0,
        strongCategories = emptyList(),
        weakCategories = emptyList(),
        hasAnyActivity = false
    ),
    val dailyBarValues: List<Float> = emptyList()
)

private fun todayKey(): String =
    SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())

@HiltViewModel
class AnalyticsViewModel @Inject constructor(
    private val analyticsDao: AnalyticsDao,
    mockTestDao: MockTestDao,
    progressDao: ProgressDao
) : ViewModel() {

    private val dailyGoalMinutesFlow = MutableStateFlow(60)

    val uiState: StateFlow<AnalyticsUiState> = combine(
        analyticsDao.observeStudySessions(),
        mockTestDao.observeAttemptHistory(),
        progressDao.observeAllProgress(),
        dailyGoalMinutesFlow
    ) { sessions, attempts, progress, goalMinutes ->
        val completedChapters = progress.count { it.itemType == "CHAPTER" && it.isCompleted }
        val snap = StudyAnalyticsEngine.compute(
            sessions = sessions,
            attempts = attempts,
            completedChaptersCount = completedChapters,
            todayDateKey = todayKey(),
            dailyGoalMinutes = goalMinutes
        )
        val bars = sessions
            .groupBy { it.sessionDateKey }
            .entries
            .sortedBy { it.key }
            .takeLast(7)
            .map { entry -> entry.value.sumOf { it.durationSeconds } / 60f }
        AnalyticsUiState(snapshot = snap, dailyBarValues = bars)
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), AnalyticsUiState())

    fun setDailyGoalMinutes(minutes: Int) {
        dailyGoalMinutesFlow.value = minutes.coerceIn(15, 480)
    }

    fun saveStudySession(durationSeconds: Int, topicLabel: String = "Study Session") {
        if (durationSeconds <= 0) return
        viewModelScope.launch {
            analyticsDao.insertStudySession(
                StudySessionEntity(
                    id = "ss_${UUID.randomUUID()}",
                    subjectId = "general",
                    topicLabel = topicLabel,
                    durationSeconds = durationSeconds,
                    sessionDateKey = todayKey(),
                    completedAtEpochMs = System.currentTimeMillis()
                )
            )
        }
    }
}

@Composable
fun AnalyticsScreen(
    viewModel: AnalyticsViewModel,
    modifier: Modifier = Modifier
) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    val snap = state.snapshot

    var timerSeconds by remember { mutableIntStateOf(0) }
    var isRunning by remember { mutableStateOf(false) }

    LaunchedEffect(isRunning) {
        while (isRunning) {
            delay(1_000L)
            timerSeconds += 1
        }
    }

    val goalProgress = if (snap.dailyGoalMinutes > 0) {
        (snap.todayMinutes.toFloat() / snap.dailyGoalMinutes.toFloat()).coerceIn(0f, 1f)
    } else {
        0f
    }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text("Study Analytics", style = MaterialTheme.typography.headlineMedium)
                Text(
                    "Real statistics computed strictly from saved Room records.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        // Study Timer
        item {
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    val mins = timerSeconds / 60
                    val secs = timerSeconds % 60
                    Text("Study Timer", style = MaterialTheme.typography.titleMedium)
                    Text(
                        text = String.format(Locale.US, "%02d:%02d", mins, secs),
                        style = MaterialTheme.typography.headlineLarge
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(onClick = { isRunning = !isRunning }) {
                            Text(if (isRunning) "Pause" else if (timerSeconds > 0) "Resume" else "Start")
                        }
                        if (timerSeconds > 0) {
                            OutlinedButton(
                                onClick = {
                                    isRunning = false
                                    viewModel.saveStudySession(timerSeconds)
                                    timerSeconds = 0
                                }
                            ) {
                                Text("Stop & Save")
                            }
                        }
                    }
                }
            }
        }

        // Daily Goal
        item {
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        "Daily Goal: ${snap.todayMinutes} / ${snap.dailyGoalMinutes} min",
                        style = MaterialTheme.typography.titleMedium
                    )
                    LinearProgressIndicator(progress = { goalProgress }, modifier = Modifier.fillMaxWidth())
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf(30, 60, 120).forEach { goal ->
                            FilterChip(
                                selected = snap.dailyGoalMinutes == goal,
                                onClick = { viewModel.setDailyGoalMinutes(goal) },
                                label = { Text("${goal}m") }
                            )
                        }
                    }
                }
            }
        }

        if (!snap.hasAnyActivity) {
            item {
                EmptyStateView(
                    title = "No study history yet",
                    message = "Save a timer session, complete a chapter, or finish a mock test to see real analytics.",
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 24.dp)
                )
            }
        } else {
            item {
                Card(modifier = Modifier.fillMaxWidth()) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text("Summary", style = MaterialTheme.typography.titleMedium)
                        Text("Total Study Time: ${snap.totalStudySeconds / 60} min")
                        Text("Completed Chapters: ${snap.completedChapters}")
                        Text("Completed Mock Tests: ${snap.completedTests}")
                        Text("Question Accuracy: ${snap.accuracyPercent}%")
                        Text("Active Days Streak: ${snap.currentStreakDays}")
                    }
                }
            }

            if (state.dailyBarValues.isNotEmpty()) {
                item {
                    Card(modifier = Modifier.fillMaxWidth()) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Text("Recent Study Trend (Minutes)", style = MaterialTheme.typography.titleMedium)
                            StudyBarChart(values = state.dailyBarValues)
                        }
                    }
                }
            }
        }
    }
}
