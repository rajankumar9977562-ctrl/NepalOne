package com.nepalone.app.domain.usecase

import com.nepalone.app.core.common.AppResult
import com.nepalone.app.domain.repository.LearningTrackRepository
import javax.inject.Inject

class SeedDemoTracksUseCase @Inject constructor(
    private val repository: LearningTrackRepository
) {
    suspend operator fun invoke(): AppResult<Unit> = repository.seedDemoTracksIfEmpty()
}
