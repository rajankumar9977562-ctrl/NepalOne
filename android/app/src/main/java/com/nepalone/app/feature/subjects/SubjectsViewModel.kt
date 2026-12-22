package com.nepalone.app.feature.subjects

import androidx.lifecycle.viewModelScope
import com.nepalone.app.core.common.AppResult
import com.nepalone.app.core.common.BaseViewModel
import com.nepalone.app.core.common.UiState
import com.nepalone.app.core.database.entity.SecurityBranch
import com.nepalone.app.domain.model.Chapter
import com.nepalone.app.domain.model.Subject
import com.nepalone.app.domain.model.Topic
import com.nepalone.app.domain.repository.CurriculumRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch
import javax.inject.Inject

data class CurriculumUiState(
    val subjects: List<Subject> = emptyList(),
    val searchQuery: String = "",
    val selectedCategory: String = "all",
    val activeSubjectId: String = "gk",
    val selectedSecurityBranch: SecurityBranch = SecurityBranch.NEPAL_POLICE,
    val chapters: List<Chapter> = emptyList(),
    val activeChapter: Chapter? = null,
    val activeTopics: List<Topic> = emptyList()
)

sealed interface CurriculumEffect {
    data class ShowMessage(val text: String) : CurriculumEffect
}

@HiltViewModel
class SubjectsViewModel @Inject constructor(
    private val repository: CurriculumRepository
) : BaseViewModel<UiState<CurriculumUiState>, CurriculumEffect>(UiState.Loading) {

    init {
        initializeCurriculum()
    }

    fun initializeCurriculum() {
        updateState { UiState.Loading }
        viewModelScope.launch {
            when (val seed = repository.seedDemoCurriculumIfEmpty()) {
                is AppResult.Error -> {
                    updateState { UiState.Error(seed.message, seed.throwable) }
                    return@launch
                }
                is AppResult.Success -> Unit
            }

            repository.observeSubjects()
                .catch { e ->
                    updateState { UiState.Error(e.message ?: "Unable to load subjects.", e) }
                }
                .collect { subjects ->
                    val current = (uiState.value as? UiState.Success)?.data ?: CurriculumUiState()
                    updateState {
                        UiState.Success(current.copy(subjects = subjects))
                    }
                }
        }
    }

    fun selectSubject(subjectId: String) {
        val current = (uiState.value as? UiState.Success)?.data ?: return
        val branch = if (subjectId == "security_forces") current.selectedSecurityBranch else null
        updateState { UiState.Success(current.copy(activeSubjectId = subjectId)) }
        viewModelScope.launch {
            repository.observeChapters(subjectId, branch).collect { chapters ->
                val latest = (uiState.value as? UiState.Success)?.data ?: return@collect
                updateState { UiState.Success(latest.copy(chapters = chapters)) }
            }
        }
    }

    fun selectSecurityBranch(branch: SecurityBranch) {
        val current = (uiState.value as? UiState.Success)?.data ?: return
        updateState { UiState.Success(current.copy(selectedSecurityBranch = branch)) }
        if (current.activeSubjectId == "security_forces") {
            selectSubject("security_forces")
        }
    }

    fun openChapter(subjectId: String, chapterId: String) {
        viewModelScope.launch {
            repository.recordChapterVisit(subjectId, chapterId)
            repository.observeChapterDetail(chapterId).collect { chapter ->
                val latest = (uiState.value as? UiState.Success)?.data ?: return@collect
                updateState { UiState.Success(latest.copy(activeChapter = chapter)) }
            }
        }
        viewModelScope.launch {
            repository.observeTopics(chapterId).collect { topics ->
                val latest = (uiState.value as? UiState.Success)?.data ?: return@collect
                updateState { UiState.Success(latest.copy(activeTopics = topics)) }
            }
        }
    }

    fun toggleChapterComplete(subjectId: String, chapterId: String, completed: Boolean) {
        viewModelScope.launch {
            repository.toggleChapterCompleted(subjectId, chapterId, completed)
        }
    }

    fun toggleBookmark(chapterId: String, label: String) {
        viewModelScope.launch {
            repository.toggleBookmark(chapterId, null, label)
        }
    }

    fun updateSearch(query: String) {
        val current = (uiState.value as? UiState.Success)?.data ?: return
        updateState { UiState.Success(current.copy(searchQuery = query)) }
    }
}
