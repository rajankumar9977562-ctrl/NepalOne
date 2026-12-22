package com.nepalone.app.core.common

/**
 * Standard asynchronous UI state contract shared across NepalOne ViewModels.
 */
sealed interface UiState<out T> {
    data object Loading : UiState<Nothing>
    data class Success<T>(val data: T) : UiState<T>
    data class Empty(val message: String? = null) : UiState<Nothing>
    data class Error(
        val message: String,
        val cause: Throwable? = null,
        val isRetryable: Boolean = true
    ) : UiState<Nothing>
}
