package com.nepalone.app

import com.nepalone.app.core.database.entity.LibraryDocumentEntity
import com.nepalone.app.core.database.entity.QuestionEntity
import com.nepalone.app.core.database.entity.StudyNoteEntity
import com.nepalone.app.core.database.entity.SubjectEntity
import com.nepalone.app.core.database.entity.SubtopicEntity
import com.nepalone.app.domain.model.SearchResultType
import com.nepalone.app.domain.model.SmartSearchEngine
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class LibraryAndSearchTest {

    @Test
    fun `smart search never exposes correct quiz answer or explanation`() {
        val question = QuestionEntity(
            id = "gk_01",
            category = "gk",
            questionEn = "Which is the highest peak in the world?",
            questionNe = "विश्वको सर्वोच्च शिखर कुन हो?",
            correctOptionIndex = 0,
            explanationEn = "SECRET_ANSWER_EVEREST_8848",
            explanationNe = "सगरमाथा ८८४८.८६ मिटर",
            topicId = "gk_01_t1",
            chapterId = "gk_01"
        )

        val results = SmartSearchEngine.search(
            query = "highest peak",
            filter = SearchResultType.QUESTION,
            subjects = emptyList(),
            chapters = emptyList(),
            topics = emptyList(),
            questions = listOf(question),
            documents = emptyList(),
            vacancies = emptyList()
        )

        assertEquals(1, results.size)
        val item = results.first()
        assertFalse(item.subtitle.contains("SECRET_ANSWER_EVEREST_8848"))
        assertFalse(item.titleEn.contains("SECRET_ANSWER_EVEREST_8848"))
    }

    @Test
    fun `reading progress clamps cleanly between 0 and 100 percent`() {
        assertEquals(0, SmartSearchEngine.calculateReadingProgressPercent(5, 0))
        assertEquals(10, SmartSearchEngine.calculateReadingProgressPercent(1, 10))
        assertEquals(50, SmartSearchEngine.calculateReadingProgressPercent(5, 10))
        assertEquals(100, SmartSearchEngine.calculateReadingProgressPercent(99, 10))
    }

    @Test
    fun `smart search matches library titles, subtopics, and learning materials`() {
        val doc = LibraryDocumentEntity(
            id = "doc_1",
            title = "Nepal Constitution Notes",
            authorOrSource = "User File",
            category = "Law",
            uriString = "content://local/doc1.pdf",
            addedAtEpochMs = 1L
        )
        val subtopic = SubtopicEntity(
            id = "st_1",
            topicId = "tp_1",
            titleEn = "Constitution Preamble Summary",
            titleNe = "संविधानको प्रस्तावना सारांश",
            contentEn = "Demo summary",
            contentNe = "डेमो सारांश"
        )
        val note = StudyNoteEntity(
            id = "n_1",
            chapterId = "con_01",
            noteTitle = "Key Constitution Dates",
            noteBody = "Personal revision note",
            updatedAtEpochMs = 1L
        )

        val bookFound = SmartSearchEngine.search(
            query = "constitution",
            filter = SearchResultType.BOOK,
            subjects = emptyList(),
            chapters = emptyList(),
            topics = emptyList(),
            questions = emptyList(),
            documents = listOf(doc),
            vacancies = emptyList()
        )
        assertTrue(bookFound.isNotEmpty())

        val subtopicFound = SmartSearchEngine.search(
            query = "प्रस्तावना",
            filter = SearchResultType.SUBTOPIC,
            subjects = emptyList(),
            chapters = emptyList(),
            topics = emptyList(),
            questions = emptyList(),
            documents = emptyList(),
            vacancies = emptyList(),
            subtopics = listOf(subtopic)
        )
        assertEquals(1, subtopicFound.size)

        val materialFound = SmartSearchEngine.search(
            query = "revision note",
            filter = SearchResultType.MATERIAL,
            subjects = emptyList(),
            chapters = emptyList(),
            topics = emptyList(),
            questions = emptyList(),
            documents = emptyList(),
            vacancies = emptyList(),
            notes = listOf(note)
        )
        assertEquals(1, materialFound.size)
    }

    @Test
    fun `relevance ranking places exact match ahead of substring match`() {
        val exact = SubjectEntity(
            id = "s_exact",
            titleEn = "Banking",
            titleNe = "बैंकिङ",
            descriptionEn = "Demo",
            descriptionNe = "डेमो",
            category = "Banking"
        )
        val partial = SubjectEntity(
            id = "s_partial",
            titleEn = "Fundamentals of Banking Systems",
            titleNe = "प्रणाली",
            descriptionEn = "Demo",
            descriptionNe = "डेमो",
            category = "Banking"
        )
        val results = SmartSearchEngine.search(
            query = "banking",
            filter = SearchResultType.SUBJECT,
            subjects = listOf(partial, exact),
            chapters = emptyList(),
            topics = emptyList(),
            questions = emptyList(),
            documents = emptyList(),
            vacancies = emptyList()
        )
        assertEquals("sub_s_exact", results.first().id)
    }
}
