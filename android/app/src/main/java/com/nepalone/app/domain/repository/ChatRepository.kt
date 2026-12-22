package com.nepalone.app.domain.repository

import com.nepalone.app.domain.model.AssistantTopic
import com.nepalone.app.domain.model.ChatConversation
import com.nepalone.app.domain.model.ChatMessage
import kotlinx.coroutines.flow.Flow

interface ChatRepository {
    fun observeConversations(): Flow<List<ChatConversation>>
    fun observeMessages(conversationId: String): Flow<List<ChatMessage>>
    suspend fun createConversation(title: String = "New Study Chat"): ChatConversation
    suspend fun sendMessage(
        conversationId: String,
        userText: String,
        topic: AssistantTopic,
        languageCode: String = "en"
    ): Result<ChatMessage>
    suspend fun clearConversation(conversationId: String)
}
