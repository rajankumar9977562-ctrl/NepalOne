package com.nepalone.app.domain.usecase

import com.nepalone.app.domain.model.AssistantTopic
import com.nepalone.app.domain.model.ChatConversation
import com.nepalone.app.domain.model.ChatMessage
import com.nepalone.app.domain.repository.ChatRepository
import kotlinx.coroutines.flow.Flow
import javax.inject.Inject

class ChatUseCase @Inject constructor(
    private val repository: ChatRepository
) {
    fun observeConversations(): Flow<List<ChatConversation>> = repository.observeConversations()

    fun observeMessages(conversationId: String): Flow<List<ChatMessage>> =
        repository.observeMessages(conversationId)

    suspend fun createConversation(title: String = "New Study Chat"): ChatConversation =
        repository.createConversation(title)

    suspend fun sendMessage(
        conversationId: String,
        text: String,
        topic: AssistantTopic,
        languageCode: String = "en"
    ): Result<ChatMessage> {
        val cleaned = text.trim()
        if (cleaned.isEmpty()) {
            return Result.failure(IllegalArgumentException("Please enter a message before sending."))
        }
        return repository.sendMessage(conversationId, cleaned, topic, languageCode)
    }

    suspend fun clearConversation(conversationId: String) =
        repository.clearConversation(conversationId)
}
