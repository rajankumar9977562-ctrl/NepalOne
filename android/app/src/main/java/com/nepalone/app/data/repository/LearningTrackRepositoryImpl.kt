package com.nepalone.app.data.repository

import com.nepalone.app.core.common.AppResult
import com.nepalone.app.core.database.dao.LearningTrackDao
import com.nepalone.app.core.utils.DispatcherProvider
import com.nepalone.app.data.local.DemoTrackCatalog
import com.nepalone.app.data.mapper.toDomain
import com.nepalone.app.domain.model.LearningTrack
import com.nepalone.app.domain.repository.LearningTrackRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.withContext
import javax.inject.Inject

class LearningTrackRepositoryImpl @Inject constructor(
    private val dao: LearningTrackDao,
    private val dispatchers: DispatcherProvider
) : LearningTrackRepository {

    override fun observeLearningTracks(): Flow<List<LearningTrack>> {
        return dao.observeTracks().map { entities ->
            entities.map { it.toDomain() }
        }
    }

    override suspend fun getLearningTrackById(id: String): AppResult<LearningTrack> {
        return withContext(dispatchers.io) {
            runCatching {
                val entity = dao.getTrackById(id)
                    ?: return@runCatching AppResult.Error("Track not found for id: $id")
                AppResult.Success(entity.toDomain())
            }.getOrElse { error ->
                AppResult.Error(error.message ?: "Unable to read learning track", error)
            }
        }
    }

    override suspend fun seedDemoTracksIfEmpty(): AppResult<Unit> {
        return withContext(dispatchers.io) {
            runCatching {
                val existing = dao.observeTracks().first()
                if (existing.isEmpty()) {
                    dao.upsertAll(DemoTrackCatalog.items)
                }
                AppResult.Success(Unit)
            }.getOrElse { error ->
                AppResult.Error(error.message ?: "Unable to seed demo tracks", error)
            }
        }
    }
}
