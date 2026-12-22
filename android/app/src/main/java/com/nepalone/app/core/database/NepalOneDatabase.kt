package com.nepalone.app.core.database

import androidx.room.Database
import androidx.room.RoomDatabase
import androidx.room.TypeConverters
import com.nepalone.app.core.database.converter.NepalOneTypeConverters
import com.nepalone.app.core.database.dao.AnalyticsDao
import com.nepalone.app.core.database.dao.CurriculumDao
import com.nepalone.app.core.database.dao.LearningTrackDao
import com.nepalone.app.core.database.dao.LibraryDao
import com.nepalone.app.core.database.dao.LoksewaDao
import com.nepalone.app.core.database.dao.MockTestDao
import com.nepalone.app.core.database.dao.ProgressDao
import com.nepalone.app.core.database.dao.SearchHistoryDao
import com.nepalone.app.core.database.dao.VacancyDao
import com.nepalone.app.core.database.entity.BookmarkEntity
import com.nepalone.app.core.database.entity.ChapterEntity
import com.nepalone.app.core.database.entity.DocumentBookmarkEntity
import com.nepalone.app.core.database.entity.ExamReminderEntity
import com.nepalone.app.core.database.entity.InterviewPracticeEntity
import com.nepalone.app.core.database.entity.LearningProgressEntity
import com.nepalone.app.core.database.entity.LearningTrackEntity
import com.nepalone.app.core.database.entity.LibraryDocumentEntity
import com.nepalone.app.core.database.entity.LoksewaLessonProgressEntity
import com.nepalone.app.core.database.entity.MockTestEntity
import com.nepalone.app.core.database.entity.OptionEntity
import com.nepalone.app.core.database.entity.ProvinceEntity
import com.nepalone.app.core.database.entity.QuestionBookmarkEntity
import com.nepalone.app.core.database.entity.QuestionEntity
import com.nepalone.app.core.database.entity.RevisionHistoryEntity
import com.nepalone.app.core.database.entity.SearchHistoryEntity
import com.nepalone.app.core.database.entity.StudyNoteEntity
import com.nepalone.app.core.database.entity.StudySessionEntity
import com.nepalone.app.core.database.entity.SubjectEntity
import com.nepalone.app.core.database.entity.SubtopicEntity
import com.nepalone.app.core.database.entity.TestAttemptEntity
import com.nepalone.app.core.database.entity.TopicEntity
import com.nepalone.app.core.database.entity.UserAnswerEntity
import com.nepalone.app.core.database.entity.VacancyBookmarkEntity
import com.nepalone.app.core.database.entity.VacancyEntity
import com.nepalone.app.core.database.entity.VacancyReminderEntity
import com.nepalone.app.core.database.entity.WritingDraftEntity

/**
 * Primary Room database for structured local data in NepalOne.
 * Version 5 adds Digital Library PDF metadata/bookmarks and Unified Smart Search history.
 */
@Database(
    entities = [
        LearningTrackEntity::class,
        SubjectEntity::class,
        ChapterEntity::class,
        TopicEntity::class,
        SubtopicEntity::class,
        StudyNoteEntity::class,
        BookmarkEntity::class,
        LearningProgressEntity::class,
        RevisionHistoryEntity::class,
        ExamReminderEntity::class,
        QuestionEntity::class,
        OptionEntity::class,
        MockTestEntity::class,
        TestAttemptEntity::class,
        UserAnswerEntity::class,
        QuestionBookmarkEntity::class,
        WritingDraftEntity::class,
        InterviewPracticeEntity::class,
        LoksewaLessonProgressEntity::class,
        StudySessionEntity::class,
        ProvinceEntity::class,
        VacancyEntity::class,
        VacancyBookmarkEntity::class,
        VacancyReminderEntity::class,
        LibraryDocumentEntity::class,
        DocumentBookmarkEntity::class,
        SearchHistoryEntity::class
    ],
    version = 5,
    exportSchema = true
)
@TypeConverters(NepalOneTypeConverters::class)
abstract class NepalOneDatabase : RoomDatabase() {
    abstract fun learningTrackDao(): LearningTrackDao
    abstract fun curriculumDao(): CurriculumDao
    abstract fun progressDao(): ProgressDao
    abstract fun mockTestDao(): MockTestDao
    abstract fun loksewaDao(): LoksewaDao
    abstract fun analyticsDao(): AnalyticsDao
    abstract fun vacancyDao(): VacancyDao
    abstract fun libraryDao(): LibraryDao
    abstract fun searchHistoryDao(): SearchHistoryDao

    companion object {
        const val DATABASE_NAME = "nepalone.db"
    }
}
