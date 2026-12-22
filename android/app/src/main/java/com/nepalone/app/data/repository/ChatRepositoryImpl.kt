package com.nepalone.app.data.repository

import com.nepalone.app.domain.model.AssistantTopic
import com.nepalone.app.domain.model.ChatConversation
import com.nepalone.app.domain.model.ChatMessage
import com.nepalone.app.domain.model.ChatRole
import com.nepalone.app.domain.repository.ChatRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.update
import java.util.UUID
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Demo-mode implementation of ChatRepository using predefined educational responses.
 * Clearly labeled Demo AI Assistant — does NOT call any real AI model or pretend to process on a server.
 */
@Singleton
class ChatRepositoryImpl @Inject constructor() : ChatRepository {

    private val defaultConvId = "conv_welcome"
    private val conversationsFlow = MutableStateFlow(
        listOf(
            ChatConversation(
                id = defaultConvId,
                title = "Welcome · Demo Study Chat",
                updatedAtEpochMs = System.currentTimeMillis()
            )
        )
    )
    private val messagesFlow = MutableStateFlow<Map<String, List<ChatMessage>>>(
        mapOf(
            defaultConvId to listOf(
                ChatMessage(
                    id = "msg_welcome",
                    conversationId = defaultConvId,
                    role = ChatRole.ASSISTANT,
                    content = "Demo AI Assistant: Choose a study topic below or type a question. Responses are predefined educational guides until a real backend is connected.",
                    timestampEpochMs = System.currentTimeMillis(),
                    isDemoResponse = true
                )
            )
        )
    )

    override fun observeConversations(): Flow<List<ChatConversation>> = conversationsFlow

    override fun observeMessages(conversationId: String): Flow<List<ChatMessage>> =
        messagesFlow.map { map -> map[conversationId].orEmpty() }

    override suspend fun createConversation(title: String): ChatConversation {
        val conv = ChatConversation(
            id = "conv_${UUID.randomUUID()}",
            title = title,
            updatedAtEpochMs = System.currentTimeMillis()
        )
        conversationsFlow.update { current -> listOf(conv) + current }
        messagesFlow.update { current -> current + (conv.id to emptyList()) }
        return conv
    }

    override suspend fun sendMessage(
        conversationId: String,
        userText: String,
        topic: AssistantTopic,
        languageCode: String
    ): Result<ChatMessage> {
        val now = System.currentTimeMillis()
        val trimmed = userText.trim()
        if (trimmed.isEmpty()) {
            return Result.failure(IllegalArgumentException("Please enter a study question first."))
        }
        val userMessage = ChatMessage(
            id = "msg_${UUID.randomUUID()}",
            conversationId = conversationId,
            role = ChatRole.USER,
            content = trimmed,
            timestampEpochMs = now,
            isDemoResponse = false
        )
        val replyText = buildPredefinedReply(trimmed, topic, languageCode)
        val assistantMessage = ChatMessage(
            id = "msg_${UUID.randomUUID()}",
            conversationId = conversationId,
            role = ChatRole.ASSISTANT,
            content = replyText,
            timestampEpochMs = now + 1,
            isDemoResponse = true
        )

        messagesFlow.update { current ->
            val existing = current[conversationId].orEmpty()
            current + (conversationId to (existing + userMessage + assistantMessage))
        }
        conversationsFlow.update { list ->
            list.map {
                if (it.id == conversationId) {
                    val newTitle = if (it.title.startsWith("New Study Chat")) trimmed.take(28) else it.title
                    it.copy(title = newTitle, updatedAtEpochMs = now)
                } else {
                    it
                }
            }.sortedByDescending { it.updatedAtEpochMs }
        }
        return Result.success(assistantMessage)
    }

    override suspend fun clearConversation(conversationId: String) {
        messagesFlow.update { current -> current + (conversationId to emptyList()) }
    }

    private fun buildPredefinedReply(prompt: String, topic: AssistantTopic, languageCode: String): String {
        val q = prompt.lowercase()
        val isNepali = languageCode == "ne" || prompt.any { it in '\u0900'..'\u097F' }
        val resolvedTopic = when {
            q.contains("gk") || q.contains("everest") || q.contains("river") || q.contains("भूगोल") -> AssistantTopic.GK
            q.contains("iq") || q.contains("series") || q.contains("logic") || q.contains("तर्क") -> AssistantTopic.IQ
            q.contains("loksewa") || q.contains("kharidar") || q.contains("लोकसेवा") -> AssistantTopic.LOKSEWA
            q.contains("bank") || q.contains("nrb") || q.contains("बैंकिङ") -> AssistantTopic.BANKING
            q.contains("grammar") || q.contains("english") || q.contains("tense") -> AssistantTopic.ENGLISH
            q.contains("व्याकरण") || q.contains("नेपाली") || q.contains("समास") -> AssistantTopic.NEPALI_GRAMMAR
            q.contains("plan") || q.contains("schedule") || q.contains("योजना") -> AssistantTopic.STUDY_PLANNING
            q.contains("chapter") || q.contains("अध्याय") -> AssistantTopic.CHAPTER_EXPLANATION
            else -> topic
        }

        if (isNepali) {
            return "[डेमो AI सहायक · पूर्वनिर्धारित सामग्री]\n" + when (resolvedTopic) {
                AssistantTopic.GK -> "सामान्य ज्ञान (GK) अध्ययन टिप: भूगोल, इतिहास, संस्कृति र समसामयिक विषयलाई छोटो बुँदामा बाँडेर दैनिक २० मिनेट पुनरावलोकन गर्नुहोस्।"
                AssistantTopic.IQ -> "IQ अभ्यास टिप: संख्या श्रृंखलामा पहिले अन्तर (+, −), अनुपात (×, ÷), र वर्ग/घन ढाँचा क्रमशः जाँच गर्नुहोस्।"
                AssistantTopic.LOKSEWA -> "लोकसेवा तयारी मार्गदर्शन: प्रथम पत्र (वस्तुगत) को लागि समयबद्ध अभ्यास र द्वितीय/तृतीय पत्रको लागि परिचय → मुख्य बुँदा → निष्कर्ष संरचना अपनाउनुहोस्।"
                AssistantTopic.BANKING -> "बैंकिङ मार्गदर्शन: मौद्रिक नीति, लेखा आधारभूत, वाणिज्य बैंकका कार्य र वित्तीय साक्षरताका परिभाषाहरू स्पष्ट रूपमा दोहोर्‍याउनुहोस्।"
                AssistantTopic.ENGLISH -> "English सिकाइ टिप: दैनिक १० शब्द अर्थ र वाक्य प्रयोगसहित अभ्यास गर्नुहोस् र Subject-Verb agreement दोहोर्‍याउनुहोस्।"
                AssistantTopic.NEPALI_GRAMMAR -> "नेपाली व्याकरण टिप: पदवर्ग, कारक-विभक्ति, सन्धि, समास र शुद्ध हिज्जेलाई उदाहरणसहित अभ्यास गर्नुहोस्।"
                AssistantTopic.STUDY_PLANNING -> "अध्ययन योजना नमूना: बिहान कठिन विषय (४५ मिनेट), दिउँसो नोट/अभ्यास, बेलुका २० मिनेट पुनरावलोकन।"
                AssistantTopic.CHAPTER_EXPLANATION -> "अध्याय व्याख्या विधि: पहिले मुख्य शीर्षकहरू पढ्नुहोस्, त्यसपछि २–३ मुख्य बुँदा आफ्नै भाषामा लेखेर सारांश बनाउनुहोस्।"
                AssistantTopic.STUDY_EXPLANATION -> "अध्ययन व्याख्या विधि: कुनै पनि जटिल अवधारणालाई परिभाषा, उदाहरण र वास्तविक प्रयोग तीन चरणमा बुझ्नुहोस्।"
                AssistantTopic.LEARNING_GUIDANCE -> "सिकाइ मार्गदर्शन: Study Analytics बाट कम स्कोर भएका विषय पहिचान गरी हप्तामा दुईपटक पुनरावलोकन गर्नुहोस्।"
            }
        }

        return "[Demo AI Assistant · Predefined Guide]\n" + when (resolvedTopic) {
            AssistantTopic.GK -> "GK tip: Group facts by Nepal geography, history, constitution, and science. Pair 20 minutes of bullet revision with a timed quiz in Tests."
            AssistantTopic.IQ -> "IQ tip: For number series, check differences first, then ratios, alternating patterns, and squares/cubes before guessing."
            AssistantTopic.LOKSEWA -> "Loksewa tip: Balance objective First Paper mock drills with structured subjective outlines (Introduction -> Key Points -> Conclusion) in the Loksewa Module."
            AssistantTopic.BANKING -> "Banking tip: Focus on central vs commercial bank roles, basic accounting terms, monetary tools, and neat short-note definitions."
            AssistantTopic.ENGLISH -> "English tip: Review subject-verb agreement, prepositions, and tense consistency daily. Read one short passage and summarize it in two sentences."
            AssistantTopic.NEPALI_GRAMMAR -> "Nepali grammar tip: Practice शब्दवर्ग (parts of speech), कारक-विभक्ति, समास, and spelling rules using short daily examples."
            AssistantTopic.STUDY_EXPLANATION -> "Study explanation framework: Break any topic into (1) clear definition, (2) one concrete example, and (3) one common exam pitfall."
            AssistantTopic.CHAPTER_EXPLANATION -> "Chapter study guide: Skim headings first, write 3 key takeaways in your own words, then log a revision entry in the Learn module."
            AssistantTopic.STUDY_PLANNING -> "Daily study plan template: 45 min core chapter -> 15 min active recall notes -> 10 min break -> 20 min timed MCQ review."
            AssistantTopic.LEARNING_GUIDANCE -> "Learning guidance: Check your real scores in Analytics, focus first on weaker categories, and save hard questions as bookmarks for revision."
        }
    }
}
