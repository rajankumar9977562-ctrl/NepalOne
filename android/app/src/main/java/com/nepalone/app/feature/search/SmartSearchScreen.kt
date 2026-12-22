package com.nepalone.app.feature.search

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
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import com.nepalone.app.core.database.dao.CurriculumDao
import com.nepalone.app.core.database.dao.LibraryDao
import com.nepalone.app.core.database.dao.MockTestDao
import com.nepalone.app.core.database.dao.SearchHistoryDao
import com.nepalone.app.core.database.dao.VacancyDao
import com.nepalone.app.core.database.entity.ChapterEntity
import com.nepalone.app.core.database.entity.SearchHistoryEntity
import com.nepalone.app.core.database.entity.StudyNoteEntity
import com.nepalone.app.core.database.entity.SubjectEntity
import com.nepalone.app.core.database.entity.SubtopicEntity
import com.nepalone.app.core.database.entity.TopicEntity
import com.nepalone.app.core.datastore.AppLanguage
import com.nepalone.app.core.designsystem.components.EmptyStateView
import com.nepalone.app.domain.model.SearchResultType
import com.nepalone.app.domain.model.SmartSearchEngine
import com.nepalone.app.domain.model.UnifiedSearchResult
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.util.UUID
import javax.inject.Inject

private data class CurriculumSearchPool(
    val subjects: List<SubjectEntity>,
    val chapters: List<ChapterEntity>,
    val topics: List<TopicEntity>,
    val subtopics: List<SubtopicEntity>,
    val notes: List<StudyNoteEntity>
)

data class SmartSearchUiState(
    val query: String = "",
    val selectedFilter: SearchResultType? = null,
    val results: List<UnifiedSearchResult> = emptyList(),
    val recentSearches: List<SearchHistoryEntity> = emptyList()
)

/**
 * Unified Smart Search ViewModel powered by Room DAOs and SmartSearchEngine.
 * Correct quiz answers and explanations are NEVER returned in search results.
 */
@HiltViewModel
class SmartSearchViewModel @Inject constructor(
    curriculumDao: CurriculumDao,
    mockTestDao: MockTestDao,
    libraryDao: LibraryDao,
    vacancyDao: VacancyDao,
    private val searchHistoryDao: SearchHistoryDao
) : ViewModel() {

    private val queryFlow = MutableStateFlow("")
    private val filterFlow = MutableStateFlow<SearchResultType?>(null)

    private val curriculumPool = combine(
        curriculumDao.observeSubjects(),
        curriculumDao.observeAllChapters(),
        curriculumDao.observeAllTopics(),
        curriculumDao.observeAllSubtopics(),
        curriculumDao.observeAllNotes()
    ) { subjects, chapters, topics, subtopics, notes ->
        CurriculumSearchPool(subjects, chapters, topics, subtopics, notes)
    }

    private val referencePool = combine(
        mockTestDao.observeAllQuestions(),
        libraryDao.observeAllDocuments(),
        vacancyDao.observeAllVacancies()
    ) { questions, documents, vacancies ->
        Triple(questions, documents, vacancies)
    }

    val uiState: StateFlow<SmartSearchUiState> = combine(
        queryFlow,
        filterFlow,
        curriculumPool,
        referencePool,
        searchHistoryDao.observeRecentSearches()
    ) { query, filter, curriculum, references, history ->
        val results = SmartSearchEngine.search(
            query = query,
            filter = filter,
            subjects = curriculum.subjects,
            chapters = curriculum.chapters,
            topics = curriculum.topics,
            questions = references.first,
            documents = references.second,
            vacancies = references.third,
            subtopics = curriculum.subtopics,
            notes = curriculum.notes
        )
        SmartSearchUiState(
            query = query,
            selectedFilter = filter,
            results = results,
            recentSearches = history
        )
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), SmartSearchUiState())

    fun updateQuery(value: String) {
        queryFlow.value = value
    }

    fun selectFilter(filter: SearchResultType?) {
        filterFlow.value = filter
    }

    fun commitSearchHistory() {
        val text = queryFlow.value.trim()
        if (text.isEmpty()) return
        viewModelScope.launch {
            searchHistoryDao.upsertSearch(
                SearchHistoryEntity(
                    id = "sh_${UUID.randomUUID()}",
                    queryText = text,
                    categoryFilter = filterFlow.value?.name ?: "ALL",
                    searchedAtEpochMs = System.currentTimeMillis()
                )
            )
        }
    }

    fun clearHistory() {
        viewModelScope.launch {
            searchHistoryDao.clearAll()
        }
    }
}

private val bilingualSuggestions = listOf(
    "Nepal", "नेपाल", "Constitution", "संविधान", "Banking", "बैंकिङ", "Loksewa", "लोकसेवा"
)

@Composable
fun SmartSearchScreen(
    viewModel: SmartSearchViewModel,
    language: AppLanguage,
    onResultClick: (UnifiedSearchResult) -> Unit,
    modifier: Modifier = Modifier
) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = if (language == AppLanguage.NEPALI) "स्मार्ट खोज" else "Smart Search",
                    style = MaterialTheme.typography.headlineMedium
                )
                Text(
                    text = "Quiz answers and explanations are never revealed in search results.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        item {
            OutlinedTextField(
                value = state.query,
                onValueChange = viewModel::updateQuery,
                leadingIcon = { Icon(Icons.Outlined.Search, contentDescription = null) },
                trailingIcon = {
                    if (state.query.isNotEmpty()) {
                        IconButton(onClick = { viewModel.updateQuery("") }) {
                            Icon(Icons.Outlined.Close, contentDescription = "Clear search")
                        }
                    }
                },
                label = {
                    Text(
                        if (language == AppLanguage.NEPALI) "नेपाली वा अंग्रेजीमा खोज्नुहोस्" else "Search in English or Nepali"
                    )
                },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
        }

        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                item {
                    FilterChip(
                        selected = state.selectedFilter == null,
                        onClick = { viewModel.selectFilter(null) },
                        label = { Text("All") }
                    )
                }
                items(SearchResultType.entries) { type ->
                    FilterChip(
                        selected = state.selectedFilter == type,
                        onClick = { viewModel.selectFilter(type) },
                        label = { Text(type.label) }
                    )
                }
            }
        }

        if (state.query.isBlank()) {
            item {
                Text("Suggestions", style = MaterialTheme.typography.titleSmall)
            }
            item {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(bilingualSuggestions) { term ->
                        FilterChip(
                            selected = false,
                            onClick = {
                                viewModel.updateQuery(term)
                                viewModel.commitSearchHistory()
                            },
                            label = { Text(term) }
                        )
                    }
                }
            }
            if (state.recentSearches.isNotEmpty()) {
                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Recent Searches", style = MaterialTheme.typography.titleSmall)
                        TextButton(onClick = viewModel::clearHistory) {
                            Text("Clear")
                        }
                    }
                }
                items(state.recentSearches, key = { it.id }) { history ->
                    TextButton(
                        onClick = { viewModel.updateQuery(history.queryText) },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(history.queryText, modifier = Modifier.fillMaxWidth())
                    }
                }
            }
        } else if (state.results.isEmpty()) {
            item {
                EmptyStateView(
                    title = "No results found",
                    message = "Try another English or Nepali keyword, or switch filter to All.",
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 32.dp)
                )
            }
        } else {
            items(state.results, key = { it.id }) { item ->
                Card(
                    onClick = {
                        viewModel.commitSearchHistory()
                        onResultClick(item)
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text(
                            text = item.type.label,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Text(
                            text = if (language == AppLanguage.NEPALI) item.titleNe else item.titleEn,
                            style = MaterialTheme.typography.titleMedium
                        )
                        Text(
                            text = item.subtitle,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }
    }
}
