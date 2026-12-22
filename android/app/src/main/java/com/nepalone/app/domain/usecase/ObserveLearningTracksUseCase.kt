package com.nepalone.app.domain.usecase

import com.nepalone.app.domain.model.LearningTrack
import com.nepalone.app.domain.repository.LearningTrackRepository
import kotlinx.coroutines.flow.Flow
import javax.inject.Inject

class ObserveLearningTracksUseCase @Inject constructor(
    private val repository: LearningTrackRepository
) {
    operator fun invoke(): Flow<List<LearningTrack>> = repository.observeLearningTracks()
}
