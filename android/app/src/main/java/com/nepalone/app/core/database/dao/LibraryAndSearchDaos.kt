package com.nepalone.app.core.database.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import com.nepalone.app.core.database.entity.DocumentBookmarkEntity
import com.nepalone.app.core.database.entity.LibraryDocumentEntity
import com.nepalone.app.core.database.entity.SearchHistoryEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface LibraryDao {

    @Query("SELECT * FROM library_documents ORDER BY added_at_epoch_ms DESC")
    fun observeAllDocuments(): Flow<List<LibraryDocumentEntity>>

    @Query("SELECT * FROM library_documents WHERE last_opened_epoch_ms IS NOT NULL ORDER BY last_opened_epoch_ms DESC")
    fun observeRecentlyOpened(): Flow<List<LibraryDocumentEntity>>

    @Query("SELECT * FROM library_documents WHERE is_favorite = 1 ORDER BY added_at_epoch_ms DESC")
    fun observeFavorites(): Flow<List<LibraryDocumentEntity>>

    @Query("SELECT * FROM library_documents WHERE is_saved = 1 ORDER BY added_at_epoch_ms DESC")
    fun observeSaved(): Flow<List<LibraryDocumentEntity>>

    @Query("SELECT * FROM library_documents WHERE title LIKE '%' || :query || '%' OR author_or_source LIKE '%' || :query || '%'")
    fun searchDocuments(query: String): Flow<List<LibraryDocumentEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertDocument(doc: LibraryDocumentEntity)

    @Query("UPDATE library_documents SET last_page = :page, last_opened_epoch_ms = :openedAt WHERE id = :docId")
    suspend fun updateReadingProgress(docId: String, page: Int, openedAt: Long)

    @Query("UPDATE library_documents SET is_favorite = :favorite WHERE id = :docId")
    suspend fun setFavorite(docId: String, favorite: Boolean)

    @Query("UPDATE library_documents SET is_saved = :saved WHERE id = :docId")
    suspend fun setSaved(docId: String, saved: Boolean)

    @Query("UPDATE library_documents SET total_pages = :totalPages WHERE id = :docId")
    suspend fun updateTotalPages(docId: String, totalPages: Int)

    @Query("DELETE FROM library_documents WHERE id = :docId")
    suspend fun deleteDocument(docId: String)

    @Query("SELECT * FROM document_bookmarks WHERE document_id = :docId ORDER BY page_number ASC")
    fun observeDocumentBookmarks(docId: String): Flow<List<DocumentBookmarkEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertBookmark(bookmark: DocumentBookmarkEntity)

    @Query("DELETE FROM document_bookmarks WHERE id = :bookmarkId")
    suspend fun deleteBookmark(bookmarkId: String)
}

@Dao
interface SearchHistoryDao {

    @Query("SELECT * FROM search_history ORDER BY searched_at_epoch_ms DESC LIMIT 20")
    fun observeRecentSearches(): Flow<List<SearchHistoryEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertSearch(entry: SearchHistoryEntity)

    @Query("DELETE FROM search_history")
    suspend fun clearAll()
}
