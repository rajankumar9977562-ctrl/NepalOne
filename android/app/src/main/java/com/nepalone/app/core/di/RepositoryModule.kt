package com.nepalone.app.core.di

import com.nepalone.app.data.repository.ChatRepositoryImpl
import com.nepalone.app.data.repository.CurriculumRepositoryImpl
import com.nepalone.app.data.repository.LearningTrackRepositoryImpl
import com.nepalone.app.data.repository.UserPreferencesRepositoryImpl
import com.nepalone.app.domain.repository.ChatRepository
import com.nepalone.app.domain.repository.CurriculumRepository
import com.nepalone.app.domain.repository.LearningTrackRepository
import com.nepalone.app.domain.repository.UserPreferencesRepository
import dagger.Binds
import dagger.Module
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
abstract class RepositoryModule {

    @Binds
    @Singleton
    abstract fun bindLearningTrackRepository(
        impl: LearningTrackRepositoryImpl
    ): LearningTrackRepository

    @Binds
    @Singleton
    abstract fun bindUserPreferencesRepository(
        impl: UserPreferencesRepositoryImpl
    ): UserPreferencesRepository

    @Binds
    @Singleton
    abstract fun bindCurriculumRepository(
        impl: CurriculumRepositoryImpl
    ): CurriculumRepository

    @Binds
    @Singleton
    abstract fun bindChatRepository(
        impl: ChatRepositoryImpl
    ): ChatRepository
}
