package com.nepalone.app.feature.dashboard

import androidx.lifecycle.viewModelScope
import com.nepalone.app.core.common.AppResult
import com.nepalone.app.core.common.BaseViewModel
import com.nepalone.app.core.common.UiState
import com.nepalone.app.domain.model.LearningTrack
import com.nepalone.app.domain.usecase.ObserveLearningTracksUseCase
import com.nepalone.app.domain.usecase.SeedDemoTracksUseCase
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch
import javax.inject.Inject

sealed interface DashboardEffect {
    data class ShowMessage(val message: String) : DashboardEffect
}

@HiltViewModel
class DashboardViewModel @Inject constructor(
    private val observeLearningTracksUseCase: ObserveLearningTracksUseCase,
    private val seedDemoTracksUseCase: SeedDemoTracksUseCase
) : BaseViewModel<UiState<List<LearningTrack>>, DashboardEffect>(UiState.Loading) {

    init {
        loadTracks()
    }

    fun loadTracks() {
        updateState { UiState.Loading }
        viewModelScope.launch {
            when (val seedResult = seedDemoTracksUseCase()) {
                is AppResult.Error -> {
                    updateState { UiState.Error(seedResult.message, seedResult.throwable) }
                    return@launch
                }
                is AppResult.Success -> Unit
            }

            observeLearningTracksUseCase()
                .catch { throwable ->
                    updateState {
                        UiState.Error(
                            message = throwable.message ?: "Failed to load learning tracks.",
                            cause = throwable
                        )
                    }
                }
                .collect { tracks ->
                    updateState {
                        if (tracks.isEmpty()) {
                            UiState.Empty("No demo tracks found.")
                        } else {
                            UiState.Success(tracks)
                        }
                    }
                }
        }
    }
}
