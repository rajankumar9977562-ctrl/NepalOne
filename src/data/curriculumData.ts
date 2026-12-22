export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type SecurityBranchId = 'nepal_police' | 'armed_police_force' | 'nepal_army';

export interface SubjectItem {
  id: string;
  titleEn: string;
  titleNe: string;
  descEn: string;
  descNe: string;
  category: 'Loksewa' | 'Banking' | 'Education' | 'Security';
  isSecurityHub?: boolean;
}

export interface TopicItem {
  id: string;
  titleEn: string;
  titleNe: string;
  summaryEn: string;
  summaryNe: string;
  subtopicEn: string;
  subtopicNe: string;
}

export interface ChapterItem {
  id: string;
  subjectId: string;
  branch?: SecurityBranchId;
  number: number;
  titleEn: string;
  titleNe: string;
  descEn: string;
  descNe: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  topics: TopicItem[];
}

export interface StudyNoteRecord {
  id: string;
  chapterId: string;
  title: string;
  body: string;
  createdAt: string;
}

export interface RevisionRecord {
  id: string;
  chapterId: string;
  summary: string;
  minutes: number;
  date: string;
}

export interface ReminderRecord {
  id: string;
  title: string;
  date: string;
}

export const securityBranches: Array<{ id: SecurityBranchId; labelEn: string; labelNe: string }> = [
  { id: 'nepal_police', labelEn: 'Nepal Police', labelNe: 'नेपाल प्रहरी' },
  { id: 'armed_police_force', labelEn: 'Armed Police Force', labelNe: 'सशस्त्र प्रहरी बल' },
  { id: 'nepal_army', labelEn: 'Nepal Army', labelNe: 'नेपाली सेना' },
];

export const vacancyScopes = [
  'Federal Government',
  'Koshi',
  'Madhesh',
  'Bagmati',
  'Gandaki',
  'Lumbini',
  'Karnali',
  'Sudurpashchim',
] as const;

export const subjectsData: SubjectItem[] = [
  { id: 'gk', titleEn: 'General Knowledge', titleNe: 'सामान्य ज्ञान (GK)', descEn: 'Geography, history, culture, and science demo chapter structure.', descNe: 'भूगोल, इतिहास, संस्कृति र विज्ञानको डेमो अध्याय संरचना।', category: 'Loksewa' },
  { id: 'iq', titleEn: 'Intelligence Quotient', titleNe: 'बौद्धिक परीक्षण (IQ)', descEn: 'Verbal, numerical, and spatial reasoning demo structure.', descNe: 'भाषिक, गणितीय र आकृति तर्कको डेमो संरचना।', category: 'Loksewa' },
  { id: 'nepali', titleEn: 'Nepali Language', titleNe: 'नेपाली भाषा', descEn: 'Grammar, comprehension, and writing demo structure.', descNe: 'व्याकरण, बोध र लेखनको डेमो संरचना।', category: 'Loksewa' },
  { id: 'english', titleEn: 'English Language', titleNe: 'अंग्रेजी भाषा', descEn: 'Vocabulary, grammar, and reading demo structure.', descNe: 'शब्दावली, व्याकरण र पठनको डेमो संरचना।', category: 'Loksewa' },
  { id: 'constitution', titleEn: 'Constitution & Law', titleNe: 'संविधान तथा कानून', descEn: 'Constitutional framework and public law demo topics.', descNe: 'संवैधानिक ढाँचा र सार्वजनिक कानूनको डेमो संरचना।', category: 'Loksewa' },
  { id: 'public_admin', titleEn: 'Public Administration', titleNe: 'सार्वजनिक प्रशासन', descEn: 'Governance, office management, and service delivery topics.', descNe: 'शासन, कार्यालय व्यवस्थापन र सेवा प्रवाहको डेमो संरचना।', category: 'Loksewa' },
  { id: 'current_affairs', titleEn: 'Current Affairs', titleNe: 'समसामयिक घटनाक्रम', descEn: 'National and international affairs tracking template.', descNe: 'राष्ट्रिय तथा अन्तर्राष्ट्रिय समसामयिक विषयको डेमो संरचना।', category: 'Loksewa' },
  { id: 'banking', titleEn: 'Banking Sewa', titleNe: 'बैंकिङ सेवा', descEn: 'NRB, RBB, NBL, ADBL fundamentals, accounting, and monetary basics.', descNe: 'NRB, RBB, NBL, ADBL आधारभूत, लेखा र मौद्रिक नीतिको अध्ययन संरचना।', category: 'Banking' },
  { id: 'education', titleEn: 'Shikshak Sewa (TSC)', titleNe: 'शिक्षक सेवा (TSC)', descEn: 'Pedagogy, curriculum, license prep, and educational psychology topics.', descNe: 'शिक्षण विधि, पाठ्यक्रम, लाइसेन्स र शिक्षा मनोविज्ञानको अध्ययन संरचना।', category: 'Education' },
  { id: 'security_forces', titleEn: 'Security Services', titleNe: 'सुरक्षा सेवा', descEn: 'Separate hubs for Nepal Police, Armed Police Force, and Nepal Army.', descNe: 'नेपाल प्रहरी, सशस्त्र प्रहरी बल र नेपाली सेनाका छुट्टाछुट्टै खण्डहरू।', category: 'Security', isSecurityHub: true },
  { id: 'loksewa_prep', titleEn: 'Loksewa Preparation', titleNe: 'लोकसेवा तयारी', descEn: 'Learning Material: Kharidar, Nayab Subba, Section Officer, Papers I–III, Written & Interview.', descNe: 'अध्ययन सामग्री: खरिदार, नायब सुब्बा, शाखा अधिकृत, पत्र १–३, लिखित र अन्तर्वार्ता।', category: 'Loksewa' },
  { id: 'provincial_loksewa', titleEn: 'Provincial Loksewa', titleNe: 'प्रदेश लोकसेवा', descEn: 'Learning Material structures for all 7 provinces (not official syllabus).', descNe: 'सबै ७ प्रदेशका लागि अध्ययन सामग्री संरचना (आधिकारिक पाठ्यक्रम होइन)।', category: 'Loksewa' },
  { id: 'interview_prep', titleEn: 'Interview Preparation', titleNe: 'अन्तर्वार्ता तयारी', descEn: 'Learning Material for communication, situational judgment, and current issues.', descNe: 'सञ्चार, परिस्थितिजन्य निर्णय र समसामयिक विषयका अध्ययन सामग्री।', category: 'Loksewa' },
];

const makeTopics = (prefix: string): TopicItem[] => [
  {
    id: `${prefix}_t1`,
    titleEn: 'Core Concepts Overview',
    titleNe: 'मुख्य अवधारणा परिचय',
    summaryEn: 'Demo foundational overview ready for verified specification content.',
    summaryNe: 'प्रमाणित पाठ्यक्रम सामग्रीका लागि तयार गरिएको डेमो परिचय।',
    subtopicEn: 'Foundational Summary (Demo)',
    subtopicNe: 'आधारभूत सारांश (डेमो)',
  },
  {
    id: `${prefix}_t2`,
    titleEn: 'Applied Key Points',
    titleNe: 'व्यावहारिक मुख्य बुँदाहरू',
    summaryEn: 'Demo structured key points and revision checklist.',
    summaryNe: 'डेमो मुख्य बुँदा र पुनरावलोकन सूची।',
    subtopicEn: 'Revision Prompt (Demo)',
    subtopicNe: 'पुनरावलोकन संकेत (डेमो)',
  },
];

const securityDisciplines = [
  ['gk', 'General Knowledge', 'सामान्य ज्ञान'],
  ['iq', 'Intelligence Testing', 'बौद्धिक परीक्षण'],
  ['nepali', 'Nepali Language', 'नेपाली भाषा'],
  ['english', 'English Language', 'अंग्रेजी भाषा'],
  ['law', 'Constitution and Law', 'संविधान तथा कानून'],
  ['org', 'Organization Studies', 'संगठन अध्ययन'],
  ['current', 'Current Affairs', 'समसामयिक घटनाक्रम'],
] as const;

export const chaptersData: ChapterItem[] = [
  { id: 'gk_01', subjectId: 'gk', number: 1, titleEn: 'Geography of Nepal', titleNe: 'नेपालको भूगोल', descEn: 'Demo overview of physiographic regions and rivers.', descNe: 'भौगोलिक क्षेत्र र नदीहरूको डेमो परिचय।', difficulty: 'Easy', estimatedMinutes: 35, topics: makeTopics('gk_01') },
  { id: 'gk_02', subjectId: 'gk', number: 2, titleEn: 'History & Culture', titleNe: 'इतिहास तथा संस्कृति', descEn: 'Demo timeline of eras, heritage, and traditions.', descNe: 'कालखण्ड, सम्पदा र परम्पराको डेमो रूपरेखा।', difficulty: 'Medium', estimatedMinutes: 45, topics: makeTopics('gk_02') },
  { id: 'gk_03', subjectId: 'gk', number: 3, titleEn: 'Science & Environment', titleNe: 'विज्ञान तथा वातावरण', descEn: 'Demo scientific principles and ecology fundamentals.', descNe: 'वैज्ञानिक सिद्धान्त र वातावरणका आधारभूत पक्ष।', difficulty: 'Medium', estimatedMinutes: 40, topics: makeTopics('gk_03') },
  { id: 'iq_01', subjectId: 'iq', number: 1, titleEn: 'Series & Analogies', titleNe: 'श्रृङ्खला र सादृश्य', descEn: 'Demo number and letter pattern reasoning.', descNe: 'अंक र अक्षर अनुक्रम तर्कको डेमो अभ्यास।', difficulty: 'Easy', estimatedMinutes: 30, topics: makeTopics('iq_01') },
  { id: 'iq_02', subjectId: 'iq', number: 2, titleEn: 'Logical & Analytical Reasoning', titleNe: 'तार्किक र विश्लेषणात्मक क्षमता', descEn: 'Demo deduction, ranking, and seating structure.', descNe: 'निष्कर्ष, क्रम र स्थान तर्कको डेमो संरचना।', difficulty: 'Hard', estimatedMinutes: 50, topics: makeTopics('iq_02') },
  { id: 'ne_01', subjectId: 'nepali', number: 1, titleEn: 'Grammar Basics', titleNe: 'व्याकरण आधार', descEn: 'Demo parts of speech, tense, and spelling guide.', descNe: 'शब्दवर्ग, काल र हिज्जेको डेमो परिचय।', difficulty: 'Easy', estimatedMinutes: 30, topics: makeTopics('ne_01') },
  { id: 'en_01', subjectId: 'english', number: 1, titleEn: 'Grammar & Comprehension', titleNe: 'व्याकरण तथा बोध', descEn: 'Demo sentence structure and passage skills.', descNe: 'वाक्य संरचना र पठन सीपको डेमो रूपरेखा।', difficulty: 'Medium', estimatedMinutes: 35, topics: makeTopics('en_01') },
  { id: 'con_01', subjectId: 'constitution', number: 1, titleEn: 'Constitutional Structure', titleNe: 'संवैधानिक संरचना', descEn: 'Demo federal framework and fundamental rights outline.', descNe: 'संघीय संरचना र मौलिक हकको डेमो परिचय।', difficulty: 'Medium', estimatedMinutes: 45, topics: makeTopics('con_01') },
  { id: 'pa_01', subjectId: 'public_admin', number: 1, titleEn: 'Principles of Public Administration', titleNe: 'सार्वजनिक प्रशासनका सिद्धान्त', descEn: 'Demo service delivery and governance structure.', descNe: 'सेवा प्रवाह र सुशासनको डेमो संरचना।', difficulty: 'Medium', estimatedMinutes: 40, topics: makeTopics('pa_01') },
  { id: 'ca_01', subjectId: 'current_affairs', number: 1, titleEn: 'National & Global Updates', titleNe: 'राष्ट्रिय तथा विश्व अपडेट', descEn: 'Demo template for verified periodic summaries.', descNe: 'प्रमाणित समसामयिक सारांशका लागि डेमो ढाँचा।', difficulty: 'Easy', estimatedMinutes: 25, topics: makeTopics('ca_01') },
  { id: 'bk_01', subjectId: 'banking', number: 1, titleEn: 'Banking Fundamentals', titleNe: 'बैंकिङ आधारभूत', descEn: 'Demo commercial banking and financial literacy topics.', descNe: 'वाणिज्य बैंकिङ र वित्तीय साक्षरताको डेमो परिचय।', difficulty: 'Medium', estimatedMinutes: 40, topics: makeTopics('bk_01') },
  { id: 'ed_01', subjectId: 'education', number: 1, titleEn: 'Foundations of Education', titleNe: 'शिक्षाका आधारहरू', descEn: 'Demo pedagogy and learner development framework.', descNe: 'शिक्षण विधि र विद्यार्थी विकासको डेमो ढाँचा।', difficulty: 'Medium', estimatedMinutes: 35, topics: makeTopics('ed_01') },
  { id: 'lp_01', subjectId: 'loksewa_prep', number: 1, titleEn: 'Kharidar', titleNe: 'खरिदार', descEn: 'Learning Material overview — not an official syllabus.', descNe: 'अध्ययन सामग्री परिचय — आधिकारिक पाठ्यक्रम होइन।', difficulty: 'Easy', estimatedMinutes: 35, topics: makeTopics('lp_01') },
  { id: 'lp_02', subjectId: 'loksewa_prep', number: 2, titleEn: 'Nayab Subba', titleNe: 'नायब सुब्बा', descEn: 'Learning Material overview — not an official syllabus.', descNe: 'अध्ययन सामग्री परिचय — आधिकारिक पाठ्यक्रम होइन।', difficulty: 'Medium', estimatedMinutes: 40, topics: makeTopics('lp_02') },
  { id: 'lp_03', subjectId: 'loksewa_prep', number: 3, titleEn: 'Section Officer', titleNe: 'शाखा अधिकृत', descEn: 'Learning Material overview — not an official syllabus.', descNe: 'अध्ययन सामग्री परिचय — आधिकारिक पाठ्यक्रम होइन।', difficulty: 'Hard', estimatedMinutes: 50, topics: makeTopics('lp_03') },
  { id: 'lp_04', subjectId: 'loksewa_prep', number: 4, titleEn: 'First Paper', titleNe: 'प्रथम पत्र', descEn: 'Learning Material structure for objective preparation.', descNe: 'वस्तुगत तयारीका लागि अध्ययन सामग्री संरचना।', difficulty: 'Medium', estimatedMinutes: 40, topics: makeTopics('lp_04') },
  { id: 'lp_05', subjectId: 'loksewa_prep', number: 5, titleEn: 'Second Paper', titleNe: 'द्वितीय पत्र', descEn: 'Learning Material structure for governance and writing.', descNe: 'शासन र लेखनका लागि अध्ययन सामग्री संरचना।', difficulty: 'Hard', estimatedMinutes: 45, topics: makeTopics('lp_05') },
  { id: 'lp_06', subjectId: 'loksewa_prep', number: 6, titleEn: 'Third Paper', titleNe: 'तृतीय पत्र', descEn: 'Learning Material structure for administrative services.', descNe: 'प्रशासनिक विषयका लागि अध्ययन सामग्री संरचना।', difficulty: 'Hard', estimatedMinutes: 45, topics: makeTopics('lp_06') },
  { id: 'lp_07', subjectId: 'loksewa_prep', number: 7, titleEn: 'Written Examination', titleNe: 'लिखित परीक्षा', descEn: 'Learning Material guide for structured answer writing.', descNe: 'व्यवस्थित उत्तर लेखनका लागि अध्ययन सामग्री।', difficulty: 'Medium', estimatedMinutes: 35, topics: makeTopics('lp_07') },
  { id: 'lp_08', subjectId: 'loksewa_prep', number: 8, titleEn: 'Interview', titleNe: 'अन्तर्वार्ता', descEn: 'Learning Material guide for board interview readiness.', descNe: 'अन्तर्वार्ता तयारीका लागि अध्ययन सामग्री।', difficulty: 'Medium', estimatedMinutes: 30, topics: makeTopics('lp_08') },
  { id: 'pl_01', subjectId: 'provincial_loksewa', number: 1, titleEn: 'Koshi Province PSC', titleNe: 'कोशी प्रदेश लोकसेवा', descEn: 'Learning Material — verify syllabus on psc.p1.gov.np.', descNe: 'अध्ययन सामग्री — पाठ्यक्रम psc.p1.gov.np मा जाँच गर्नुहोस्।', difficulty: 'Medium', estimatedMinutes: 30, topics: makeTopics('pl_01') },
  { id: 'pl_02', subjectId: 'provincial_loksewa', number: 2, titleEn: 'Madhesh Province PSC', titleNe: 'मधेश प्रदेश लोकसेवा', descEn: 'Learning Material — verify syllabus on ppsc.p2.gov.np.', descNe: 'अध्ययन सामग्री — पाठ्यक्रम ppsc.p2.gov.np मा जाँच गर्नुहोस्।', difficulty: 'Medium', estimatedMinutes: 30, topics: makeTopics('pl_02') },
  { id: 'pl_03', subjectId: 'provincial_loksewa', number: 3, titleEn: 'Bagmati Province PSC', titleNe: 'बागमती प्रदेश लोकसेवा', descEn: 'Learning Material — verify syllabus on spsc.bagamati.gov.np.', descNe: 'अध्ययन सामग्री — पाठ्यक्रम spsc.bagamati.gov.np मा जाँच गर्नुहोस्।', difficulty: 'Medium', estimatedMinutes: 30, topics: makeTopics('pl_03') },
  { id: 'pl_04', subjectId: 'provincial_loksewa', number: 4, titleEn: 'Gandaki Province PSC', titleNe: 'गण्डकी प्रदेश लोकसेवा', descEn: 'Learning Material — verify syllabus on ppsc.gandaki.gov.np.', descNe: 'अध्ययन सामग्री — पाठ्यक्रम ppsc.gandaki.gov.np मा जाँच गर्नुहोस्।', difficulty: 'Medium', estimatedMinutes: 30, topics: makeTopics('pl_04') },
  { id: 'pl_05', subjectId: 'provincial_loksewa', number: 5, titleEn: 'Lumbini Province PSC', titleNe: 'लुम्बिनी प्रदेश लोकसेवा', descEn: 'Learning Material — verify syllabus on ppsc.lumbini.gov.np.', descNe: 'अध्ययन सामग्री — पाठ्यक्रम ppsc.lumbini.gov.np मा जाँच गर्नुहोस्।', difficulty: 'Medium', estimatedMinutes: 30, topics: makeTopics('pl_05') },
  { id: 'pl_06', subjectId: 'provincial_loksewa', number: 6, titleEn: 'Karnali Province PSC', titleNe: 'कर्णाली प्रदेश लोकसेवा', descEn: 'Learning Material — verify syllabus on ppsc.karnali.gov.np.', descNe: 'अध्ययन सामग्री — पाठ्यक्रम ppsc.karnali.gov.np मा जाँच गर्नुहोस्।', difficulty: 'Medium', estimatedMinutes: 30, topics: makeTopics('pl_06') },
  { id: 'pl_07', subjectId: 'provincial_loksewa', number: 7, titleEn: 'Sudurpashchim Province PSC', titleNe: 'सुदूरपश्चिम प्रदेश लोकसेवा', descEn: 'Learning Material — verify syllabus on psc.sudurpashchim.gov.np.', descNe: 'अध्ययन सामग्री — पाठ्यक्रम psc.sudurpashchim.gov.np मा जाँच गर्नुहोस्।', difficulty: 'Medium', estimatedMinutes: 30, topics: makeTopics('pl_07') },
  { id: 'iv_01', subjectId: 'interview_prep', number: 1, titleEn: 'Communication & Presence', titleNe: 'सञ्चार तथा प्रस्तुति', descEn: 'Learning Material for concise structured answers.', descNe: 'संक्षिप्त र व्यवस्थित उत्तरका लागि अध्ययन सामग्री।', difficulty: 'Easy', estimatedMinutes: 25, topics: makeTopics('iv_01') },
  { id: 'iv_02', subjectId: 'interview_prep', number: 2, titleEn: 'Situational Judgment', titleNe: 'परिस्थितिजन्य निर्णय', descEn: 'Learning Material for ethics and decision-making scenarios.', descNe: 'नैतिकता र निर्णय अभ्यासका लागि अध्ययन सामग्री।', difficulty: 'Medium', estimatedMinutes: 30, topics: makeTopics('iv_02') },
  { id: 'iv_03', subjectId: 'interview_prep', number: 3, titleEn: 'Current Issues Discussion', titleNe: 'समसामयिक विषय छलफल', descEn: 'Learning Material guide for balanced public-policy answers.', descNe: 'सन्तुलित नीतिगत छलफलका लागि अध्ययन सामग्री।', difficulty: 'Medium', estimatedMinutes: 30, topics: makeTopics('iv_03') },
  ...securityBranches.flatMap((branch) =>
    securityDisciplines.map(([key, en, ne], idx) => ({
      id: `sec_${branch.id}_${key}`,
      subjectId: 'security_forces',
      branch: branch.id,
      number: idx + 1,
      titleEn: en,
      titleNe: ne,
      descEn: `Demo section for ${branch.labelEn} — not an official syllabus.`,
      descNe: `${branch.labelNe} का लागि डेमो खण्ड — आधिकारिक पाठ्यक्रम होइन।`,
      difficulty: (idx % 2 === 0 ? 'Easy' : 'Medium') as Difficulty,
      estimatedMinutes: 35,
      topics: makeTopics(`sec_${branch.id}_${key}`),
    }))
  ),
];

export const learningSectionTabs = [
  'Introduction',
  'Study Notes',
  'Important Facts',
  'Topic-wise Learning',
  'Practice MCQs',
  'Chapter Test',
  'Detailed Explanations',
  'Bookmarks',
  'Revision',
  'Learning Progress',
] as const;
