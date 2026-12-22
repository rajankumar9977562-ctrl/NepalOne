package com.nepalone.app.core.database.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import com.nepalone.app.core.database.entity.LearningTrackEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface LearningTrackDao {

    @Query("SELECT * FROM learning_tracks ORDER BY sort_order ASC")
    fun observeTracks(): Flow<List<LearningTrackEntity>>

    @Query("SELECT * FROM learning_tracks WHERE id = :trackId LIMIT 1")
    suspend fun getTrackById(trackId: String): LearningTrackEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertAll(tracks: List<LearningTrackEntity>)

    @Query("DELETE FROM learning_tracks")
    suspend fun clearAll()
}
