package com.nepalone.app.feature.library

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.pdf.PdfRenderer
import android.net.Uri
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ArrowBack
import androidx.compose.material.icons.outlined.Bookmark
import androidx.compose.material.icons.outlined.BookmarkBorder
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.nepalone.app.core.database.entity.DocumentBookmarkEntity
import com.nepalone.app.core.database.entity.LibraryDocumentEntity
import com.nepalone.app.core.designsystem.components.ErrorStateView
import com.nepalone.app.domain.model.SmartSearchEngine
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/**
 * Native Android in-app PDF Reader built on PdfRenderer + SAF content:// URIs.
 * Renders real user-permitted PDFs only and persists last-read page and page bookmarks to Room.
 */
@Composable
fun PdfReaderScreen(
    document: LibraryDocumentEntity,
    bookmarks: List<DocumentBookmarkEntity>,
    onBack: () -> Unit,
    onPageChanged: (page: Int, detectedTotalPages: Int?) -> Unit,
    onToggleBookmarkPage: (page: Int) -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    var currentPage by remember(document.id) {
        mutableIntStateOf(document.lastPage.coerceAtLeast(1))
    }
    var totalPages by remember(document.id) {
        mutableIntStateOf(document.totalPages.coerceAtLeast(1))
    }
    var pageBitmap by remember(document.id) { mutableStateOf<Bitmap?>(null) }
    var loadError by remember(document.id) { mutableStateOf<String?>(null) }

    val rendererHolder = remember(document.uriString) {
        runCatching {
            val uri = Uri.parse(document.uriString)
            val pfd = context.contentResolver.openFileDescriptor(uri, "r")
                ?: error("Document permission expired or file unavailable.")
            Pair(pfd, PdfRenderer(pfd))
        }.getOrElse { err ->
            loadError = err.message ?: "Unable to open PDF. Re-select the file via Add PDF."
            null
        }
    }

    DisposableEffect(rendererHolder) {
        onDispose {
            runCatching { rendererHolder?.second?.close() }
            runCatching { rendererHolder?.first?.close() }
        }
    }

    LaunchedEffect(rendererHolder, currentPage) {
        val renderer = rendererHolder?.second ?: return@LaunchedEffect
        val realTotal = renderer.pageCount.coerceAtLeast(1)
        totalPages = realTotal
        val safePage = currentPage.coerceIn(1, realTotal)
        if (safePage != currentPage) {
            currentPage = safePage
            return@LaunchedEffect
        }
        val rendered = withContext(Dispatchers.IO) {
            runCatching {
                renderer.openPage(safePage - 1).use { page ->
                    val scale = 2
                    val bmp = Bitmap.createBitmap(
                        (page.width * scale).coerceAtLeast(1),
                        (page.height * scale).coerceAtLeast(1),
                        Bitmap.Config.ARGB_8888
                    )
                    Canvas(bmp).drawColor(Color.WHITE)
                    page.render(bmp, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                    bmp
                }
            }.getOrNull()
        }
        if (rendered != null) {
            pageBitmap = rendered
            loadError = null
            onPageChanged(safePage, realTotal)
        } else {
            loadError = "Could not render page $safePage."
        }
    }

    val isBookmarked = bookmarks.any { it.pageNumber == currentPage }
    val progressPercent = SmartSearchEngine.calculateReadingProgressPercent(currentPage, totalPages)

    Column(modifier = modifier.fillMaxSize()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 8.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                IconButton(onClick = onBack) {
                    Icon(Icons.Outlined.ArrowBack, contentDescription = "Back")
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = document.title,
                        style = MaterialTheme.typography.titleMedium,
                        maxLines = 1
                    )
                    Text(
                        text = "Page $currentPage of $totalPages ($progressPercent%)",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
            IconButton(onClick = { onToggleBookmarkPage(currentPage) }) {
                Icon(
                    imageVector = if (isBookmarked) Icons.Outlined.Bookmark else Icons.Outlined.BookmarkBorder,
                    contentDescription = if (isBookmarked) "Remove bookmark" else "Bookmark page"
                )
            }
        }

        LinearProgressIndicator(
            progress = { progressPercent / 100f },
            modifier = Modifier.fillMaxWidth()
        )

        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .background(MaterialTheme.colorScheme.surfaceVariant),
            contentAlignment = Alignment.Center
        ) {
            val error = loadError
            val bmp = pageBitmap
            when {
                error != null -> ErrorStateView(
                    message = error,
                    onRetry = onBack
                )
                bmp != null -> Image(
                    bitmap = bmp.asImageBitmap(),
                    contentDescription = "PDF page $currentPage",
                    contentScale = ContentScale.Fit,
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(12.dp)
                )
                else -> Text(
                    text = "Rendering page $currentPage...",
                    style = MaterialTheme.typography.bodyMedium
                )
            }
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            OutlinedButton(
                onClick = { if (currentPage > 1) currentPage -= 1 },
                enabled = currentPage > 1
            ) {
                Text("Previous")
            }
            Text(
                text = "$currentPage / $totalPages",
                style = MaterialTheme.typography.labelLarge
            )
            Button(
                onClick = { if (currentPage < totalPages) currentPage += 1 },
                enabled = currentPage < totalPages
            ) {
                Text("Next")
            }
        }
    }
}
