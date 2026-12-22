package com.nepalone.app.domain.repository

import com.nepalone.app.core.common.AppResult
import com.nepalone.app.domain.model.LearningTrack
import kotlinx.coroutines.flow.Flow

interface LearningTrackRepository {
    fun observeLearningTracks(): Flow<List<LearningTrack>>
    suspend fun getLearningTrackById(id: String): AppResult<LearningTrack>
    suspend fun seedDemoTracksIfEmpty(): AppResult<Unit>
}
