package com.nepalone.app.core.di

import android.content.Context
import androidx.room.Room
import com.nepalone.app.core.database.NepalOneDatabase
import com.nepalone.app.core.database.dao.AnalyticsDao
import com.nepalone.app.core.database.dao.CurriculumDao
import com.nepalone.app.core.database.dao.LearningTrackDao
import com.nepalone.app.core.database.dao.LibraryDao
import com.nepalone.app.core.database.dao.LoksewaDao
import com.nepalone.app.core.database.dao.MockTestDao
import com.nepalone.app.core.database.dao.ProgressDao
import com.nepalone.app.core.database.dao.SearchHistoryDao
import com.nepalone.app.core.database.dao.VacancyDao
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object DatabaseModule {

    @Provides
    @Singleton
    fun provideDatabase(@ApplicationContext context: Context): NepalOneDatabase {
        return Room.databaseBuilder(
            context,
            NepalOneDatabase::class.java,
            NepalOneDatabase.DATABASE_NAME
        )
            .fallbackToDestructiveMigration()
            .build()
    }

    @Provides
    fun provideLearningTrackDao(database: NepalOneDatabase): LearningTrackDao =
        database.learningTrackDao()

    @Provides
    fun provideCurriculumDao(database: NepalOneDatabase): CurriculumDao =
        database.curriculumDao()

    @Provides
    fun provideProgressDao(database: NepalOneDatabase): ProgressDao =
        database.progressDao()

    @Provides
    fun provideMockTestDao(database: NepalOneDatabase): MockTestDao =
        database.mockTestDao()

    @Provides
    fun provideLoksewaDao(database: NepalOneDatabase): LoksewaDao =
        database.loksewaDao()

    @Provides
    fun provideAnalyticsDao(database: NepalOneDatabase): AnalyticsDao =
        database.analyticsDao()

    @Provides
    fun provideVacancyDao(database: NepalOneDatabase): VacancyDao =
        database.vacancyDao()

    @Provides
    fun provideLibraryDao(database: NepalOneDatabase): LibraryDao =
        database.libraryDao()

    @Provides
    fun provideSearchHistoryDao(database: NepalOneDatabase): SearchHistoryDao =
        database.searchHistoryDao()
}
