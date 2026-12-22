package com.nepalone.app.data.remote

import com.nepalone.app.domain.model.AssistantTopic

data class AssistantRequest(
    val conversationId: String,
    val prompt: String,
    val topic: AssistantTopic,
    val languageCode: String
)

/**
 * Future-ready contract for a secure backend AI proxy service.
 * SECURITY RULE: Never place private API keys or credentials inside Android source code.
 * No live network request is executed while NepalOne operates in Demo Mode.
 */
interface AssistantRemoteService {
    suspend fun sendPrompt(request: AssistantRequest): Result<String>
}
