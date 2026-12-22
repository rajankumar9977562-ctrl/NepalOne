package com.nepalone.app.feature.library

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.nepalone.app.core.database.dao.LibraryDao
import com.nepalone.app.core.database.entity.DocumentBookmarkEntity
import com.nepalone.app.core.database.entity.LibraryDocumentEntity
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.firstOrNull
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.util.UUID
import javax.inject.Inject

/**
 * Room-backed ViewModel for NepalOne Digital Library.
 * Persists SAF PDF metadata, reading progress, saved/favorite states, and page bookmarks locally.
 */
@HiltViewModel
class LibraryViewModel @Inject constructor(
    private val libraryDao: LibraryDao
) : ViewModel() {

    val documents: StateFlow<List<LibraryDocumentEntity>> = libraryDao
        .observeAllDocuments()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    fun observeBookmarksFor(docId: String): Flow<List<DocumentBookmarkEntity>> =
        libraryDao.observeDocumentBookmarks(docId)

    fun addDocument(
        title: String,
        uriString: String,
        authorOrSource: String = "Personal Study Copy",
        category: String = "General Reference",
        totalPages: Int = 1
    ) {
        val now = System.currentTimeMillis()
        viewModelScope.launch {
            libraryDao.upsertDocument(
                LibraryDocumentEntity(
                    id = "doc_${UUID.randomUUID()}",
                    title = title,
                    authorOrSource = authorOrSource,
                    category = category,
                    uriString = uriString,
                    totalPages = totalPages.coerceAtLeast(1),
                    lastPage = 1,
                    isSaved = true,
                    isFavorite = false,
                    lastOpenedEpochMs = now,
                    addedAtEpochMs = now
                )
            )
        }
    }

    fun markOpened(doc: LibraryDocumentEntity, page: Int = doc.lastPage, detectedTotalPages: Int? = null) {
        viewModelScope.launch {
            if (detectedTotalPages != null && detectedTotalPages > 0 && detectedTotalPages != doc.totalPages) {
                libraryDao.updateTotalPages(doc.id, detectedTotalPages)
            }
            val effectiveTotal = (detectedTotalPages ?: doc.totalPages).coerceAtLeast(1)
            val safePage = page.coerceIn(1, effectiveTotal)
            libraryDao.updateReadingProgress(
                docId = doc.id,
                page = safePage,
                openedAt = System.currentTimeMillis()
            )
        }
    }

    fun updateTotalPages(docId: String, totalPages: Int) {
        viewModelScope.launch {
            libraryDao.updateTotalPages(docId, totalPages.coerceAtLeast(1))
        }
    }

    fun toggleFavorite(docId: String, favorite: Boolean) {
        viewModelScope.launch {
            libraryDao.setFavorite(docId = docId, favorite = favorite)
        }
    }

    fun toggleSaved(docId: String, saved: Boolean) {
        viewModelScope.launch {
            libraryDao.setSaved(docId = docId, saved = saved)
        }
    }

    fun toggleBookmarkPage(docId: String, pageNumber: Int) {
        val safePage = pageNumber.coerceAtLeast(1)
        viewModelScope.launch {
            val current = libraryDao.observeDocumentBookmarks(docId).firstOrNull().orEmpty()
            val existing = current.firstOrNull { it.pageNumber == safePage }
            if (existing != null) {
                libraryDao.deleteBookmark(existing.id)
            } else {
                libraryDao.upsertBookmark(
                    DocumentBookmarkEntity(
                        id = "bm_${docId}_$safePage",
                        documentId = docId,
                        pageNumber = safePage,
                        label = "Page $safePage",
                        createdAtEpochMs = System.currentTimeMillis()
                    )
                )
            }
        }
    }

    fun deleteDocument(docId: String) {
        viewModelScope.launch {
            libraryDao.deleteDocument(docId)
        }
    }
}
