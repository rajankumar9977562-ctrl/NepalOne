package com.nepalone.app.domain.model

enum class ChatRole { USER, ASSISTANT }

enum class AssistantTopic(
    val id: String,
    val labelEn: String,
    val labelNe: String
) {
    GK("gk", "GK Assistance", "सामान्य ज्ञान"),
    IQ("iq", "IQ Assistance", "बौद्धिक परीक्षण"),
    LOKSEWA("loksewa", "Loksewa Prep", "लोकसेवा तयारी"),
    BANKING("banking", "Banking Guidance", "बैंकिङ मार्गदर्शन"),
    ENGLISH("english", "English Learning", "अंग्रेजी सिकाइ"),
    NEPALI_GRAMMAR("nepali_grammar", "Nepali Grammar", "नेपाली व्याकरण"),
    STUDY_EXPLANATION("study_explanation", "Study Explanations", "अध्ययन व्याख्या"),
    CHAPTER_EXPLANATION("chapter_explanation", "Chapter Explanations", "अध्याय व्याख्या"),
    STUDY_PLANNING("study_planning", "Study Planning", "अध्ययन योजना"),
    LEARNING_GUIDANCE("learning_guidance", "Learning Guidance", "सिकाइ मार्गदर्शन")
}

data class ChatMessage(
    val id: String,
    val conversationId: String,
    val role: ChatRole,
    val content: String,
    val timestampEpochMs: Long,
    val isDemoResponse: Boolean = false
)

data class ChatConversation(
    val id: String,
    val title: String,
    val updatedAtEpochMs: Long
)

data class ChatUiState(
    val conversations: List<ChatConversation> = emptyList(),
    val activeConversationId: String? = null,
    val messages: List<ChatMessage> = emptyList(),
    val inputText: String = "",
    val selectedTopic: AssistantTopic = AssistantTopic.GK,
    val isLoading: Boolean = false,
    val errorMessage: String? = null,
    val lastFailedPrompt: String? = null,
    val isDemoMode: Boolean = true
)
