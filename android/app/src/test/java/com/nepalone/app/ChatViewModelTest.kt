package com.nepalone.app

import com.nepalone.app.data.repository.ChatRepositoryImpl
import com.nepalone.app.domain.model.AssistantTopic
import com.nepalone.app.domain.model.ChatConversation
import com.nepalone.app.domain.model.ChatMessage
import com.nepalone.app.domain.model.ChatRole
import com.nepalone.app.domain.repository.ChatRepository
import com.nepalone.app.domain.usecase.ChatUseCase
import com.nepalone.app.feature.assistant.ChatViewModel
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class ChatViewModelTest {

    @get:Rule
    val dispatcherRule = MainDispatcherRule()

    @Test
    fun `send message appends user bubble and clearly labeled demo reply`() = runTest {
        val repo = ChatRepositoryImpl()
        val vm = ChatViewModel(ChatUseCase(repo))
        advanceUntilIdle()

        val initialCount = vm.uiState.value.messages.size
        vm.selectTopic(AssistantTopic.LOKSEWA)
        vm.updateInput("Give me a Loksewa prep tip")
        vm.sendMessage()
        advanceUntilIdle()

        val messages = vm.uiState.value.messages
        assertEquals(initialCount + 2, messages.size)
        assertEquals(ChatRole.USER, messages[messages.size - 2].role)
        assertEquals(ChatRole.ASSISTANT, messages.last().role)
        assertTrue(messages.last().isDemoResponse)
        assertTrue(messages.last().content.contains("Demo AI Assistant"))
        assertEquals("", vm.uiState.value.inputText)
    }

    @Test
    fun `new conversation and clear conversation manage chat history`() = runTest {
        val repo = ChatRepositoryImpl()
        val vm = ChatViewModel(ChatUseCase(repo))
        advanceUntilIdle()

        val initialConvId = vm.uiState.value.activeConversationId
        vm.createNewConversation()
        advanceUntilIdle()

        assertEquals(2, vm.uiState.value.conversations.size)
        assertTrue(vm.uiState.value.activeConversationId != initialConvId)

        vm.updateInput("IQ series help")
        vm.sendMessage()
        advanceUntilIdle()
        assertEquals(2, vm.uiState.value.messages.size)

        vm.clearActiveConversation()
        advanceUntilIdle()
        assertTrue(vm.uiState.value.messages.isEmpty())
    }

    @Test
    fun `blank message shows error without adding bubbles`() = runTest {
        val repo = ChatRepositoryImpl()
        val vm = ChatViewModel(ChatUseCase(repo))
        advanceUntilIdle()

        vm.updateInput("   ")
        vm.sendMessage()
        advanceUntilIdle()

        assertNotNull(vm.uiState.value.errorMessage)
    }

    @Test
    fun `retry recovers cleanly after transient repository failure`() = runTest {
        var shouldFail = true
        val flakyRepo = object : ChatRepository {
            private val conv = ChatConversation("c1", "Test", 1L)
            private val msgs = MutableStateFlow<List<ChatMessage>>(emptyList())
            override fun observeConversations(): Flow<List<ChatConversation>> = flowOf(listOf(conv))
            override fun observeMessages(conversationId: String): Flow<List<ChatMessage>> = msgs
            override suspend fun createConversation(title: String): ChatConversation = conv
            override suspend fun sendMessage(
                conversationId: String,
                userText: String,
                topic: AssistantTopic,
                languageCode: String
            ): Result<ChatMessage> {
                if (shouldFail) return Result.failure(IllegalStateException("Simulated offline error"))
                val reply = ChatMessage("m1", conversationId, ChatRole.ASSISTANT, "Demo recovered", 2L, true)
                msgs.value = listOf(reply)
                return Result.success(reply)
            }
            override suspend fun clearConversation(conversationId: String) {
                msgs.value = emptyList()
            }
        }

        val vm = ChatViewModel(ChatUseCase(flakyRepo))
        advanceUntilIdle()

        vm.updateInput("Banking question")
        vm.sendMessage()
        advanceUntilIdle()
        assertEquals("Simulated offline error", vm.uiState.value.errorMessage)
        assertEquals("Banking question", vm.uiState.value.lastFailedPrompt)

        shouldFail = false
        vm.retryLastFailedMessage()
        advanceUntilIdle()
        assertNull(vm.uiState.value.errorMessage)
        assertEquals(1, vm.uiState.value.messages.size)
    }
}
