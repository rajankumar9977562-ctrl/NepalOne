package com.nepalone.app.domain.usecase

import com.nepalone.app.core.common.AppResult
import com.nepalone.app.core.database.entity.SecurityBranch
import com.nepalone.app.domain.model.Chapter
import com.nepalone.app.domain.model.Subject
import com.nepalone.app.domain.repository.CurriculumRepository
import kotlinx.coroutines.flow.Flow
import javax.inject.Inject

class SeedDemoCurriculumUseCase @Inject constructor(
    private val repository: CurriculumRepository
) {
    suspend operator fun invoke(): AppResult<Unit> = repository.seedDemoCurriculumIfEmpty()
}

class ObserveSubjectsUseCase @Inject constructor(
    private val repository: CurriculumRepository
) {
    operator fun invoke(): Flow<List<Subject>> = repository.observeSubjects()
}

class ObserveChaptersUseCase @Inject constructor(
    private val repository: CurriculumRepository
) {
    operator fun invoke(subjectId: String, branch: SecurityBranch? = null): Flow<List<Chapter>> =
        repository.observeChapters(subjectId, branch)
}

class SearchChaptersUseCase @Inject constructor(
    private val repository: CurriculumRepository
) {
    operator fun invoke(query: String): Flow<List<Chapter>> = repository.searchChapters(query)
}

class UpdateChapterProgressUseCase @Inject constructor(
    private val repository: CurriculumRepository
) {
    suspend fun setChapterCompleted(subjectId: String, chapterId: String, completed: Boolean) =
        repository.toggleChapterCompleted(subjectId, chapterId, completed)

    suspend fun setTopicCompleted(subjectId: String, chapterId: String, topicId: String, completed: Boolean) =
        repository.toggleTopicCompleted(subjectId, chapterId, topicId, completed)

    suspend fun markVisited(subjectId: String, chapterId: String, minutesDelta: Int = 0) =
        repository.recordChapterVisit(subjectId, chapterId, minutesDelta)
}
