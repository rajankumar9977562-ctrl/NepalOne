package com.nepalone.app.feature.assistant

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.nepalone.app.domain.model.AssistantTopic
import com.nepalone.app.domain.model.ChatUiState
import com.nepalone.app.domain.usecase.ChatUseCase
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

@OptIn(ExperimentalCoroutinesApi::class)
@HiltViewModel
class ChatViewModel @Inject constructor(
    private val chatUseCase: ChatUseCase
) : ViewModel() {

    private val _uiState = MutableStateFlow(ChatUiState())
    val uiState: StateFlow<ChatUiState> = _uiState.asStateFlow()

    private val activeConversationIdFlow = MutableStateFlow<String?>(null)

    init {
        viewModelScope.launch {
            chatUseCase.observeConversations().collect { conversations ->
                val currentActive = activeConversationIdFlow.value
                val nextActive = when {
                    currentActive != null && conversations.any { it.id == currentActive } -> currentActive
                    else -> conversations.firstOrNull()?.id
                }
                if (nextActive != currentActive) {
                    activeConversationIdFlow.value = nextActive
                }
                _uiState.update {
                    it.copy(
                        conversations = conversations,
                        activeConversationId = nextActive
                    )
                }
            }
        }

        viewModelScope.launch {
            activeConversationIdFlow
                .flatMapLatest { convId ->
                    if (convId == null) flowOf(emptyList())
                    else chatUseCase.observeMessages(convId)
                }
                .collect { messages ->
                    _uiState.update { it.copy(messages = messages) }
                }
        }
    }

    fun updateInput(value: String) {
        _uiState.update { it.copy(inputText = value, errorMessage = null) }
    }

    fun selectTopic(topic: AssistantTopic) {
        _uiState.update { it.copy(selectedTopic = topic) }
    }

    fun selectConversation(conversationId: String) {
        activeConversationIdFlow.value = conversationId
        _uiState.update {
            it.copy(
                activeConversationId = conversationId,
                errorMessage = null,
                lastFailedPrompt = null
            )
        }
    }

    fun createNewConversation() {
        viewModelScope.launch {
            val conv = chatUseCase.createConversation()
            activeConversationIdFlow.value = conv.id
            _uiState.update {
                it.copy(
                    activeConversationId = conv.id,
                    inputText = "",
                    errorMessage = null,
                    lastFailedPrompt = null
                )
            }
        }
    }

    fun clearActiveConversation() {
        val convId = activeConversationIdFlow.value ?: return
        viewModelScope.launch {
            chatUseCase.clearConversation(convId)
            _uiState.update { it.copy(errorMessage = null, lastFailedPrompt = null) }
        }
    }

    fun sendMessage(overrideText: String? = null, languageCode: String = "en") {
        val prompt = (overrideText ?: _uiState.value.inputText).trim()
        val convId = activeConversationIdFlow.value
        val topic = _uiState.value.selectedTopic
        if (convId == null) {
            _uiState.update { it.copy(errorMessage = "No active conversation selected.") }
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, errorMessage = null) }
            val result = chatUseCase.sendMessage(convId, prompt, topic, languageCode)
            result.fold(
                onSuccess = {
                    _uiState.update {
                        it.copy(
                            inputText = if (overrideText == null) "" else it.inputText,
                            isLoading = false,
                            errorMessage = null,
                            lastFailedPrompt = null
                        )
                    }
                },
                onFailure = { error ->
                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            errorMessage = error.message ?: "Unable to send message.",
                            lastFailedPrompt = prompt.ifEmpty { null }
                        )
                    }
                }
            )
        }
    }

    fun retryLastFailedMessage(languageCode: String = "en") {
        val prompt = _uiState.value.lastFailedPrompt ?: return
        sendMessage(overrideText = prompt, languageCode = languageCode)
    }
}
