package com.nepalone.app.feature.library

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.nepalone.app.R
import com.nepalone.app.core.database.entity.LibraryDocumentEntity
import com.nepalone.app.core.designsystem.components.EmptyStateView
import com.nepalone.app.domain.model.SmartSearchEngine
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private val librarySections = listOf(
    "All Saved",
    "Recently Opened",
    "Favorites",
    "Continue Reading"
)

/**
 * Digital Library screen backed by Android Storage Access Framework (OpenDocument).
 * Never distributes copyrighted PDFs or pretends unavailable documents exist.
 */
@Composable
fun LibraryScreen(
    documents: List<LibraryDocumentEntity> = emptyList(),
    onAddDocument: (title: String, uriString: String, totalPages: Int) -> Unit = { _, _, _ -> },
    onOpenDocument: (LibraryDocumentEntity) -> Unit = {},
    onToggleFavorite: (String, Boolean) -> Unit = { _, _ -> },
    onToggleSaved: (String, Boolean) -> Unit = { _, _ -> },
    onDeleteDocument: (String) -> Unit = {},
    onSearchQueryChange: (String) -> Unit = {},
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    var selectedSection by remember { mutableStateOf(librarySections.first()) }
    var searchQuery by remember { mutableStateOf("") }
    var detailDoc by remember { mutableStateOf<LibraryDocumentEntity?>(null) }

    val pdfPickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocument()
    ) { uri: Uri? ->
        if (uri != null) {
            PdfDocumentHelper.persistReadPermission(context, uri)
            val displayName = PdfDocumentHelper.resolveDisplayName(context, uri)
            val detectedPages = PdfDocumentHelper.readPageCount(context, uri) ?: 1
            onAddDocument(displayName, uri.toString(), detectedPages)
        }
    }

    val filteredDocuments = remember(documents, selectedSection, searchQuery) {
        val query = searchQuery.trim().lowercase()
        documents
            .filter { doc ->
                val matchesTab = when (selectedSection) {
                    "Recently Opened" -> doc.lastOpenedEpochMs != null
                    "Favorites" -> doc.isFavorite
                    "Continue Reading" -> doc.lastOpenedEpochMs != null && doc.lastPage < doc.totalPages
                    else -> doc.isSaved
                }
                val matchesSearch = query.isEmpty() ||
                    doc.title.lowercase().contains(query) ||
                    doc.authorOrSource.lowercase().contains(query) ||
                    doc.category.lowercase().contains(query)
                matchesTab && matchesSearch
            }
            .let { list ->
                if (selectedSection == "Recently Opened" || selectedSection == "Continue Reading") {
                    list.sortedByDescending { it.lastOpenedEpochMs ?: 0L }
                } else {
                    list.sortedByDescending { it.addedAtEpochMs }
                }
            }
    }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = stringResource(R.string.nav_library),
                        style = MaterialTheme.typography.headlineMedium
                    )
                    Text(
                        text = "Permitted local PDFs only via Android SAF",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                Button(onClick = { pdfPickerLauncher.launch(arrayOf("application/pdf")) }) {
                    Text("Add PDF")
                }
            }
        }

        item {
            OutlinedTextField(
                value = searchQuery,
                onValueChange = {
                    searchQuery = it
                    onSearchQueryChange(it)
                },
                label = { Text("Search documents") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
        }

        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(librarySections) { section ->
                    FilterChip(
                        selected = selectedSection == section,
                        onClick = { selectedSection = section },
                        label = { Text(section) }
                    )
                }
            }
        }

        if (filteredDocuments.isEmpty()) {
            item {
                EmptyStateView(
                    title = "No $selectedSection yet",
                    message = stringResource(R.string.library_empty_message),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 40.dp)
                )
            }
        } else {
            items(filteredDocuments, key = { it.id }) { doc ->
                val progressPercent = SmartSearchEngine.calculateReadingProgressPercent(
                    lastPage = doc.lastPage,
                    totalPages = doc.totalPages
                )
                Card(
                    onClick = { detailDoc = doc },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(text = doc.title, style = MaterialTheme.typography.titleMedium)
                        Text(
                            text = "${doc.authorOrSource} · ${doc.category}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        LinearProgressIndicator(
                            progress = { progressPercent / 100f },
                            modifier = Modifier.fillMaxWidth()
                        )
                        Text(
                            text = "Page ${doc.lastPage} of ${doc.totalPages} ($progressPercent%)",
                            style = MaterialTheme.typography.labelSmall
                        )
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            OutlinedButton(onClick = { onOpenDocument(doc) }) {
                                Text(if (doc.lastPage > 1) "Continue" else "Open PDF")
                            }
                            TextButton(onClick = { detailDoc = doc }) {
                                Text("Details")
                            }
                            TextButton(onClick = { onToggleFavorite(doc.id, !doc.isFavorite) }) {
                                Text(if (doc.isFavorite) "Favorited" else "Favorite")
                            }
                        }
                    }
                }
            }
        }
    }

    val activeDetail = detailDoc?.let { current -> documents.firstOrNull { it.id == current.id } ?: current }
    if (activeDetail != null) {
        val lastOpenedLabel = activeDetail.lastOpenedEpochMs?.let { epoch ->
            SimpleDateFormat("dd MMM yyyy, HH:mm", Locale.getDefault()).format(Date(epoch))
        } ?: "Not opened yet"
        val pct = SmartSearchEngine.calculateReadingProgressPercent(activeDetail.lastPage, activeDetail.totalPages)

        AlertDialog(
            onDismissRequest = { detailDoc = null },
            title = { Text(activeDetail.title) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Source: ${activeDetail.authorOrSource}", style = MaterialTheme.typography.bodySmall)
                    Text("Category: ${activeDetail.category}", style = MaterialTheme.typography.bodySmall)
                    Text("Progress: Page ${activeDetail.lastPage} of ${activeDetail.totalPages} ($pct%)", style = MaterialTheme.typography.bodySmall)
                    Text("Last opened: $lastOpenedLabel", style = MaterialTheme.typography.bodySmall)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        TextButton(onClick = { onToggleSaved(activeDetail.id, !activeDetail.isSaved) }) {
                            Text(if (activeDetail.isSaved) "Remove Saved" else "Save Book")
                        }
                        TextButton(onClick = {
                            onDeleteDocument(activeDetail.id)
                            detailDoc = null
                        }) {
                            Text("Delete")
                        }
                    }
                }
            },
            confirmButton = {
                Button(onClick = {
                    detailDoc = null
                    onOpenDocument(activeDetail)
                }) {
                    Text("Open Reader")
                }
            },
            dismissButton = {
                TextButton(onClick = { detailDoc = null }) {
                    Text("Close")
                }
            }
        )
    }
}
