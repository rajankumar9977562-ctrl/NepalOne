package com.nepalone.app.core.navigation

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Book
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.LocalLibrary
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.WorkOutline
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavDestination.Companion.hasRoute
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.toRoute
import com.nepalone.app.R
import com.nepalone.app.core.common.UiState
import com.nepalone.app.core.datastore.AppLanguage
import com.nepalone.app.core.datastore.ThemeMode
import com.nepalone.app.core.datastore.UserPreferences
import com.nepalone.app.core.designsystem.components.ErrorStateView
import com.nepalone.app.core.designsystem.components.LoadingStateView
import com.nepalone.app.domain.model.MembershipTier
import com.nepalone.app.domain.model.SearchResultType
import com.nepalone.app.feature.analytics.AnalyticsScreen
import com.nepalone.app.feature.analytics.AnalyticsViewModel
import com.nepalone.app.feature.assistant.AssistantScreen
import com.nepalone.app.feature.assistant.ChatViewModel
import com.nepalone.app.feature.chapters.ChapterDashboardScreen
import com.nepalone.app.feature.chapters.ChapterLearningScreen
import com.nepalone.app.feature.dashboard.HomeDashboardScreen
import com.nepalone.app.feature.dashboard.HomeDashboardUiState
import com.nepalone.app.feature.library.LibraryScreen
import com.nepalone.app.feature.library.LibraryViewModel
import com.nepalone.app.feature.library.PdfReaderScreen
import com.nepalone.app.feature.loksewa.LoksewaDashboardScreen
import com.nepalone.app.feature.loksewa.LoksewaPageType
import com.nepalone.app.feature.mocktest.MockTestHubScreen
import com.nepalone.app.feature.mocktest.MockTestSetupState
import com.nepalone.app.feature.onboarding.OnboardingScreen
import com.nepalone.app.feature.profile.ProfileScreen
import com.nepalone.app.feature.search.SmartSearchScreen
import com.nepalone.app.feature.search.SmartSearchViewModel
import com.nepalone.app.feature.settings.SettingsScreen
import com.nepalone.app.feature.splash.SplashScreen
import com.nepalone.app.feature.subjects.SubjectsScreen
import com.nepalone.app.feature.subjects.SubjectsViewModel
import com.nepalone.app.feature.official.OfficialLinksScreen
import com.nepalone.app.feature.vacancy.VacancyScreen
import kotlinx.coroutines.launch

private data class BottomNavTab(
    val route: NepalOneDestination,
    val labelRes: Int,
    val icon: ImageVector
)

private val primaryTabs = listOf(
    BottomNavTab(NepalOneDestination.Dashboard, R.string.nav_home, Icons.Outlined.Home),
    BottomNavTab(NepalOneDestination.Learning, R.string.nav_learn, Icons.Outlined.Book),
    BottomNavTab(NepalOneDestination.Vacancy, R.string.nav_vacancy, Icons.Outlined.WorkOutline),
    BottomNavTab(NepalOneDestination.Library, R.string.nav_library, Icons.Outlined.LocalLibrary),
    BottomNavTab(NepalOneDestination.Profile, R.string.nav_profile, Icons.Outlined.Person)
)

@Composable
fun NepalOneNavHost(
    currentLanguage: AppLanguage,
    currentThemeMode: ThemeMode,
    onboardingCompleted: Boolean,
    userPreferences: UserPreferences = UserPreferences(themeMode = currentThemeMode, language = currentLanguage),
    onUpdateLanguage: suspend (AppLanguage) -> Unit,
    onUpdateThemeMode: suspend (ThemeMode) -> Unit,
    onCompleteOnboarding: suspend () -> Unit,
    onUpdateDemoPro: suspend (Boolean) -> Unit = {},
    onUpdateDailyGoal: suspend (Int) -> Unit = {},
    onUpdateNotifications: suspend (Boolean) -> Unit = {},
    onUpdateReminders: suspend (Boolean) -> Unit = {},
    onUpdatePrivacyOptIn: suspend (Boolean) -> Unit = {},
    onUpdateProfile: suspend (String, String) -> Unit = { _, _ -> },
    onClearProfile: suspend () -> Unit = {},
    modifier: Modifier = Modifier
) {
    val navController = rememberNavController()
    val scope = rememberCoroutineScope()
    val backStackEntry by navController.currentBackStackEntryAsState()
    val currentDestination = backStackEntry?.destination
    val subjectsViewModel: SubjectsViewModel = hiltViewModel()
    val curriculumState by subjectsViewModel.uiState.collectAsStateWithLifecycle()

    val showBottomBar = primaryTabs.any { currentDestination?.hasRoute(it.route::class) == true }

    Scaffold(
        modifier = modifier,
        bottomBar = {
            if (showBottomBar) {
                NavigationBar {
                    primaryTabs.forEach { tab ->
                        val selected = currentDestination?.hasRoute(tab.route::class) == true
                        NavigationBarItem(
                            selected = selected,
                            onClick = {
                                navController.navigate(tab.route) {
                                    popUpTo(navController.graph.findStartDestination().id) {
                                        saveState = true
                                    }
                                    launchSingleTop = true
                                    restoreState = true
                                }
                            },
                            icon = { Icon(tab.icon, contentDescription = stringResource(tab.labelRes)) },
                            label = { Text(stringResource(tab.labelRes)) }
                        )
                    }
                }
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = NepalOneDestination.Splash,
            modifier = Modifier.padding(innerPadding)
        ) {
            composable<NepalOneDestination.Splash> {
                SplashScreen(
                    onFinished = {
                        val target = if (onboardingCompleted) {
                            NepalOneDestination.Dashboard
                        } else {
                            NepalOneDestination.Onboarding
                        }
                        navController.navigate(target) {
                            popUpTo(NepalOneDestination.Splash) { inclusive = true }
                        }
                    }
                )
            }

            composable<NepalOneDestination.Onboarding> {
                OnboardingScreen(
                    language = currentLanguage,
                    themeMode = currentThemeMode,
                    onSelectLanguage = { lang -> scope.launch { onUpdateLanguage(lang) } },
                    onSelectTheme = { mode -> scope.launch { onUpdateThemeMode(mode) } },
                    onGetStarted = {
                        scope.launch {
                            onCompleteOnboarding()
                            navController.navigate(NepalOneDestination.Dashboard) {
                                popUpTo(NepalOneDestination.Onboarding) { inclusive = true }
                            }
                        }
                    }
                )
            }

            composable<NepalOneDestination.Dashboard> {
                val subjects = (curriculumState as? UiState.Success)?.data?.subjects.orEmpty()
                HomeDashboardScreen(
                    uiState = HomeDashboardUiState(
                        subjects = subjects,
                        completedChaptersCount = subjects.sumOf { it.completedChapters },
                        totalStudyMinutes = 0,
                        isDark = currentThemeMode == ThemeMode.DARK
                    ),
                    language = currentLanguage,
                    themeMode = currentThemeMode,
                    onToggleLanguage = {
                        scope.launch {
                            onUpdateLanguage(
                                if (currentLanguage == AppLanguage.ENGLISH) AppLanguage.NEPALI else AppLanguage.ENGLISH
                            )
                        }
                    },
                    onToggleTheme = {
                        scope.launch {
                            onUpdateThemeMode(
                                if (currentThemeMode == ThemeMode.DARK) ThemeMode.LIGHT else ThemeMode.DARK
                            )
                        }
                    },
                    onOpenSearch = { navController.navigate(NepalOneDestination.Search) },
                    onOpenNotifications = { navController.navigate(NepalOneDestination.Vacancy) },
                    onOpenSubject = { subjectId ->
                        navController.navigate(NepalOneDestination.ChapterDashboard(subjectId))
                    },
                    onOpenLearn = { navController.navigate(NepalOneDestination.Learning) },
                    onOpenVacancy = { navController.navigate(NepalOneDestination.Vacancy) },
                    onOpenLibrary = { navController.navigate(NepalOneDestination.Library) },
                    onOpenAssistant = { navController.navigate(NepalOneDestination.Assistant) },
                    onOpenProfile = { navController.navigate(NepalOneDestination.Profile) }
                )
            }

            composable<NepalOneDestination.Learning> {
                when (val state = curriculumState) {
                    is UiState.Loading -> LoadingStateView()
                    is UiState.Error -> ErrorStateView(state.message, onRetry = subjectsViewModel::initializeCurriculum)
                    is UiState.Empty -> LoadingStateView()
                    is UiState.Success -> SubjectsScreen(
                        subjects = state.data.subjects,
                        searchQuery = state.data.searchQuery,
                        language = currentLanguage,
                        onSearchChange = subjectsViewModel::updateSearch,
                        onOpenSubject = { subjectId ->
                            navController.navigate(NepalOneDestination.ChapterDashboard(subjectId))
                        }
                    )
                }
            }

            composable<NepalOneDestination.ChapterDashboard> { entry ->
                val route = entry.toRoute<NepalOneDestination.ChapterDashboard>()
                LaunchedEffect(route.subjectId) {
                    subjectsViewModel.selectSubject(route.subjectId)
                }
                val data = (curriculumState as? UiState.Success)?.data
                val subject = data?.subjects?.firstOrNull { it.id == route.subjectId }
                if (data != null && subject != null) {
                    ChapterDashboardScreen(
                        subjectTitle = if (currentLanguage == AppLanguage.NEPALI) subject.titleNe else subject.titleEn,
                        isSecurityHub = subject.isSecurityHub,
                        selectedBranch = data.selectedSecurityBranch,
                        chapters = data.chapters,
                        language = currentLanguage,
                        onSelectBranch = subjectsViewModel::selectSecurityBranch,
                        onOpenChapter = { chapter ->
                            navController.navigate(
                                NepalOneDestination.ChapterLearning(subject.id, chapter.id)
                            )
                        },
                        onToggleBookmark = { chapter ->
                            subjectsViewModel.toggleBookmark(chapter.id, chapter.titleEn)
                        }
                    )
                } else {
                    LoadingStateView()
                }
            }

            composable<NepalOneDestination.ChapterLearning> { entry ->
                val route = entry.toRoute<NepalOneDestination.ChapterLearning>()
                LaunchedEffect(route.chapterId) {
                    subjectsViewModel.openChapter(route.subjectId, route.chapterId)
                }
                val data = (curriculumState as? UiState.Success)?.data
                val chapter = data?.activeChapter
                if (chapter != null) {
                    ChapterLearningScreen(
                        chapter = chapter,
                        topics = data.activeTopics,
                        language = currentLanguage,
                        onToggleComplete = { completed ->
                            subjectsViewModel.toggleChapterComplete(route.subjectId, route.chapterId, completed)
                        },
                        onToggleBookmark = {
                            subjectsViewModel.toggleBookmark(chapter.id, chapter.titleEn)
                        }
                    )
                } else {
                    LoadingStateView()
                }
            }

            composable<NepalOneDestination.Vacancy> {
                VacancyScreen(
                    language = currentLanguage,
                    onOpenOfficialLinks = { navController.navigate(NepalOneDestination.OfficialLinks) }
                )
            }

            composable<NepalOneDestination.OfficialLinks> {
                OfficialLinksScreen(
                    language = currentLanguage,
                    onBack = { navController.popBackStack() }
                )
            }

            composable<NepalOneDestination.Library> {
                val libraryViewModel: LibraryViewModel = hiltViewModel()
                val documents by libraryViewModel.documents.collectAsStateWithLifecycle()
                LibraryScreen(
                    documents = documents,
                    onAddDocument = { title, uri, totalPages ->
                        libraryViewModel.addDocument(title = title, uriString = uri, totalPages = totalPages)
                    },
                    onOpenDocument = { doc ->
                        libraryViewModel.markOpened(doc)
                        navController.navigate(NepalOneDestination.PdfReader(doc.id))
                    },
                    onToggleFavorite = { id, fav -> libraryViewModel.toggleFavorite(id, fav) },
                    onToggleSaved = { id, saved -> libraryViewModel.toggleSaved(id, saved) },
                    onDeleteDocument = { id -> libraryViewModel.deleteDocument(id) }
                )
            }

            composable<NepalOneDestination.PdfReader> { entry ->
                val route = entry.toRoute<NepalOneDestination.PdfReader>()
                val libraryViewModel: LibraryViewModel = hiltViewModel()
                val documents by libraryViewModel.documents.collectAsStateWithLifecycle()
                val bookmarks by libraryViewModel.observeBookmarksFor(route.docId)
                    .collectAsStateWithLifecycle(initialValue = emptyList())
                val doc = documents.firstOrNull { it.id == route.docId }
                if (doc != null) {
                    PdfReaderScreen(
                        document = doc,
                        bookmarks = bookmarks,
                        onBack = { navController.popBackStack() },
                        onPageChanged = { page, total ->
                            libraryViewModel.markOpened(doc, page = page, detectedTotalPages = total)
                        },
                        onToggleBookmarkPage = { page ->
                            libraryViewModel.toggleBookmarkPage(doc.id, page)
                        }
                    )
                } else {
                    ErrorStateView(
                        message = "Document not found in your library.",
                        onRetry = { navController.popBackStack() }
                    )
                }
            }

            composable<NepalOneDestination.Search> {
                val searchViewModel: SmartSearchViewModel = hiltViewModel()
                SmartSearchScreen(
                    viewModel = searchViewModel,
                    language = currentLanguage,
                    onResultClick = { item ->
                        when (item.type) {
                            SearchResultType.SUBJECT -> navController.navigate(NepalOneDestination.ChapterDashboard(item.targetId))
                            SearchResultType.CHAPTER,
                            SearchResultType.TOPIC,
                            SearchResultType.SUBTOPIC,
                            SearchResultType.MATERIAL -> navController.navigate(NepalOneDestination.Learning)
                            SearchResultType.QUESTION -> navController.navigate(NepalOneDestination.MockTest)
                            SearchResultType.BOOK -> navController.navigate(NepalOneDestination.PdfReader(item.targetId))
                            SearchResultType.VACANCY -> navController.navigate(NepalOneDestination.Vacancy)
                        }
                    }
                )
            }

            composable<NepalOneDestination.Analytics> {
                val analyticsViewModel: AnalyticsViewModel = hiltViewModel()
                AnalyticsScreen(viewModel = analyticsViewModel)
            }

            composable<NepalOneDestination.MockTest> {
                var setupState by remember {
                    mutableStateOf(
                        MockTestSetupState(
                            tier = if (userPreferences.demoProEnabled) MembershipTier.DEMO_PRO else MembershipTier.FREE
                        )
                    )
                }
                LaunchedEffect(userPreferences.demoProEnabled) {
                    setupState = setupState.copy(
                        tier = if (userPreferences.demoProEnabled) MembershipTier.DEMO_PRO else MembershipTier.FREE
                    )
                }
                MockTestHubScreen(
                    state = setupState,
                    onSelectCategory = { cat -> setupState = setupState.copy(selectedCategory = cat) },
                    onToggleDemoPro = {
                        val next = !setupState.tier.isDemoPro
                        setupState = setupState.copy(
                            tier = if (next) MembershipTier.DEMO_PRO else MembershipTier.FREE
                        )
                        scope.launch { onUpdateDemoPro(next) }
                    },
                    onStartTest = {
                        setupState = setupState.copy(
                            testsTakenToday = setupState.testsTakenToday + 1,
                            hasUnfinishedAttempt = true
                        )
                    },
                    onResumeTest = {
                        setupState = setupState.copy(hasUnfinishedAttempt = false)
                    }
                )
            }

            composable<NepalOneDestination.Loksewa> {
                LoksewaDashboardScreen(
                    onOpenPaper = { _, pageType ->
                        when (pageType) {
                            LoksewaPageType.FIRST_PAPER -> navController.navigate(NepalOneDestination.MockTest)
                            else -> navController.navigate(NepalOneDestination.Learning)
                        }
                    }
                )
            }

            composable<NepalOneDestination.Assistant> {
                val chatViewModel: ChatViewModel = hiltViewModel()
                val chatState by chatViewModel.uiState.collectAsStateWithLifecycle()
                AssistantScreen(
                    state = chatState,
                    language = currentLanguage,
                    onInputChange = chatViewModel::updateInput,
                    onSelectTopic = chatViewModel::selectTopic,
                    onSend = { chatViewModel.sendMessage(languageCode = currentLanguage.code) },
                    onRetry = { chatViewModel.retryLastFailedMessage(languageCode = currentLanguage.code) },
                    onClearConversation = chatViewModel::clearActiveConversation,
                    onNewConversation = chatViewModel::createNewConversation,
                    onSelectConversation = chatViewModel::selectConversation
                )
            }

            composable<NepalOneDestination.Settings> {
                SettingsScreen(
                    preferences = userPreferences,
                    onSelectLanguage = { lang -> scope.launch { onUpdateLanguage(lang) } },
                    onSelectTheme = { mode -> scope.launch { onUpdateThemeMode(mode) } },
                    onToggleNotifications = { enabled -> scope.launch { onUpdateNotifications(enabled) } },
                    onToggleReminders = { enabled -> scope.launch { onUpdateReminders(enabled) } },
                    onTogglePrivacyOptIn = { optIn -> scope.launch { onUpdatePrivacyOptIn(optIn) } },
                    onSaveProfile = { name, email -> scope.launch { onUpdateProfile(name, email) } },
                    onClearProfile = { scope.launch { onClearProfile() } }
                )
            }

            composable<NepalOneDestination.Profile> {
                ProfileScreen(
                    language = currentLanguage,
                    themeMode = currentThemeMode,
                    bookmarksCount = 0,
                    preferences = userPreferences,
                    onSelectLanguage = { lang -> scope.launch { onUpdateLanguage(lang) } },
                    onSelectTheme = { mode -> scope.launch { onUpdateThemeMode(mode) } },
                    onToggleDemoPro = { enabled -> scope.launch { onUpdateDemoPro(enabled) } },
                    onSelectDailyGoal = { goal -> scope.launch { onUpdateDailyGoal(goal) } },
                    onOpenSettings = { navController.navigate(NepalOneDestination.Settings) },
                    onOpenMockTests = { navController.navigate(NepalOneDestination.MockTest) },
                    onOpenLoksewa = { navController.navigate(NepalOneDestination.Loksewa) },
                    onOpenAnalytics = { navController.navigate(NepalOneDestination.Analytics) },
                    onOpenSearch = { navController.navigate(NepalOneDestination.Search) },
                    onOpenAssistant = { navController.navigate(NepalOneDestination.Assistant) }
                )
            }
        }
    }
}
