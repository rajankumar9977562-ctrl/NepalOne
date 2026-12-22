import { useMemo, useState } from 'react';
import { ArrowLeft, Bookmark, Check, Plus, Search } from 'lucide-react';
import type { AppLang } from '../types/app';
import {
  chaptersData,
  learningSectionTabs,
  securityBranches,
  subjectsData,
  type ChapterItem,
  type RevisionRecord,
  type SecurityBranchId,
  type StudyNoteRecord,
} from '../data/curriculumData';

interface CurriculumViewProps {
  lang: AppLang;
  completedChapters: string[];
  completedTopics: string[];
  bookmarkedChapters: string[];
  visitedChapters: string[];
  notes: StudyNoteRecord[];
  revisions: RevisionRecord[];
  initialSubjectId?: string | null;
  onToggleChapterComplete: (chapterId: string) => void;
  onToggleTopicComplete: (topicId: string) => void;
  onToggleBookmark: (chapterId: string) => void;
  onVisitChapter: (chapterId: string) => void;
  onAddNote: (chapterId: string, title: string, body: string) => void;
  onLogRevision: (chapterId: string, summary: string, minutes: number) => void;
}

export function CurriculumView({
  lang,
  completedChapters,
  completedTopics,
  bookmarkedChapters,
  visitedChapters,
  notes,
  revisions,
  initialSubjectId,
  onToggleChapterComplete,
  onToggleTopicComplete,
  onToggleBookmark,
  onVisitChapter,
  onAddNote,
  onLogRevision,
}: CurriculumViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Loksewa' | 'Banking' | 'Education' | 'Security'>('All');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(initialSubjectId || null);
  const [selectedBranch, setSelectedBranch] = useState<SecurityBranchId>('nepal_police');
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [learningTab, setLearningTab] = useState<(typeof learningSectionTabs)[number]>('Introduction');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [revSummary, setRevSummary] = useState('');
  const [revMinutes, setRevMinutes] = useState('25');

  const activeSubject = subjectsData.find((s) => s.id === selectedSubjectId) || null;
  const activeChapter: ChapterItem | null = chaptersData.find((c) => c.id === activeChapterId) || null;

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subjectsData.filter((s) => {
      const catOk = categoryFilter === 'All' || s.category === categoryFilter;
      const queryOk =
        !q ||
        s.titleEn.toLowerCase().includes(q) ||
        s.titleNe.toLowerCase().includes(q) ||
        s.descEn.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [categoryFilter, searchQuery]);

  const subjectChapters = useMemo(() => {
    if (!activeSubject) return [];
    const q = searchQuery.trim().toLowerCase();
    return chaptersData.filter((c) => {
      if (c.subjectId !== activeSubject.id) return false;
      if (activeSubject.isSecurityHub && c.branch !== selectedBranch) return false;
      if (!q) return true;
      return (
        c.titleEn.toLowerCase().includes(q) ||
        c.titleNe.toLowerCase().includes(q) ||
        c.descEn.toLowerCase().includes(q)
      );
    });
  }, [activeSubject, searchQuery, selectedBranch]);

  const openChapter = (chapter: ChapterItem) => {
    onVisitChapter(chapter.id);
    setActiveChapterId(chapter.id);
    setLearningTab('Introduction');
  };

  if (activeChapter && activeSubject) {
    const isCompleted = completedChapters.includes(activeChapter.id);
    const isBookmarked = bookmarkedChapters.includes(activeChapter.id);
    const chapterNotes = notes.filter((n) => n.chapterId === activeChapter.id);
    const chapterRevisions = revisions.filter((r) => r.chapterId === activeChapter.id);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveChapterId(null)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1646A0] dark:text-[#D4AF37] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to {lang === 'ne' ? activeSubject.titleNe : activeSubject.titleEn}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleBookmark(activeChapter.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                isBookmarked
                  ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#071A36] dark:text-[#D4AF37]'
                  : 'border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] text-[#071A36] dark:text-white'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              {isBookmarked ? 'Bookmarked' : 'Bookmark'}
            </button>
            <button
              type="button"
              onClick={() => onToggleChapterComplete(activeChapter.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                isCompleted
                  ? 'bg-[#15803D] text-white'
                  : 'bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36]'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              {isCompleted ? 'Completed' : 'Mark Completed'}
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
            Chapter {activeChapter.number} · {activeChapter.difficulty} · {activeChapter.estimatedMinutes} min · Demo
          </p>
          <h1 className={`text-3xl font-bold text-[#071A36] dark:text-white ${lang === 'ne' ? 'font-ne' : ''}`}>
            {lang === 'ne' ? activeChapter.titleNe : activeChapter.titleEn}
          </h1>
        </div>

        {/* 10 Learning Sections */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-[#D1DAE8] dark:border-[#1E3A63]">
          {learningSectionTabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setLearningTab(tab)}
              className={`px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                learningTab === tab
                  ? 'border-[#1646A0] dark:border-[#D4AF37] text-[#071A36] dark:text-white'
                  : 'border-transparent text-[#4A5D7A] dark:text-[#9FB2CC] hover:text-[#071A36] dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-6 space-y-5">
          {learningTab === 'Introduction' && (
            <div className="space-y-3">
              <h2 className="text-base font-semibold">Introduction</h2>
              <p className={`text-sm text-[#4A5D7A] dark:text-[#9FB2CC] leading-relaxed ${lang === 'ne' ? 'font-ne' : ''}`}>
                {lang === 'ne' ? activeChapter.descNe : activeChapter.descEn}
              </p>
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                This starter structure is labeled Demo and is not claimed to be an official syllabus.
              </p>
            </div>
          )}

          {learningTab === 'Study Notes' && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold">Study Notes</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noteTitle.trim() || !noteBody.trim()) return;
                  onAddNote(activeChapter.id, noteTitle.trim(), noteBody.trim());
                  setNoteTitle('');
                  setNoteBody('');
                }}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3"
              >
                <input
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note title"
                  className="sm:col-span-4 px-3 py-2 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-[#F8FAFC] dark:bg-[#050E1D]"
                />
                <input
                  value={noteBody}
                  onChange={(e) => setNoteBody(e.target.value)}
                  placeholder="Write your study note..."
                  className="sm:col-span-6 px-3 py-2 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-[#F8FAFC] dark:bg-[#050E1D]"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-4 py-2 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Save
                </button>
              </form>
              {chapterNotes.length === 0 ? (
                <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC]">No personal notes saved for this chapter yet.</p>
              ) : (
                <div className="divide-y divide-[#E2E8F0] dark:divide-[#152B4A]">
                  {chapterNotes.map((note) => (
                    <div key={note.id} className="py-3 space-y-1">
                      <p className="text-sm font-semibold">{note.title}</p>
                      <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC]">{note.body}</p>
                      <p className="text-[11px] text-[#64748B] tabular-nums">{note.createdAt}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {learningTab === 'Topic-wise Learning' && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold">Topic-wise Learning</h2>
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#152B4A]">
                {activeChapter.topics.map((topic) => {
                  const done = completedTopics.includes(topic.id);
                  return (
                    <div key={topic.id} className="py-3.5 flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className={`text-sm font-semibold ${lang === 'ne' ? 'font-ne' : ''}`}>
                          {lang === 'ne' ? topic.titleNe : topic.titleEn}
                        </p>
                        <p className={`text-xs text-[#4A5D7A] dark:text-[#9FB2CC] ${lang === 'ne' ? 'font-ne' : ''}`}>
                          {lang === 'ne' ? topic.summaryNe : topic.summaryEn} · {lang === 'ne' ? topic.subtopicNe : topic.subtopicEn}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleTopicComplete(topic.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md border shrink-0 cursor-pointer ${
                          done
                            ? 'bg-[#15803D] border-[#15803D] text-white'
                            : 'border-[#D1DAE8] dark:border-[#1E3A63] text-[#071A36] dark:text-white'
                        }`}
                      >
                        {done ? 'Done' : 'Mark Done'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {learningTab === 'Revision' && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold">Revision History</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const mins = Math.max(1, parseInt(revMinutes, 10) || 15);
                  onLogRevision(activeChapter.id, revSummary.trim() || 'Completed quick review', mins);
                  setRevSummary('');
                }}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3"
              >
                <input
                  value={revSummary}
                  onChange={(e) => setRevSummary(e.target.value)}
                  placeholder="What did you revise?"
                  className="sm:col-span-7 px-3 py-2 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-[#F8FAFC] dark:bg-[#050E1D]"
                />
                <input
                  type="number"
                  min="1"
                  max="360"
                  value={revMinutes}
                  onChange={(e) => setRevMinutes(e.target.value)}
                  className="sm:col-span-2 px-3 py-2 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-[#F8FAFC] dark:bg-[#050E1D] tabular-nums"
                />
                <button
                  type="submit"
                  className="sm:col-span-3 px-4 py-2 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
                >
                  Log Revision (min)
                </button>
              </form>
              {chapterRevisions.length === 0 ? (
                <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC]">No revision entries logged for this chapter yet.</p>
              ) : (
                <div className="divide-y divide-[#E2E8F0] dark:divide-[#152B4A]">
                  {chapterRevisions.map((rev) => (
                    <div key={rev.id} className="py-2.5 flex items-center justify-between text-sm">
                      <span>{rev.summary}</span>
                      <span className="text-xs font-mono tabular-nums text-[#4A5D7A] dark:text-[#9FB2CC]">
                        {rev.minutes} min · {rev.date}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {learningTab === 'Bookmarks' && (
            <div className="space-y-3">
              <h2 className="text-base font-semibold">Bookmarks</h2>
              <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC]">
                {isBookmarked
                  ? 'This chapter is saved to your bookmarks.'
                  : 'Bookmark this chapter to keep it accessible for revision.'}
              </p>
              <button
                type="button"
                onClick={() => onToggleBookmark(activeChapter.id)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
              >
                {isBookmarked ? 'Remove Bookmark' : 'Bookmark Chapter'}
              </button>
            </div>
          )}

          {learningTab === 'Learning Progress' && (
            <div className="space-y-3">
              <h2 className="text-base font-semibold">Learning Progress</h2>
              <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC] tabular-nums">
                Chapter status: {isCompleted ? 'Completed (100%)' : 'Pending'} · Topics done:{' '}
                {activeChapter.topics.filter((t) => completedTopics.includes(t.id)).length}/{activeChapter.topics.length} · Revision time:{' '}
                {chapterRevisions.reduce((s, r) => s + r.minutes, 0)} min
              </p>
            </div>
          )}

          {['Important Facts', 'Practice MCQs', 'Chapter Test', 'Detailed Explanations'].includes(learningTab) && (
            <div className="space-y-2">
              <h2 className="text-base font-semibold">{learningTab} · Demo</h2>
              <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC] leading-relaxed">
                This module slot is wired in the NepalOne architecture. No fabricated official exam questions or unverified facts are included — connect your approved specification bank to populate this section.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (activeSubject) {
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => {
            setSelectedSubjectId(null);
            setSearchQuery('');
          }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1646A0] dark:text-[#D4AF37] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Subjects</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
              {activeSubject.category} · Demo chapter structure (not claimed as official syllabus)
            </p>
            <h1 className={`text-3xl font-bold text-[#071A36] dark:text-white ${lang === 'ne' ? 'font-ne' : ''}`}>
              {lang === 'ne' ? activeSubject.titleNe : activeSubject.titleEn}
            </h1>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chapters (EN / नेपाली)"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34]"
            />
          </div>
        </div>

        {activeSubject.isSecurityHub && (
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F] w-fit">
            {securityBranches.map((branch) => (
              <button
                key={branch.id}
                type="button"
                onClick={() => setSelectedBranch(branch.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  selectedBranch === branch.id
                    ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                    : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
                }`}
              >
                {lang === 'ne' ? branch.labelNe : branch.labelEn}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subjectChapters.map((chapter) => {
            const done = completedChapters.includes(chapter.id);
            const visited = visitedChapters.includes(chapter.id);
            const bookmarked = bookmarkedChapters.includes(chapter.id);
            return (
              <div
                key={chapter.id}
                className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className={`text-base font-semibold text-[#071A36] dark:text-white ${lang === 'ne' ? 'font-ne' : ''}`}>
                      {chapter.number}. {lang === 'ne' ? chapter.titleNe : chapter.titleEn}
                    </h2>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(chapter.id)}
                      aria-label="Toggle bookmark"
                      className={`p-1.5 rounded-md cursor-pointer ${
                        bookmarked ? 'text-[#D4AF37]' : 'text-[#64748B]'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                  </div>
                  <p className={`text-sm text-[#4A5D7A] dark:text-[#9FB2CC] ${lang === 'ne' ? 'font-ne' : ''}`}>
                    {lang === 'ne' ? chapter.descNe : chapter.descEn}
                  </p>
                  <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] tabular-nums">
                    {chapter.difficulty} · {chapter.estimatedMinutes} min · {chapter.topics.length} topics · Demo
                  </p>
                  <div className="h-1.5 rounded-full bg-[#EAF0F8] dark:bg-[#132948] overflow-hidden">
                    <div
                      className="h-full bg-[#1646A0] dark:bg-[#D4AF37] transition-all"
                      style={{ width: done ? '100%' : visited ? '20%' : '0%' }}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                    {done ? 'Completed' : visited ? 'In progress' : 'Not started'}
                  </span>
                  <button
                    type="button"
                    onClick={() => openChapter(chapter)}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
                  >
                    {visited ? 'Continue Learning' : 'Start Learning'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-[#071A36] dark:text-white tracking-tight">
            Subject & Chapter Management
          </h1>
          <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC]">
            13 structured subjects covering Loksewa Sewa, Banking Sewa, Shikshak Sewa (TSC), and Security Services (Nepal Police, APF & Nepal Army).
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search subjects (EN / नेपाली)"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F] w-fit">
        {(['All', 'Loksewa', 'Banking', 'Education', 'Security'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
              categoryFilter === cat
                ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
            }`}
          >
            {cat === 'Education' ? 'Shikshak Sewa' : cat === 'Security' ? 'Security Services' : cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSubjects.map((subject) => {
          const subjectCh = chaptersData.filter((c) => c.subjectId === subject.id);
          const doneCount = subjectCh.filter((c) => completedChapters.includes(c.id)).length;
          const pct = subjectCh.length === 0 ? 0 : Math.round((doneCount / subjectCh.length) * 100);
          return (
            <button
              key={subject.id}
              type="button"
              onClick={() => {
                setSelectedSubjectId(subject.id);
                setSearchQuery('');
              }}
              className="text-left bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] hover:border-[#1646A0] dark:hover:border-[#D4AF37] rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer"
            >
              <div className="space-y-1.5">
                <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                  {subject.category} · Demo
                </p>
                <h2 className={`text-base font-semibold text-[#071A36] dark:text-white ${lang === 'ne' ? 'font-ne' : ''}`}>
                  {lang === 'ne' ? subject.titleNe : subject.titleEn}
                </h2>
                <p className={`text-xs text-[#4A5D7A] dark:text-[#9FB2CC] leading-relaxed ${lang === 'ne' ? 'font-ne' : ''}`}>
                  {lang === 'ne' ? subject.descNe : subject.descEn}
                </p>
              </div>
              <div className="space-y-2 w-full">
                <div className="h-1.5 rounded-full bg-[#EAF0F8] dark:bg-[#132948] overflow-hidden">
                  <div
                    className="h-full bg-[#1646A0] dark:bg-[#D4AF37] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-[#4A5D7A] dark:text-[#9FB2CC] tabular-nums">
                  <span>{subjectCh.length} chapters</span>
                  <span>
                    {doneCount} done · {subjectCh.length - doneCount} pending
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
