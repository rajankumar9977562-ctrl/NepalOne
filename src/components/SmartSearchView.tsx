import { useMemo, useState } from 'react';
import { ArrowRight, Clock, Search, ShieldCheck, Trash2, X } from 'lucide-react';
import type { AppLang } from '../types/app';
import { chaptersData, subjectsData, type StudyNoteRecord } from '../data/curriculumData';
import { demoQuestionBank, type QuestionCategoryId } from '../data/questionBankData';
import { studyResourcesData } from '../data/studyResourcesData';
import { demoVacancyRecords } from '../data/vacancyData';
import type { LibraryDocRecord } from './LibraryView';

export type SearchCategory =
  | 'all'
  | 'subjects'
  | 'chapters'
  | 'topics'
  | 'subtopics'
  | 'questions'
  | 'books'
  | 'materials'
  | 'vacancies';

interface SearchResultItem {
  id: string;
  category: Exclude<SearchCategory, 'all'>;
  categoryLabel: string;
  title: string;
  subtitle: string;
  targetId: string;
  score: number;
}

interface SmartSearchViewProps {
  lang: AppLang;
  documents: LibraryDocRecord[];
  notes?: StudyNoteRecord[];
  searchHistory: string[];
  onRecordSearch: (query: string) => void;
  onClearHistory: () => void;
  onNavigateSubject: (subjectId: string) => void;
  onNavigateChapter: (subjectId: string) => void;
  onNavigateQuestionCategory: (category: QuestionCategoryId) => void;
  onNavigateLibraryDoc: (docId: string) => void;
  onNavigateVacancy: () => void;
}

const searchSuggestions = [
  'Nepal',
  'नेपाल',
  'Constitution',
  'संविधान',
  'Banking',
  'बैंकिङ',
  'Loksewa',
  'लोकसेवा',
  'Shikshak',
  'शिक्षक',
  'Police',
  'प्रहरी',
  'Percentage',
  'Series',
];

const categoryTabs: Array<{ id: SearchCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'subjects', label: 'Subjects' },
  { id: 'chapters', label: 'Chapters' },
  { id: 'topics', label: 'Topics' },
  { id: 'subtopics', label: 'Subtopics' },
  { id: 'questions', label: 'Questions' },
  { id: 'books', label: 'Books' },
  { id: 'materials', label: 'Materials' },
  { id: 'vacancies', label: 'Vacancies' },
];

const rankMatch = (query: string, ...fields: string[]): number => {
  let best = Number.POSITIVE_INFINITY;
  for (const raw of fields) {
    const val = raw.trim().toLowerCase();
    if (!val) continue;
    const score = val === query ? 0 : val.startsWith(query) ? 1 : val.includes(query) ? 2 : Number.POSITIVE_INFINITY;
    if (score < best) best = score;
  }
  return best;
};

export function SmartSearchView({
  lang,
  documents,
  notes = [],
  searchHistory,
  onRecordSearch,
  onClearHistory,
  onNavigateSubject,
  onNavigateChapter,
  onNavigateQuestionCategory,
  onNavigateLibraryDoc,
  onNavigateVacancy,
}: SmartSearchViewProps) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<SearchCategory>('all');

  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const items: SearchResultItem[] = [];

    if (activeCategory === 'all' || activeCategory === 'subjects') {
      subjectsData.forEach((s) => {
        const score = rankMatch(q, s.titleEn, s.titleNe, s.descEn, s.descNe);
        if (Number.isFinite(score)) {
          items.push({
            id: `sub_${s.id}`,
            category: 'subjects',
            categoryLabel: 'Subject',
            title: lang === 'ne' ? s.titleNe : s.titleEn,
            subtitle: `${s.category} · Demo curriculum`,
            targetId: s.id,
            score,
          });
        }
      });
    }

    if (activeCategory === 'all' || activeCategory === 'chapters') {
      chaptersData.forEach((ch) => {
        const score = rankMatch(q, ch.titleEn, ch.titleNe, ch.descEn, ch.descNe);
        if (Number.isFinite(score)) {
          items.push({
            id: `ch_${ch.id}`,
            category: 'chapters',
            categoryLabel: 'Chapter',
            title: lang === 'ne' ? ch.titleNe : ch.titleEn,
            subtitle: `Chapter ${ch.number} · ${ch.difficulty} · ${ch.estimatedMinutes} min`,
            targetId: ch.subjectId,
            score,
          });
        }
      });
    }

    if (activeCategory === 'all' || activeCategory === 'topics') {
      chaptersData.forEach((ch) => {
        ch.topics.forEach((t) => {
          const score = rankMatch(q, t.titleEn, t.titleNe, t.summaryEn, t.summaryNe);
          if (Number.isFinite(score)) {
            items.push({
              id: `tp_${t.id}`,
              category: 'topics',
              categoryLabel: 'Topic',
              title: lang === 'ne' ? t.titleNe : t.titleEn,
              subtitle: `${lang === 'ne' ? ch.titleNe : ch.titleEn} · Demo topic`,
              targetId: ch.subjectId,
              score,
            });
          }
        });
      });
    }

    if (activeCategory === 'all' || activeCategory === 'subtopics') {
      chaptersData.forEach((ch) => {
        ch.topics.forEach((t) => {
          const score = rankMatch(q, t.subtopicEn, t.subtopicNe);
          if (Number.isFinite(score)) {
            items.push({
              id: `stp_${t.id}`,
              category: 'subtopics',
              categoryLabel: 'Subtopic',
              title: lang === 'ne' ? t.subtopicNe : t.subtopicEn,
              subtitle: `${lang === 'ne' ? ch.titleNe : ch.titleEn} · ${lang === 'ne' ? t.titleNe : t.titleEn}`,
              targetId: ch.subjectId,
              score,
            });
          }
        });
      });
    }

    // STRICT INTEGRITY RULE: Never include correctIndex, winning option, or explanationEn/explanationNe!
    if (activeCategory === 'all' || activeCategory === 'questions') {
      demoQuestionBank.forEach((dq) => {
        const score = rankMatch(q, dq.questionEn, dq.questionNe, dq.category);
        if (Number.isFinite(score)) {
          items.push({
            id: `q_${dq.id}`,
            category: 'questions',
            categoryLabel: 'Question',
            title: lang === 'ne' ? dq.questionNe : dq.questionEn,
            subtitle: `Demo (${dq.category}) · ${dq.difficulty} · Answer hidden in search`,
            targetId: dq.category,
            score,
          });
        }
      });
    }

    if (activeCategory === 'all' || activeCategory === 'books') {
      documents.forEach((doc) => {
        const score = rankMatch(q, doc.title, doc.authorOrSource, doc.category, doc.fileName);
        if (Number.isFinite(score)) {
          items.push({
            id: `doc_${doc.id}`,
            category: 'books',
            categoryLabel: 'Book / PDF',
            title: doc.title,
            subtitle: `${doc.authorOrSource} · Page ${doc.lastPage} of ${doc.totalPages}`,
            targetId: doc.id,
            score,
          });
        }
      });
    }

    if (activeCategory === 'all' || activeCategory === 'materials') {
      studyResourcesData.forEach((res) => {
        const score = rankMatch(q, res.titleEn, res.titleNe, res.summaryEn, res.levelEn);
        if (Number.isFinite(score)) {
          items.push({
            id: `res_${res.id}`,
            category: 'materials',
            categoryLabel: res.labelTag,
            title: lang === 'ne' ? res.titleNe : res.titleEn,
            subtitle: `${res.levelEn} · ${res.readMinutes} min read`,
            targetId:
              res.moduleId === 'banking'
                ? 'banking'
                : res.moduleId === 'shikshak'
                  ? 'education'
                  : res.moduleId === 'nepal_police' ||
                      res.moduleId === 'apf' ||
                      res.moduleId === 'nepal_army'
                    ? 'security_forces'
                    : 'loksewa_prep',
            score,
          });
        }
      });
      notes.forEach((note) => {
        const score = rankMatch(q, note.title, note.body);
        if (Number.isFinite(score)) {
          const matchedChapter = chaptersData.find((c) => c.id === note.chapterId);
          items.push({
            id: `mat_${note.id}`,
            category: 'materials',
            categoryLabel: 'Personal Note',
            title: note.title,
            subtitle: `${matchedChapter ? matchedChapter.titleEn : 'Study Note'} · ${note.createdAt}`,
            targetId: matchedChapter ? matchedChapter.subjectId : 'gk',
            score,
          });
        }
      });
    }

    if (activeCategory === 'all' || activeCategory === 'vacancies') {
      demoVacancyRecords.forEach((v) => {
        const score = rankMatch(q, v.titleEn, v.titleNe, v.organization, v.category);
        if (Number.isFinite(score)) {
          items.push({
            id: `vac_${v.id}`,
            category: 'vacancies',
            categoryLabel: 'Vacancy',
            title: lang === 'ne' ? v.titleNe : v.titleEn,
            subtitle: 'Demo – Not a Real Vacancy',
            targetId: v.id,
            score,
          });
        }
      });
    }

    return items.sort((a, b) => a.score - b.score || a.title.localeCompare(b.title));
  }, [query, activeCategory, lang, documents, notes]);

  const runSearch = (text: string) => {
    setQuery(text);
    if (text.trim().length > 0) onRecordSearch(text.trim());
  };

  const handleOpenResult = (item: SearchResultItem) => {
    if (query.trim()) onRecordSearch(query.trim());
    if (item.category === 'subjects') onNavigateSubject(item.targetId);
    else if (
      item.category === 'chapters' ||
      item.category === 'topics' ||
      item.category === 'subtopics' ||
      item.category === 'materials'
    ) {
      onNavigateChapter(item.targetId);
    } else if (item.category === 'questions') {
      onNavigateQuestionCategory(item.targetId as QuestionCategoryId);
    } else if (item.category === 'books') {
      onNavigateLibraryDoc(item.targetId);
    } else if (item.category === 'vacancies') {
      onNavigateVacancy();
    }
  };

  return (
    <div className="space-y-7 max-w-4xl">
      <div className="space-y-1.5 border-b border-[#D1DAE8] dark:border-[#1E3A63] pb-5">
        <p className="text-xs font-medium text-[#1646A0] dark:text-[#D4AF37]">
          {lang === 'ne' ? 'एकीकृत स्मार्ट खोज · नेपाली र अंग्रेजी' : 'Unified Smart Search · English & Nepali'}
        </p>
        <h1 className={`text-3xl font-bold tracking-tight text-[#071A36] dark:text-white ${lang === 'ne' ? 'font-ne' : ''}`}>
          {lang === 'ne' ? 'स्मार्ट खोज' : 'Smart Search'}
        </h1>
        <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC]">
          Search across 2,322 bilingual GK/IQ/exam questions, syllabus outlines, study notes, model papers, saved PDFs, and vacancies.
        </p>
      </div>

      {/* Search Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (query.trim()) onRecordSearch(query.trim());
        }}
        className="flex items-center gap-2"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#4A5D7A] dark:text-[#9FB2CC] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'ne'
                ? 'विषय, अध्याय, प्रश्न, नोट वा PDF खोज्नुहोस्...'
                : 'Search subjects, chapters, topics, subtopics, questions, PDFs, materials...'
            }
            className={`w-full pl-10 pr-9 py-3 rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] text-sm text-[#071A36] dark:text-white ${lang === 'ne' ? 'font-ne' : ''}`}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A5D7A] hover:text-[#071A36] dark:text-[#9FB2CC] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="px-5 py-3 rounded-xl bg-[#071A36] dark:bg-[#D4AF37] text-white dark:text-[#071A36] text-xs font-semibold cursor-pointer whitespace-nowrap"
        >
          Search
        </button>
      </form>

      {/* Integrity note */}
      <p className="inline-flex items-center gap-1.5 text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
        <ShieldCheck className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4ADE80]" />
        <span>Exam integrity: Correct quiz answers and explanations are never revealed in search results.</span>
      </p>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F] w-fit">
        {categoryTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveCategory(tab.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
              activeCategory === tab.id
                ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Suggestions & Recent History when query empty */}
      {!query.trim() ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="space-y-3 rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-5">
            <h2 className="text-sm font-semibold text-[#071A36] dark:text-white">
              Search Suggestions (EN / NE)
            </h2>
            <div className="flex flex-wrap gap-2">
              {searchSuggestions.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => runSearch(term)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] hover:bg-[#EAF0F8] dark:hover:bg-[#152B4A] cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-3 rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#071A36] dark:text-white">
                Recent Search History
              </h2>
              {searchHistory.length > 0 && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="inline-flex items-center gap-1 text-xs text-[#B91C1C] dark:text-[#F87171] hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear History</span>
                </button>
              )}
            </div>
            {searchHistory.length === 0 ? (
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                No recent searches yet. Your search terms will appear here locally.
              </p>
            ) : (
              <ul className="divide-y divide-[#E2E8F0] dark:divide-[#152B4A]">
                {searchHistory.map((item) => (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => runSearch(item)}
                      className="w-full py-2 flex items-center gap-2 text-left text-xs text-[#071A36] dark:text-[#E2E8F0] hover:text-[#1646A0] dark:hover:text-[#D4AF37] cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5 text-[#4A5D7A] dark:text-[#9FB2CC]" />
                      <span>{item}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : (
        <section className="space-y-3">
          <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] tabular-nums">
            {results.length} matching {results.length === 1 ? 'result' : 'results'} for “{query.trim()}”
          </p>

          {results.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#B7C6DC] dark:border-[#294875] bg-white dark:bg-[#0A1B34] p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-[#071A36] dark:text-white">No matches found</p>
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                Try a broader English or Nepali term, or switch the category filter to All.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0] dark:divide-[#152B4A] rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34]">
              {results.slice(0, 50).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleOpenResult(item)}
                  className="w-full p-4 flex items-center justify-between gap-4 text-left hover:bg-[#F6F8FB] dark:hover:bg-[#112442] transition-colors cursor-pointer"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs font-medium text-[#1646A0] dark:text-[#D4AF37]">
                      {item.categoryLabel}
                    </p>
                    <p className={`text-sm font-semibold text-[#071A36] dark:text-white truncate ${lang === 'ne' ? 'font-ne' : ''}`}>
                      {item.title}
                    </p>
                    <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] truncate">{item.subtitle}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0 text-[#4A5D7A] dark:text-[#9FB2CC]" />
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
