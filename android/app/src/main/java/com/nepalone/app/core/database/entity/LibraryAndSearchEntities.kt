package com.nepalone.app.core.database.entity

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(
    tableName = "library_documents",
    indices = [
        Index(value = ["last_opened_epoch_ms"]),
        Index(value = ["is_favorite"]),
        Index(value = ["is_saved"])
    ]
)
data class LibraryDocumentEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "title")
    val title: String,
    @ColumnInfo(name = "author_or_source")
    val authorOrSource: String,
    @ColumnInfo(name = "category")
    val category: String,
    @ColumnInfo(name = "uri_string")
    val uriString: String, // Persisted SAF content:// URI for user-permitted local PDFs
    @ColumnInfo(name = "total_pages")
    val totalPages: Int = 1,
    @ColumnInfo(name = "last_page")
    val lastPage: Int = 1,
    @ColumnInfo(name = "is_saved")
    val isSaved: Boolean = true,
    @ColumnInfo(name = "is_favorite")
    val isFavorite: Boolean = false,
    @ColumnInfo(name = "last_opened_epoch_ms")
    val lastOpenedEpochMs: Long? = null,
    @ColumnInfo(name = "added_at_epoch_ms")
    val addedAtEpochMs: Long
)

@Entity(
    tableName = "document_bookmarks",
    indices = [Index(value = ["document_id", "page_number"], unique = true)]
)
data class DocumentBookmarkEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "document_id")
    val documentId: String,
    @ColumnInfo(name = "page_number")
    val pageNumber: Int,
    @ColumnInfo(name = "label")
    val label: String,
    @ColumnInfo(name = "created_at_epoch_ms")
    val createdAtEpochMs: Long
)

@Entity(
    tableName = "search_history",
    indices = [Index(value = ["query_text"], unique = true), Index(value = ["searched_at_epoch_ms"])]
)
data class SearchHistoryEntity(
    @PrimaryKey
    @ColumnInfo(name = "id")
    val id: String,
    @ColumnInfo(name = "query_text")
    val queryText: String,
    @ColumnInfo(name = "category_filter")
    val categoryFilter: String,
    @ColumnInfo(name = "searched_at_epoch_ms")
    val searchedAtEpochMs: Long
)
