package com.nepalone.app

import app.cash.turbine.test
import com.nepalone.app.core.common.AppResult
import com.nepalone.app.core.database.dao.LearningTrackDao
import com.nepalone.app.core.database.entity.LearningTrackEntity
import com.nepalone.app.core.utils.DispatcherProvider
import com.nepalone.app.data.repository.LearningTrackRepositoryImpl
import io.mockk.coEvery
import io.mockk.coVerify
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
class LearningTrackRepositoryImplTest {

    private val testDispatcher = StandardTestDispatcher()
    private val dispatchers = object : DispatcherProvider {
        override val main: CoroutineDispatcher = testDispatcher
        override val io: CoroutineDispatcher = testDispatcher
        override val default: CoroutineDispatcher = testDispatcher
    }

    @Test
    fun `observeLearningTracks maps entities to domain models`() = runTest(testDispatcher) {
        val dao = mockk<LearningTrackDao>()
        val entity = LearningTrackEntity(
            id = "loksewa",
            titleEn = "Loksewa Preparation",
            titleNe = "लोकसेवा तयारी",
            descriptionEn = "Demo track",
            descriptionNe = "डेमो संरचना",
            isDemo = true,
            sortOrder = 1
        )
        every { dao.observeTracks() } returns flowOf(listOf(entity))

        val repository = LearningTrackRepositoryImpl(dao, dispatchers)

        repository.observeLearningTracks().test {
            val result = awaitItem()
            assertEquals(1, result.size)
            assertEquals("loksewa", result.first().id)
            assertTrue(result.first().isDemo)
            awaitComplete()
        }
    }

    @Test
    fun `seedDemoTracksIfEmpty inserts catalog when database is empty`() = runTest(testDispatcher) {
        val dao = mockk<LearningTrackDao>(relaxed = true)
        every { dao.observeTracks() } returns flowOf(emptyList())
        coEvery { dao.upsertAll(any()) } returns Unit

        val repository = LearningTrackRepositoryImpl(dao, dispatchers)
        val result = repository.seedDemoTracksIfEmpty()

        assertTrue(result is AppResult.Success)
        coVerify(exactly = 1) { dao.upsertAll(match { it.size == 4 }) }
    }
}
