package com.nepalone.app.data.local

import com.nepalone.app.core.database.entity.ChapterEntity
import com.nepalone.app.core.database.entity.DifficultyLevel
import com.nepalone.app.core.database.entity.SecurityBranch
import com.nepalone.app.core.database.entity.StudyNoteEntity
import com.nepalone.app.core.database.entity.SubjectEntity
import com.nepalone.app.core.database.entity.SubtopicEntity
import com.nepalone.app.core.database.entity.TopicEntity

/**
 * Modular, clearly labeled DEMO starter curriculum separated cleanly from UI.
 * NOT an official syllabus. Replace or expand entries here using the complete
 * chapter list from the project specification without changing UI or architecture.
 */
object CurriculumDemoSeed {

    val subjects: List<SubjectEntity> = listOf(
        SubjectEntity(
            id = "gk",
            titleEn = "General Knowledge",
            titleNe = "सामान्य ज्ञान (GK)",
            descriptionEn = "Demo geography, history, culture, and science chapter structure.",
            descriptionNe = "भूगोल, इतिहास, संस्कृति र विज्ञानको डेमो अध्याय संरचना।",
            categoryKey = "loksewa",
            sortOrder = 1
        ),
        SubjectEntity(
            id = "iq",
            titleEn = "Intelligence Quotient",
            titleNe = "बौद्धिक परीक्षण (IQ)",
            descriptionEn = "Demo verbal, numerical, and spatial reasoning structure.",
            descriptionNe = "भाषिक, गणितीय र आकृति तर्कको डेमो संरचना।",
            categoryKey = "loksewa",
            sortOrder = 2
        ),
        SubjectEntity(
            id = "nepali",
            titleEn = "Nepali Language",
            titleNe = "नेपाली भाषा",
            descriptionEn = "Demo grammar, comprehension, and writing structure.",
            descriptionNe = "व्याकरण, बोध र लेखनको डेमो संरचना।",
            categoryKey = "loksewa",
            sortOrder = 3
        ),
        SubjectEntity(
            id = "english",
            titleEn = "English Language",
            titleNe = "अंग्रेजी भाषा",
            descriptionEn = "Demo vocabulary, grammar, and reading structure.",
            descriptionNe = "शब्दावली, व्याकरण र पठनको डेमो संरचना।",
            categoryKey = "loksewa",
            sortOrder = 4
        ),
        SubjectEntity(
            id = "constitution",
            titleEn = "Constitution & Law",
            titleNe = "संविधान तथा कानून",
            descriptionEn = "Demo constitutional framework and public law topics.",
            descriptionNe = "संवैधानिक ढाँचा र सार्वजनिक कानूनको डेमो संरचना।",
            categoryKey = "loksewa",
            sortOrder = 5
        ),
        SubjectEntity(
            id = "public_admin",
            titleEn = "Public Administration",
            titleNe = "सार्वजनिक प्रशासन",
            descriptionEn = "Demo governance, office management, and service delivery topics.",
            descriptionNe = "शासन, कार्यालय व्यवस्थापन र सेवा प्रवाहको डेमो संरचना।",
            categoryKey = "loksewa",
            sortOrder = 6
        ),
        SubjectEntity(
            id = "current_affairs",
            titleEn = "Current Affairs",
            titleNe = "समसामयिक घटनाक्रम",
            descriptionEn = "Demo national and international affairs tracking.",
            descriptionNe = "राष्ट्रिय तथा अन्तर्राष्ट्रिय समसामयिक विषयको डेमो संरचना।",
            categoryKey = "loksewa",
            sortOrder = 7
        ),
        SubjectEntity(
            id = "banking",
            titleEn = "Banking",
            titleNe = "बैंकिङ",
            descriptionEn = "Demo banking fundamentals, accounting, and monetary basics.",
            descriptionNe = "बैंकिङ आधारभूत, लेखा र मौद्रिक नीतिको डेमो संरचना।",
            categoryKey = "banking",
            sortOrder = 8
        ),
        SubjectEntity(
            id = "education",
            titleEn = "Education",
            titleNe = "शिक्षा",
            descriptionEn = "Demo pedagogy, curriculum, and educational psychology topics.",
            descriptionNe = "शिक्षण विधि, पाठ्यक्रम र शिक्षा मनोविज्ञानको डेमो संरचना।",
            categoryKey = "education",
            sortOrder = 9
        ),
        SubjectEntity(
            id = "security_forces",
            titleEn = "Security Forces",
            titleNe = "सुरक्षा निकाय",
            descriptionEn = "Dedicated sections for Nepal Police, Armed Police Force, and Nepal Army.",
            descriptionNe = "नेपाल प्रहरी, सशस्त्र प्रहरी बल र नेपाली सेनाका छुट्टाछुट्टै खण्डहरू।",
            categoryKey = "security",
            isSecurityHub = true,
            sortOrder = 10
        ),
        SubjectEntity(
            id = "loksewa_prep",
            titleEn = "Loksewa Preparation",
            titleNe = "लोकसेवा तयारी",
            descriptionEn = "Learning Material: Kharidar, Nayab Subba, Section Officer, Papers I–III, Written & Interview.",
            descriptionNe = "अध्ययन सामग्री: खरिदार, नायब सुब्बा, शाखा अधिकृत, पत्र १–३, लिखित र अन्तर्वार्ता।",
            categoryKey = "loksewa",
            sortOrder = 11
        ),
        SubjectEntity(
            id = "provincial_loksewa",
            titleEn = "Provincial Loksewa",
            titleNe = "प्रदेश लोकसेवा",
            descriptionEn = "Learning Material structures for all 7 provinces (not official syllabus).",
            descriptionNe = "सबै ७ प्रदेशका लागि अध्ययन सामग्री संरचना (आधिकारिक पाठ्यक्रम होइन)।",
            categoryKey = "loksewa",
            sortOrder = 12
        ),
        SubjectEntity(
            id = "interview_prep",
            titleEn = "Interview Preparation",
            titleNe = "अन्तर्वार्ता तयारी",
            descriptionEn = "Learning Material for communication, situational judgment, and current issues.",
            descriptionNe = "सञ्चार, परिस्थितिजन्य निर्णय र समसामयिक विषयका अध्ययन सामग्री।",
            categoryKey = "loksewa",
            sortOrder = 13
        )
    )

    private val securityDisciplines = listOf(
        Triple("gk", "General Knowledge", "सामान्य ज्ञान"),
        Triple("iq", "Intelligence Testing", "बौद्धिक परीक्षण"),
        Triple("nepali", "Nepali Language", "नेपाली भाषा"),
        Triple("english", "English Language", "अंग्रेजी भाषा"),
        Triple("law", "Constitution and Law", "संविधान तथा कानून"),
        Triple("org", "Organization Studies", "संगठन अध्ययन"),
        Triple("current", "Current Affairs", "समसामयिक घटनाक्रम")
    )

    val chapters: List<ChapterEntity> = buildList {
        addAll(
            listOf(
                ChapterEntity("gk_01", "gk", null, 1, "Geography of Nepal", "नेपालको भूगोल", "Demo overview of physiographic regions and rivers.", "भौगोलिक क्षेत्र र नदीहरूको डेमो परिचय।", DifficultyLevel.EASY, 35),
                ChapterEntity("gk_02", "gk", null, 2, "History & Culture", "इतिहास तथा संस्कृति", "Demo timeline of eras, heritage, and traditions.", "कालखण्ड, सम्पदा र परम्पराको डेमो रूपरेखा।", DifficultyLevel.MEDIUM, 45),
                ChapterEntity("gk_03", "gk", null, 3, "Science & Environment", "विज्ञान तथा वातावरण", "Demo scientific principles and ecology fundamentals.", "वैज्ञानिक सिद्धान्त र वातावरणका आधारभूत पक्ष।", DifficultyLevel.MEDIUM, 40),
                ChapterEntity("iq_01", "iq", null, 1, "Series & Analogies", "श्रृङ्खला र सादृश्य", "Demo number and letter pattern reasoning.", "अंक र अक्षर अनुक्रम तर्कको डेमो अभ्यास।", DifficultyLevel.EASY, 30),
                ChapterEntity("iq_02", "iq", null, 2, "Logical & Analytical Reasoning", "तार्किक र विश्लेषणात्मक क्षमता", "Demo deduction, ranking, and seating structure.", "निष्कर्ष, क्रम र स्थान तर्कको डेमो संरचना।", DifficultyLevel.HARD, 50),
                ChapterEntity("ne_01", "nepali", null, 1, "Grammar Basics", "व्याकरण आधार", "Demo parts of speech, tense, and spelling guide.", "शब्दवर्ग, काल र हिज्जेको डेमो परिचय।", DifficultyLevel.EASY, 30),
                ChapterEntity("en_01", "english", null, 1, "Grammar & Comprehension", "व्याकरण तथा बोध", "Demo sentence structure and passage skills.", "वाक्य संरचना र पठन सीपको डेमो रूपरेखा।", DifficultyLevel.MEDIUM, 35),
                ChapterEntity("con_01", "constitution", null, 1, "Constitutional Structure", "संवैधानिक संरचना", "Demo federal framework and fundamental rights outline.", "संघीय संरचना र मौलिक हकको डेमो परिचय।", DifficultyLevel.MEDIUM, 45),
                ChapterEntity("pa_01", "public_admin", null, 1, "Principles of Public Administration", "सार्वजनिक प्रशासनका सिद्धान्त", "Demo service delivery and governance structure.", "सेवा प्रवाह र सुशासनको डेमो संरचना।", DifficultyLevel.MEDIUM, 40),
                ChapterEntity("ca_01", "current_affairs", null, 1, "National & Global Updates", "राष्ट्रिय तथा विश्व अपडेट", "Demo template for verified periodic summaries.", "प्रमाणित समसामयिक सारांशका लागि डेमो ढाँचा।", DifficultyLevel.EASY, 25),
                ChapterEntity("bk_01", "banking", null, 1, "Banking Fundamentals", "बैंकिङ आधारभूत", "Demo commercial banking and financial literacy topics.", "वाणिज्य बैंकिङ र वित्तीय साक्षरताको डेमो परिचय।", DifficultyLevel.MEDIUM, 40),
                ChapterEntity("ed_01", "education", null, 1, "Foundations of Education", "शिक्षाका आधारहरू", "Demo pedagogy and learner development framework.", "शिक्षण विधि र विद्यार्थी विकासको डेमो ढाँचा।", DifficultyLevel.MEDIUM, 35),
                ChapterEntity("lp_01", "loksewa_prep", null, 1, "Kharidar", "खरिदार", "Learning Material overview — not an official syllabus.", "अध्ययन सामग्री परिचय — आधिकारिक पाठ्यक्रम होइन।", DifficultyLevel.EASY, 35),
                ChapterEntity("lp_02", "loksewa_prep", null, 2, "Nayab Subba", "नायब सुब्बा", "Learning Material overview — not an official syllabus.", "अध्ययन सामग्री परिचय — आधिकारिक पाठ्यक्रम होइन।", DifficultyLevel.MEDIUM, 40),
                ChapterEntity("lp_03", "loksewa_prep", null, 3, "Section Officer", "शाखा अधिकृत", "Learning Material overview — not an official syllabus.", "अध्ययन सामग्री परिचय — आधिकारिक पाठ्यक्रम होइन।", DifficultyLevel.HARD, 50),
                ChapterEntity("lp_04", "loksewa_prep", null, 4, "First Paper", "प्रथम पत्र", "Learning Material structure for objective preparation.", "वस्तुगत तयारीका लागि अध्ययन सामग्री संरचना।", DifficultyLevel.MEDIUM, 40),
                ChapterEntity("lp_05", "loksewa_prep", null, 5, "Second Paper", "द्वितीय पत्र", "Learning Material structure for governance and writing.", "शासन र लेखनका लागि अध्ययन सामग्री संरचना।", DifficultyLevel.HARD, 45),
                ChapterEntity("lp_06", "loksewa_prep", null, 6, "Third Paper", "तृतीय पत्र", "Learning Material structure for administrative law/services.", "प्रशासनिक विषयका लागि अध्ययन सामग्री संरचना।", DifficultyLevel.HARD, 45),
                ChapterEntity("lp_07", "loksewa_prep", null, 7, "Written Examination", "लिखित परीक्षा", "Learning Material guide for structured answer writing.", "व्यवस्थित उत्तर लेखनका लागि अध्ययन सामग्री।", DifficultyLevel.MEDIUM, 35),
                ChapterEntity("lp_08", "loksewa_prep", null, 8, "Interview", "अन्तर्वार्ता", "Learning Material guide for board interview readiness.", "अन्तर्वार्ता तयारीका लागि अध्ययन सामग्री।", DifficultyLevel.MEDIUM, 30),
                ChapterEntity("pl_01", "provincial_loksewa", null, 1, "Koshi Province PSC", "कोशी प्रदेश लोकसेवा", "Learning Material — verify syllabus on psc.p1.gov.np.", "अध्ययन सामग्री — पाठ्यक्रम psc.p1.gov.np मा जाँच गर्नुहोस्।", DifficultyLevel.MEDIUM, 30),
                ChapterEntity("pl_02", "provincial_loksewa", null, 2, "Madhesh Province PSC", "मधेश प्रदेश लोकसेवा", "Learning Material — verify syllabus on ppsc.p2.gov.np.", "अध्ययन सामग्री — पाठ्यक्रम ppsc.p2.gov.np मा जाँच गर्नुहोस्।", DifficultyLevel.MEDIUM, 30),
                ChapterEntity("pl_03", "provincial_loksewa", null, 3, "Bagmati Province PSC", "बागमती प्रदेश लोकसेवा", "Learning Material — verify syllabus on spsc.bagamati.gov.np.", "अध्ययन सामग्री — पाठ्यक्रम spsc.bagamati.gov.np मा जाँच गर्नुहोस्।", DifficultyLevel.MEDIUM, 30),
                ChapterEntity("pl_04", "provincial_loksewa", null, 4, "Gandaki Province PSC", "गण्डकी प्रदेश लोकसेवा", "Learning Material — verify syllabus on ppsc.gandaki.gov.np.", "अध्ययन सामग्री — पाठ्यक्रम ppsc.gandaki.gov.np मा जाँच गर्नुहोस्।", DifficultyLevel.MEDIUM, 30),
                ChapterEntity("pl_05", "provincial_loksewa", null, 5, "Lumbini Province PSC", "लुम्बिनी प्रदेश लोकसेवा", "Learning Material — verify syllabus on ppsc.lumbini.gov.np.", "अध्ययन सामग्री — पाठ्यक्रम ppsc.lumbini.gov.np मा जाँच गर्नुहोस्।", DifficultyLevel.MEDIUM, 30),
                ChapterEntity("pl_06", "provincial_loksewa", null, 6, "Karnali Province PSC", "कर्णाली प्रदेश लोकसेवा", "Learning Material — verify syllabus on ppsc.karnali.gov.np.", "अध्ययन सामग्री — पाठ्यक्रम ppsc.karnali.gov.np मा जाँच गर्नुहोस्।", DifficultyLevel.MEDIUM, 30),
                ChapterEntity("pl_07", "provincial_loksewa", null, 7, "Sudurpashchim Province PSC", "सुदूरपश्चिम प्रदेश लोकसेवा", "Learning Material — verify syllabus on psc.sudurpashchim.gov.np.", "अध्ययन सामग्री — पाठ्यक्रम psc.sudurpashchim.gov.np मा जाँच गर्नुहोस्।", DifficultyLevel.MEDIUM, 30),
                ChapterEntity("iv_01", "interview_prep", null, 1, "Communication & Presence", "सञ्चार तथा प्रस्तुति", "Learning Material for concise structured answers.", "संक्षिप्त र व्यवस्थित उत्तरका लागि अध्ययन सामग्री।", DifficultyLevel.EASY, 25),
                ChapterEntity("iv_02", "interview_prep", null, 2, "Situational Judgment", "परिस्थितिजन्य निर्णय", "Learning Material for ethics and decision-making scenarios.", "नैतिकता र निर्णय अभ्यासका लागि अध्ययन सामग्री।", DifficultyLevel.MEDIUM, 30),
                ChapterEntity("iv_03", "interview_prep", null, 3, "Current Issues Discussion", "समसामयिक विषय छलफल", "Learning Material guide for balanced public-policy answers.", "सन्तुलित नीतिगत छलफलका लागि अध्ययन सामग्री।", DifficultyLevel.MEDIUM, 30)
            )
        )

        SecurityBranch.entries.forEach { branch ->
            securityDisciplines.forEachIndexed { idx, (key, en, ne) ->
                add(
                    ChapterEntity(
                        id = "sec_${branch.name.lowercase()}_$key",
                        subjectId = "security_forces",
                        securityBranch = branch,
                        chapterNumber = idx + 1,
                        titleEn = en,
                        titleNe = ne,
                        descriptionEn = "Demo section for ${branch.labelEn} — not an official syllabus.",
                        descriptionNe = "${branch.labelNe} का लागि डेमो खण्ड — आधिकारिक पाठ्यक्रम होइन।",
                        difficulty = if (idx % 2 == 0) DifficultyLevel.EASY else DifficultyLevel.MEDIUM,
                        estimatedMinutes = 35
                    )
                )
            }
        }
    }

    val topics: List<TopicEntity> = chapters.filterNot { it.subjectId == "security_forces" }.flatMap { chapter ->
        listOf(
            TopicEntity(
                id = "${chapter.id}_t1",
                chapterId = chapter.id,
                titleEn = "Core Concepts Overview",
                titleNe = "मुख्य अवधारणा परिचय",
                summaryEn = "Demo foundational overview prepared for Phase 3 structure.",
                summaryNe = "चरण ३ संरचनाका लागि तयार गरिएको डेमो परिचय।",
                sortOrder = 1
            ),
            TopicEntity(
                id = "${chapter.id}_t2",
                chapterId = chapter.id,
                titleEn = "Applied Key Points",
                titleNe = "व्यावहारिक मुख्य बुँदाहरू",
                summaryEn = "Demo structured bullet points and revision prompts.",
                summaryNe = "डेमो बुँदाहरू र पुनरावलोकन प्रश्न संरचना।",
                sortOrder = 2
            )
        )
    }

    val subtopics: List<SubtopicEntity> = topics.map { topic ->
        SubtopicEntity(
            id = "${topic.id}_s1",
            topicId = topic.id,
            titleEn = "Foundational Summary (Demo)",
            titleNe = "आधारभूत सारांश (डेमो)",
            contentEn = "Replace this Demo block with verified study notes when licensed content is imported.",
            contentNe = "प्रमाणित अध्ययन सामग्री उपलब्ध भएपछि यो डेमो खण्ड प्रतिस्थापन गर्नुहोस्।",
            sortOrder = 1
        )
    }

    val notes: List<StudyNoteEntity> = chapters.take(6).map { chapter ->
        StudyNoteEntity(
            id = "note_${chapter.id}_fact",
            chapterId = chapter.id,
            noteTitle = "Demo Study Reference",
            noteBody = "Unverified demo placeholder note. Connect verified curriculum sources before release.",
            isImportantFact = true,
            isDemo = true,
            updatedAtEpochMs = 1766270000000L
        )
    }
}
