package com.nepalone.app

import app.cash.turbine.test
import com.nepalone.app.core.common.AppResult
import com.nepalone.app.core.common.UiState
import com.nepalone.app.domain.model.LearningTrack
import com.nepalone.app.domain.usecase.ObserveLearningTracksUseCase
import com.nepalone.app.domain.usecase.SeedDemoTracksUseCase
import com.nepalone.app.feature.dashboard.DashboardViewModel
import io.mockk.coEvery
import io.mockk.every
import io.mockk.mockk
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class DashboardViewModelTest {

    @get:Rule
    val mainDispatcherRule = MainDispatcherRule()

    @Test
    fun `emits Success state when demo tracks load`() = runTest(mainDispatcherRule.dispatcher) {
        val observeUseCase = mockk<ObserveLearningTracksUseCase>()
        val seedUseCase = mockk<SeedDemoTracksUseCase>()
        val sampleTrack = LearningTrack(
            id = "banking",
            titleEn = "Banking & Finance",
            titleNe = "बैंकिङ तथा वित्त",
            descriptionEn = "Demo description",
            descriptionNe = "डेमो विवरण",
            isDemo = true
        )
        coEvery { seedUseCase() } returns AppResult.Success(Unit)
        every { observeUseCase() } returns flowOf(listOf(sampleTrack))

        val viewModel = DashboardViewModel(observeUseCase, seedUseCase)

        viewModel.uiState.test {
            val initial = awaitItem()
            assertTrue(initial is UiState.Loading)
            advanceUntilIdle()
            val loaded = awaitItem()
            assertTrue(loaded is UiState.Success)
            cancelAndIgnoreRemainingEvents()
        }
    }

    @Test
    fun `emits Error state when seeding fails`() = runTest(mainDispatcherRule.dispatcher) {
        val observeUseCase = mockk<ObserveLearningTracksUseCase>()
        val seedUseCase = mockk<SeedDemoTracksUseCase>()
        coEvery { seedUseCase() } returns AppResult.Error("Database unavailable")

        val viewModel = DashboardViewModel(observeUseCase, seedUseCase)
        advanceUntilIdle()

        assertTrue(viewModel.uiState.value is UiState.Error)
    }
}
