package com.nepalone.app

import app.cash.turbine.test
import com.nepalone.app.core.database.dao.CurriculumDao
import com.nepalone.app.core.database.dao.ProgressDao
import com.nepalone.app.core.database.entity.LearningProgressEntity
import com.nepalone.app.core.database.entity.SecurityBranch
import com.nepalone.app.core.utils.DispatcherProvider
import com.nepalone.app.data.local.CurriculumDemoSeed
import com.nepalone.app.data.repository.CurriculumRepositoryImpl
import io.mockk.every
import io.mockk.mockk
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class CurriculumRepositoryImplTest {

    private val testDispatcher = StandardTestDispatcher()
    private val dispatchers = object : DispatcherProvider {
        override val main: CoroutineDispatcher = testDispatcher
        override val io: CoroutineDispatcher = testDispatcher
        override val default: CoroutineDispatcher = testDispatcher
    }

    @Test
    fun `observeSubjects computes completed and pending chapter counts accurately`() =
        runTest(testDispatcher) {
            val curriculumDao = mockk<CurriculumDao>()
            val progressDao = mockk<ProgressDao>()

            every { curriculumDao.observeSubjects() } returns flowOf(CurriculumDemoSeed.subjects)
            every { curriculumDao.observeAllChapters() } returns flowOf(CurriculumDemoSeed.chapters)
            every { progressDao.observeAllProgress() } returns flowOf(
                listOf(
                    LearningProgressEntity(
                        itemId = "CHAPTER:gk_01",
                        itemType = "CHAPTER",
                        subjectId = "gk",
                        chapterId = "gk_01",
                        isCompleted = true,
                        lastVisitedEpochMs = 1L
                    )
                )
            )

            val repo = CurriculumRepositoryImpl(curriculumDao, progressDao, dispatchers)

            repo.observeSubjects().test {
                val subjects = awaitItem()
                assertEquals(10, subjects.size)
                val gk = subjects.first { it.id == "gk" }
                assertEquals(3, gk.totalChapters)
                assertEquals(1, gk.completedChapters)
                assertEquals(2, gk.pendingChapters)
                awaitComplete()
            }
        }

    @Test
    fun `security forces seed contains all 3 branches with 7 disciplines each`() {
        SecurityBranch.entries.forEach { branch ->
            val branchChapters = CurriculumDemoSeed.chapters.filter {
                it.subjectId == "security_forces" && it.securityBranch == branch
            }
            assertEquals(7, branchChapters.size)
            assertTrue(branchChapters.all { it.isDemo })
        }
    }
}
