package com.nepalone.app.feature.assistant

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AddComment
import androidx.compose.material.icons.outlined.DeleteOutline
import androidx.compose.material.icons.outlined.History
import androidx.compose.material.icons.outlined.Send
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.nepalone.app.core.datastore.AppLanguage
import com.nepalone.app.core.designsystem.components.EmptyStateView
import com.nepalone.app.domain.model.AssistantTopic
import com.nepalone.app.domain.model.ChatRole
import com.nepalone.app.domain.model.ChatUiState

/**
 * Interactive educational chat screen clearly labeled as Demo AI Assistant.
 * Uses predefined local responses until a secure backend AI proxy is connected.
 */
@Composable
fun AssistantScreen(
    state: ChatUiState = ChatUiState(),
    language: AppLanguage = AppLanguage.ENGLISH,
    onInputChange: (String) -> Unit = {},
    onSelectTopic: (AssistantTopic) -> Unit = {},
    onSend: () -> Unit = {},
    onRetry: () -> Unit = {},
    onClearConversation: () -> Unit = {},
    onNewConversation: () -> Unit = {},
    onSelectConversation: (String) -> Unit = {},
    modifier: Modifier = Modifier
) {
    var showHistoryDialog by remember { mutableStateOf(false) }

    Column(modifier = modifier.fillMaxSize()) {
        // Honest Demo AI Assistant header
        Surface(
            tonalElevation = 1.dp,
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = if (language == AppLanguage.NEPALI) "डेमो AI सहायक" else "Demo AI Assistant",
                            style = MaterialTheme.typography.titleLarge
                        )
                        Text(
                            text = "Predefined educational responses · No live AI backend connected",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Row {
                        IconButton(onClick = { showHistoryDialog = true }) {
                            Icon(Icons.Outlined.History, contentDescription = "Chat history")
                        }
                        IconButton(onClick = onNewConversation) {
                            Icon(Icons.Outlined.AddComment, contentDescription = "New conversation")
                        }
                        IconButton(onClick = onClearConversation) {
                            Icon(Icons.Outlined.DeleteOutline, contentDescription = "Clear conversation")
                        }
                    }
                }
            }
        }

        // 10 Educational Topic Chips
        LazyRow(
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(AssistantTopic.entries) { topic ->
                FilterChip(
                    selected = state.selectedTopic == topic,
                    onClick = { onSelectTopic(topic) },
                    label = {
                        Text(if (language == AppLanguage.NEPALI) topic.labelNe else topic.labelEn)
                    }
                )
            }
        }

        // Messages List
        LazyColumn(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            if (state.messages.isEmpty()) {
                item {
                    EmptyStateView(
                        title = "Start a Demo Study Chat",
                        message = "Select one of the 10 study topics above and send a question for predefined educational guidance."
                    )
                }
            } else {
                items(state.messages, key = { it.id }) { msg ->
                    val isUser = msg.role == ChatRole.USER
                    Box(
                        modifier = Modifier.fillMaxWidth(),
                        contentAlignment = if (isUser) Alignment.CenterEnd else Alignment.CenterStart
                    ) {
                        Surface(
                            color = if (isUser) {
                                MaterialTheme.colorScheme.primary
                            } else {
                                MaterialTheme.colorScheme.surfaceVariant
                            },
                            contentColor = if (isUser) {
                                MaterialTheme.colorScheme.onPrimary
                            } else {
                                MaterialTheme.colorScheme.onSurfaceVariant
                            },
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier.widthIn(max = 300.dp)
                        ) {
                            Column(
                                modifier = Modifier.padding(12.dp),
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Text(
                                    text = if (isUser) "You" else "Demo AI Assistant",
                                    style = MaterialTheme.typography.labelSmall
                                )
                                Text(
                                    text = msg.content,
                                    style = MaterialTheme.typography.bodyMedium
                                )
                            }
                        }
                    }
                }
            }

            if (state.isLoading) {
                item {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        CircularProgressIndicator(modifier = Modifier.size(16.dp), strokeWidth = 2.dp)
                        Text(
                            text = "Preparing predefined demo response...",
                            style = MaterialTheme.typography.labelSmall
                        )
                    }
                }
            }
        }

        // Error Banner with Retry
        val err = state.errorMessage
        if (err != null) {
            Surface(
                color = MaterialTheme.colorScheme.errorContainer,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 4.dp),
                shape = RoundedCornerShape(10.dp)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = err,
                        color = MaterialTheme.colorScheme.onErrorContainer,
                        style = MaterialTheme.typography.bodySmall,
                        modifier = Modifier.weight(1f)
                    )
                    if (state.lastFailedPrompt != null) {
                        OutlinedButton(onClick = onRetry) {
                            Text("Retry")
                        }
                    }
                }
            }
        }

        // Input Composer
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinedTextField(
                value = state.inputText,
                onValueChange = onInputChange,
                placeholder = {
                    Text(
                        if (language == AppLanguage.NEPALI) "अध्ययन प्रश्न लेख्नुहोस्..." else "Ask a study question (Demo)..."
                    )
                },
                singleLine = true,
                modifier = Modifier.weight(1f)
            )
            Button(
                onClick = onSend,
                enabled = !state.isLoading
            ) {
                Icon(Icons.Outlined.Send, contentDescription = "Send")
            }
        }
    }

    if (showHistoryDialog) {
        AlertDialog(
            onDismissRequest = { showHistoryDialog = false },
            title = { Text("Chat History") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    state.conversations.forEach { conv ->
                        TextButton(
                            onClick = {
                                onSelectConversation(conv.id)
                                showHistoryDialog = false
                            },
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(conv.title, modifier = Modifier.fillMaxWidth())
                        }
                    }
                }
            },
            confirmButton = {
                Button(onClick = {
                    onNewConversation()
                    showHistoryDialog = false
                }) {
                    Text("New Chat")
                }
            },
            dismissButton = {
                TextButton(onClick = { showHistoryDialog = false }) {
                    Text("Close")
                }
            }
        )
    }
}
