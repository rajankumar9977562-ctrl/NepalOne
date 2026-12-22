import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  RotateCcw,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { AppLang } from '../types/app';
import {
  demoQuestionBank,
  getDailyQuizQuestions,
  questionBankStats,
  questionCategories,
  type DemoQuestion,
  type QuestionCategoryId,
  type QuestionDifficulty,
} from '../data/questionBankData';

export interface ActiveMockAttempt {
  id: string;
  category: QuestionCategoryId | 'retry' | 'daily';
  questionIds: string[];
  currentIndex: number;
  answers: Record<string, number | undefined>;
  skippedIds: string[];
  markedIds: string[];
  remainingSeconds: number;
  durationSeconds: number;
  marksPerQuestion: number;
  negativeRatio: number;
  startedAt: string;
}

export interface TestHistoryRecord {
  id: string;
  categoryLabel: string;
  dateKey: string;
  timestamp: string;
  totalQuestions: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  score: number;
  totalMarks: number;
  deduction: number;
  wrongQuestionIds: string[];
}

interface MockTestViewProps {
  lang: AppLang;
  isDemoPro: boolean;
  onToggleDemoPro: () => void;
  activeAttempt: ActiveMockAttempt | null;
  onChangeAttempt: (attempt: ActiveMockAttempt | null) => void;
  history: TestHistoryRecord[];
  onRecordHistory: (record: TestHistoryRecord) => void;
  bookmarkedQuestionIds: string[];
  onToggleBookmarkQuestion: (id: string) => void;
  initialCategory?: QuestionCategoryId | null;
  autoLaunchDaily?: boolean;
  onClearDailyFlag?: () => void;
}

const formatClock = (seconds: number) => {
  const s = Math.max(0, seconds);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
};

const shuffle = <T,>(arr: T[]): T[] => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const PRACTICE_PAGE_SIZE = 10;

export function MockTestView({
  lang,
  isDemoPro,
  onToggleDemoPro,
  activeAttempt,
  onChangeAttempt,
  history,
  onRecordHistory,
  bookmarkedQuestionIds,
  onToggleBookmarkQuestion,
  initialCategory,
  autoLaunchDaily = false,
  onClearDailyFlag,
}: MockTestViewProps) {
  const isNe = lang === 'ne';
  const [modeTab, setModeTab] = useState<'mock' | 'practice' | 'bookmarks'>('mock');
  const [selectedCat, setSelectedCat] = useState<QuestionCategoryId>(initialCategory || 'gk');
  const [count, setCount] = useState(20);
  const [durationMin, setDurationMin] = useState(15);
  const [marksPerQ, setMarksPerQ] = useState(2);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isTakingTest, setIsTakingTest] = useState(false);
  const [reviewRecord, setReviewRecord] = useState<{
    record: TestHistoryRecord;
    answers: Record<string, number | undefined>;
    questionIds: string[];
  } | null>(null);

  // Practice Browser State
  const [practiceCat, setPracticeCat] = useState<QuestionCategoryId>(initialCategory || 'gk');
  const [practiceDiff, setPracticeDiff] = useState<'All' | QuestionDifficulty>('All');
  const [practiceSearch, setPracticeSearch] = useState('');
  const [practicePage, setPracticePage] = useState(0);
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, number>>({});

  const todayKey = new Date().toISOString().slice(0, 10);
  const dailyQuizQuestions = useMemo(() => getDailyQuizQuestions(todayKey), [todayKey]);
  const testsToday = history.filter((h) => h.dateKey === todayKey).length;
  const maxAllowedQuestions = isDemoPro ? 100 : 20;
  const maxAllowedBookmarks = isDemoPro ? Infinity : 20;

  const questionById = useMemo(
    () => new Map(demoQuestionBank.map((q) => [q.id, q])),
    []
  );

  const submitAttempt = (attempt: ActiveMockAttempt) => {
    const questions = attempt.questionIds
      .map((id) => questionById.get(id))
      .filter((q): q is DemoQuestion => Boolean(q));

    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;
    let earned = 0;
    let deduction = 0;
    const wrongIds: string[] = [];

    questions.forEach((q) => {
      const chosen = attempt.answers[q.id];
      if (chosen === undefined) {
        unanswered++;
      } else if (chosen === q.correctIndex) {
        correct++;
        earned += attempt.marksPerQuestion;
      } else {
        incorrect++;
        deduction += attempt.marksPerQuestion * attempt.negativeRatio;
        wrongIds.push(q.id);
      }
    });

    const totalMarks = questions.length * attempt.marksPerQuestion;
    const score = Math.round((earned - deduction) * 100) / 100;
    const catObj = questionCategories.find((c) => c.id === attempt.category);
    const label =
      attempt.category === 'retry'
        ? 'Retry Incorrect'
        : attempt.category === 'daily'
          ? `Daily Quiz (${todayKey})`
          : catObj?.labelEn || attempt.category;

    const record: TestHistoryRecord = {
      id: attempt.id,
      categoryLabel: label,
      dateKey: todayKey,
      timestamp: new Date().toLocaleString(),
      totalQuestions: questions.length,
      correct,
      incorrect,
      unanswered,
      score,
      totalMarks,
      deduction: Math.round(deduction * 100) / 100,
      wrongQuestionIds: wrongIds,
    };

    onRecordHistory(record);
    setReviewRecord({
      record,
      answers: attempt.answers,
      questionIds: attempt.questionIds,
    });
    onChangeAttempt(null);
    setIsTakingTest(false);
  };

  useEffect(() => {
    if (!isTakingTest || !activeAttempt) return;
    if (activeAttempt.remainingSeconds <= 0) {
      submitAttempt(activeAttempt);
      return;
    }
    const id = window.setInterval(() => {
      if (activeAttempt.remainingSeconds <= 1) {
        submitAttempt({ ...activeAttempt, remainingSeconds: 0 });
      } else {
        onChangeAttempt({
          ...activeAttempt,
          remainingSeconds: activeAttempt.remainingSeconds - 1,
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTakingTest, activeAttempt?.remainingSeconds, activeAttempt?.id]);

  const startNewTest = (category: QuestionCategoryId | 'retry' | 'daily', customIds?: string[]) => {
    setStatusMessage(null);
    if (!isDemoPro && testsToday >= 1 && category !== 'retry' && category !== 'daily') {
      setStatusMessage(
        isNe
          ? 'निःशुल्क सीमा पूरा भयो (दैनिक १ मोक टेस्ट)। असीमित अभ्यासका लागि Demo Pro खोल्नुहोस्।'
          : 'Free tier limit reached (1 mock test/day). Daily Quiz & Practice Mode remain open — or enable Demo Pro for unlimited mock tests.'
      );
      return;
    }

    const pool =
      category === 'daily'
        ? dailyQuizQuestions
        : customIds
          ? customIds.map((id) => questionById.get(id)).filter((q): q is DemoQuestion => Boolean(q))
          : demoQuestionBank.filter((q) => q.category === category);

    const requested =
      category === 'daily'
        ? pool.length
        : Math.min(pool.length, Math.min(count, maxAllowedQuestions));
    const chosen = category === 'daily' ? pool : shuffle(pool).slice(0, requested);

    const mins = category === 'daily' ? 15 : durationMin;
    const newAttempt: ActiveMockAttempt = {
      id: `att_${Date.now()}`,
      category,
      questionIds: chosen.map((q) => q.id),
      currentIndex: 0,
      answers: {},
      skippedIds: [],
      markedIds: [],
      durationSeconds: mins * 60,
      remainingSeconds: mins * 60,
      marksPerQuestion: marksPerQ,
      negativeRatio: 0.2,
      startedAt: new Date().toLocaleTimeString(),
    };
    setReviewRecord(null);
    onChangeAttempt(newAttempt);
    setIsTakingTest(true);
  };

  useEffect(() => {
    if (autoLaunchDaily) {
      startNewTest('daily');
      onClearDailyFlag?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoLaunchDaily]);

  const activeQuestion: DemoQuestion | undefined = useMemo(() => {
    if (!activeAttempt) return undefined;
    return questionById.get(activeAttempt.questionIds[activeAttempt.currentIndex]);
  }, [activeAttempt, questionById]);

  const handleBookmark = (id: string) => {
    const exists = bookmarkedQuestionIds.includes(id);
    if (!exists && bookmarkedQuestionIds.length >= maxAllowedBookmarks) {
      setStatusMessage('Free tier allows up to 20 bookmarks. Enable Demo Pro for unlimited bookmarks.');
      return;
    }
    setStatusMessage(null);
    onToggleBookmarkQuestion(id);
  };

  const practicePool = useMemo(() => {
    const q = practiceSearch.trim().toLowerCase();
    return demoQuestionBank.filter((item) => {
      if (modeTab === 'bookmarks' && !bookmarkedQuestionIds.includes(item.id)) return false;
      if (modeTab === 'practice' && item.category !== practiceCat) return false;
      if (practiceDiff !== 'All' && item.difficulty !== practiceDiff) return false;
      if (!q) return true;
      return (
        item.questionEn.toLowerCase().includes(q) ||
        item.questionNe.toLowerCase().includes(q) ||
        (item.subtopic || '').toLowerCase().includes(q)
      );
    });
  }, [bookmarkedQuestionIds, modeTab, practiceCat, practiceDiff, practiceSearch]);

  const totalPages = Math.max(1, Math.ceil(practicePool.length / PRACTICE_PAGE_SIZE));
  const safePage = Math.min(practicePage, totalPages - 1);
  const pageItems = practicePool.slice(
    safePage * PRACTICE_PAGE_SIZE,
    (safePage + 1) * PRACTICE_PAGE_SIZE
  );

  // Active Test UI
  if (isTakingTest && activeAttempt && activeQuestion) {
    const idx = activeAttempt.currentIndex;
    const total = activeAttempt.questionIds.length;
    const selectedOpt = activeAttempt.answers[activeQuestion.id];
    const isMarked = activeAttempt.markedIds.includes(activeQuestion.id);
    const isBookmarked = bookmarkedQuestionIds.includes(activeQuestion.id);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl px-5 py-3.5">
          <div className="space-y-0.5">
            <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
              {activeAttempt.category === 'daily' ? `Daily Quiz (${todayKey}) · ` : ''}
              Question {idx + 1} of {total} · +{activeAttempt.marksPerQuestion} / -{(activeAttempt.marksPerQuestion * 0.2).toFixed(2)}
            </p>
            <p className="text-sm font-semibold text-[#071A36] dark:text-white">
              {activeQuestion.subtopic || activeQuestion.category.toUpperCase()} · {activeQuestion.difficulty}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1.5 font-mono text-sm font-bold tabular-nums text-[#1646A0] dark:text-[#D4AF37]">
              <Clock className="w-4 h-4" />
              {formatClock(activeAttempt.remainingSeconds)}
            </div>
            <button
              type="button"
              onClick={() => setIsTakingTest(false)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
            >
              Pause
            </button>
            <button
              type="button"
              onClick={() => submitAttempt(activeAttempt)}
              className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-[#071A36] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
            >
              Submit Test
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <h2 className={`text-lg font-semibold leading-relaxed ${isNe ? 'font-ne' : ''}`}>
                {isNe ? activeQuestion.questionNe : activeQuestion.questionEn}
              </h2>
              <button
                type="button"
                onClick={() => handleBookmark(activeQuestion.id)}
                aria-label="Bookmark question"
                className={`p-2 rounded-lg border cursor-pointer shrink-0 ${
                  isBookmarked ? 'border-[#D4AF37] text-[#D4AF37]' : 'border-[#D1DAE8] dark:border-[#1E3A63] text-[#64748B]'
                }`}
              >
                <Bookmark className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {(isNe ? activeQuestion.optionsNe : activeQuestion.optionsEn).map((opt, optIdx) => {
                const chosen = selectedOpt === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() =>
                      onChangeAttempt({
                        ...activeAttempt,
                        answers: { ...activeAttempt.answers, [activeQuestion.id]: optIdx },
                        skippedIds: activeAttempt.skippedIds.filter((s) => s !== activeQuestion.id),
                      })
                    }
                    className={`w-full text-left p-3.5 rounded-lg border text-sm transition-colors cursor-pointer ${
                      chosen
                        ? 'border-[#1646A0] dark:border-[#D4AF37] bg-[#EAF0F8] dark:bg-[#10284B] font-medium'
                        : 'border-[#E2E8F0] dark:border-[#1A3154] hover:bg-[#F8FAFC] dark:hover:bg-[#0D213F]'
                    } ${isNe ? 'font-ne' : ''}`}
                  >
                    {String.fromCharCode(65 + optIdx)}. {opt}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E2E8F0] dark:border-[#152B4A]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => onChangeAttempt({ ...activeAttempt, currentIndex: idx - 1 })}
                  className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeAttempt({
                      ...activeAttempt,
                      skippedIds: activeAttempt.skippedIds.includes(activeQuestion.id)
                        ? activeAttempt.skippedIds
                        : [...activeAttempt.skippedIds, activeQuestion.id],
                      currentIndex: Math.min(total - 1, idx + 1),
                    })
                  }
                  className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
                >
                  Skip
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeAttempt({
                      ...activeAttempt,
                      markedIds: isMarked
                        ? activeAttempt.markedIds.filter((m) => m !== activeQuestion.id)
                        : [...activeAttempt.markedIds, activeQuestion.id],
                    })
                  }
                  className={`inline-flex items-center gap-1 px-3.5 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                    isMarked
                      ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#071A36] dark:text-[#D4AF37]'
                      : 'border-[#D1DAE8] dark:border-[#1E3A63]'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  {isMarked ? 'Marked' : 'Review'}
                </button>
              </div>
              <button
                type="button"
                disabled={idx === total - 1}
                onClick={() => onChangeAttempt({ ...activeAttempt, currentIndex: idx + 1 })}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>

          <aside className="lg:col-span-4 bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-5 space-y-4 h-fit">
            <h3 className="text-sm font-semibold">Question Palette</h3>
            <div className="grid grid-cols-5 gap-2 max-h-72 overflow-y-auto">
              {activeAttempt.questionIds.map((qId, i) => {
                const answered = activeAttempt.answers[qId] !== undefined;
                const marked = activeAttempt.markedIds.includes(qId);
                const skipped = activeAttempt.skippedIds.includes(qId);
                return (
                  <button
                    key={qId}
                    type="button"
                    onClick={() => onChangeAttempt({ ...activeAttempt, currentIndex: i })}
                    className={`h-9 rounded-md text-xs font-mono font-semibold tabular-nums border cursor-pointer ${
                      i === idx ? 'ring-2 ring-[#1646A0] dark:ring-[#D4AF37]' : ''
                    } ${
                      marked
                        ? 'bg-[#D4AF37]/25 border-[#D4AF37] text-[#071A36] dark:text-[#D4AF37]'
                        : answered
                          ? 'bg-[#15803D] border-[#15803D] text-white'
                          : skipped
                            ? 'bg-[#B45309]/20 border-[#B45309] text-[#B45309] dark:text-[#FBBF24]'
                            : 'bg-[#F8FAFC] dark:bg-[#050E1D] border-[#D1DAE8] dark:border-[#1E3A63]'
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[#4A5D7A] dark:text-[#9FB2CC]">
              Green: Answered · Gold: Review · Amber: Skipped
            </p>
            {statusMessage && (
              <p className="text-xs text-[#DC2626] dark:text-[#F87171]">{statusMessage}</p>
            )}
          </aside>
        </div>
      </div>
    );
  }

  // Results & Explanations Review
  if (reviewRecord) {
    const { record, answers, questionIds } = reviewRecord;
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                {record.categoryLabel} · {record.timestamp}
              </p>
              <h1 className="text-3xl font-bold tabular-nums">
                Score: {record.score} / {record.totalMarks}
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              {record.wrongQuestionIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => startNewTest('retry', record.wrongQuestionIds)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Retry Incorrect ({record.wrongQuestionIds.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => setReviewRecord(null)}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
              >
                Back to Tests
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-[#E2E8F0] dark:border-[#152B4A] pt-4 text-sm">
            <div><p className="text-xs text-[#4A5D7A]">Correct</p><p className="font-mono font-bold text-[#15803D]">{record.correct}</p></div>
            <div><p className="text-xs text-[#4A5D7A]">Incorrect</p><p className="font-mono font-bold text-[#DC2626]">{record.incorrect}</p></div>
            <div><p className="text-xs text-[#4A5D7A]">Unanswered</p><p className="font-mono font-bold">{record.unanswered}</p></div>
            <div><p className="text-xs text-[#4A5D7A]">Negative (-20%)</p><p className="font-mono font-bold text-[#DC2626]">-{record.deduction}</p></div>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Answer Review & Explanations</h2>
          {questionIds.map((id, idx) => {
            const q = questionById.get(id);
            if (!q) return null;
            const userChoice = answers[id];
            const ok = userChoice === q.correctIndex;
            const opts = isNe ? q.optionsNe : q.optionsEn;
            return (
              <div key={id} className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-5 space-y-2">
                <p className={`text-sm font-semibold ${isNe ? 'font-ne' : ''}`}>
                  {idx + 1}. {isNe ? q.questionNe : q.questionEn}
                </p>
                <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                  Your answer: {userChoice === undefined ? 'Unanswered' : opts[userChoice]} · Correct:{' '}
                  <span className="font-semibold text-[#15803D] dark:text-[#4ADE80]">{opts[q.correctIndex]}</span>{' '}
                  ({userChoice === undefined ? '0' : ok ? `+${record.totalMarks / record.totalQuestions}` : '-20%'})
                </p>
                <p className={`text-xs text-[#4A5D7A] dark:text-[#9FB2CC] leading-relaxed ${isNe ? 'font-ne' : ''}`}>
                  {isNe ? q.explanationNe : q.explanationEn}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#1646A0] dark:text-[#D4AF37]">
            {isNe
              ? `${questionBankStats.total} द्विभाषी प्रश्न · ${questionBankStats.gk} GK · ${questionBankStats.iq} IQ`
              : `${questionBankStats.total.toLocaleString()} Bilingual Questions · ${questionBankStats.gk.toLocaleString()} GK · ${questionBankStats.iq.toLocaleString()} IQ`}
          </p>
          <h1 className={`text-2xl sm:text-3xl font-bold text-[#071A36] dark:text-white tracking-tight ${isNe ? 'font-ne' : ''}`}>
            {isNe ? 'दैनिक क्विज, अभ्यास बैंक र मोक टेस्ट' : 'Daily Quiz, Question Bank & Mock Tests'}
          </h1>
          <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC]">
            Practice 1,000+ GK and 1,000+ IQ questions plus Loksewa, Banking, Shikshak Sewa (TSC), Nepal Police, APF & Nepal Army.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleDemoPro}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border cursor-pointer whitespace-nowrap shrink-0 ${
            isDemoPro
              ? 'bg-[#D4AF37] border-[#D4AF37] text-[#071A36]'
              : 'bg-white dark:bg-[#0A1B34] border-[#D1DAE8] dark:border-[#1E3A63] text-[#071A36] dark:text-white'
          }`}
        >
          <Check className="w-3.5 h-3.5" />
          {isDemoPro ? 'Demo Pro Active (100 Q / Unlimited)' : 'Free Tier · Switch to Demo Pro'}
        </button>
      </div>

      {/* Daily Quiz Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-[#071A36] to-[#1646A0] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E2C35D]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{todayKey} · Free Daily Challenge</span>
          </p>
          <h2 className="text-lg font-bold">
            {isNe ? 'आजको दैनिक क्विज (१० GK + १० IQ)' : "Today's Daily Quiz (10 GK + 10 IQ)"}
          </h2>
          <p className="text-xs text-white/80">
            20 fresh bilingual questions rotated daily · 15 min timer · Instant explanations after submit.
          </p>
        </div>
        <button
          type="button"
          onClick={() => startNewTest('daily')}
          className="px-5 py-2.5 text-xs font-bold rounded-lg bg-[#D4AF37] hover:bg-[#E2C35D] text-[#071A36] cursor-pointer whitespace-nowrap shrink-0"
        >
          {isNe ? 'दैनिक क्विज सुरु गर्नुहोस्' : 'Start Daily Quiz'}
        </button>
      </section>

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F] w-fit">
        {([
          ['mock', isNe ? 'मोक टेस्ट' : 'Timed Mock Test'],
          ['practice', isNe ? 'अभ्यास बैंक (२३२२)' : `Practice Bank (${questionBankStats.total.toLocaleString()})`],
          ['bookmarks', isNe ? `बुकमार्क (${bookmarkedQuestionIds.length})` : `Bookmarked (${bookmarkedQuestionIds.length})`],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setModeTab(id);
              setPracticePage(0);
            }}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
              modeTab === id
                ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-lg border border-[#D4AF37] bg-[#D4AF37]/10 text-sm text-[#071A36] dark:text-[#F1F5F9]">
          {statusMessage}
        </div>
      )}

      {activeAttempt && (
        <div className="p-5 rounded-xl border border-[#1646A0] dark:border-[#D4AF37] bg-white dark:bg-[#0A1B34] flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold">Unfinished Test Saved</p>
            <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] tabular-nums">
              {Object.keys(activeAttempt.answers).length}/{activeAttempt.questionIds.length} answered · {formatClock(activeAttempt.remainingSeconds)} remaining
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setIsTakingTest(true)}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
            >
              Resume Test
            </button>
            <button
              type="button"
              onClick={() => onChangeAttempt(null)}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {modeTab === 'mock' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-6 space-y-5">
            <h2 className="text-base font-semibold">Configure Timed Mock Test</h2>

            <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F]">
              {questionCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCat(cat.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                    selectedCat === cat.id
                      ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                      : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
                  }`}
                >
                  {isNe ? cat.labelNe : cat.labelEn}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <label className="space-y-1">
                <span className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Questions (max {maxAllowedQuestions})</span>
                <input
                  type="number"
                  min={5}
                  max={maxAllowedQuestions}
                  value={Math.min(count, maxAllowedQuestions)}
                  onChange={(e) => setCount(Math.min(maxAllowedQuestions, Math.max(1, Number(e.target.value) || 20)))}
                  className="w-full px-3 py-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-[#F8FAFC] dark:bg-[#050E1D] tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Duration (minutes)</span>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={durationMin}
                  onChange={(e) => setDurationMin(Math.min(180, Math.max(1, Number(e.target.value) || 15)))}
                  className="w-full px-3 py-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-[#F8FAFC] dark:bg-[#050E1D] tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Marks / Question</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  step={0.5}
                  value={marksPerQ}
                  onChange={(e) => setMarksPerQ(Math.max(1, Number(e.target.value) || 2))}
                  className="w-full px-3 py-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-[#F8FAFC] dark:bg-[#050E1D] tabular-nums"
                />
              </label>
            </div>

            <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
              Marking: +{marksPerQ} Correct · -{(marksPerQ * 0.2).toFixed(2)} Incorrect (20% negative) · Pool size:{' '}
              {demoQuestionBank.filter((q) => q.category === selectedCat).length} questions
            </p>

            <button
              type="button"
              onClick={() => startNewTest(selectedCat)}
              className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
            >
              Start Random Mock Test
            </button>
          </section>

          <section className="lg:col-span-5 bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-6 space-y-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-semibold">Test History</h2>
              <span className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] tabular-nums">
                {testsToday} today · {history.length} total
              </span>
            </div>
            {history.length === 0 ? (
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                No tests submitted yet. Start Today&apos;s Daily Quiz or configure a timed mock test.
              </p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#152B4A] max-h-72 overflow-y-auto">
                {history.map((h) => (
                  <div key={h.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-[#071A36] dark:text-white">{h.categoryLabel}</p>
                      <p className="text-[#4A5D7A] dark:text-[#9FB2CC] tabular-nums">
                        {h.score}/{h.totalMarks} · {h.correct}C / {h.incorrect}W / {h.unanswered}U
                      </p>
                    </div>
                    {h.wrongQuestionIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => startNewTest('retry', h.wrongQuestionIds)}
                        className="text-[#1646A0] dark:text-[#D4AF37] font-semibold hover:underline cursor-pointer shrink-0"
                      >
                        Retry ({h.wrongQuestionIds.length})
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        <section className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 flex-wrap">
            {modeTab === 'practice' && (
              <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F]">
                {questionCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setPracticeCat(cat.id);
                      setPracticePage(0);
                    }}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                      practiceCat === cat.id
                        ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                        : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
                    }`}
                  >
                    {isNe ? cat.labelNe : cat.labelEn}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={practiceDiff}
                onChange={(e) => {
                  setPracticeDiff(e.target.value as 'All' | QuestionDifficulty);
                  setPracticePage(0);
                }}
                className="px-3 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34]"
              >
                <option value="All">All Levels</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
              <div className="relative w-56">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input
                  value={practiceSearch}
                  onChange={(e) => {
                    setPracticeSearch(e.target.value);
                    setPracticePage(0);
                  }}
                  placeholder="Filter topic or keyword..."
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34]"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-[#4A5D7A] dark:text-[#9FB2CC] tabular-nums">
            <span>
              Showing {practicePool.length === 0 ? 0 : safePage * PRACTICE_PAGE_SIZE + 1}–
              {Math.min((safePage + 1) * PRACTICE_PAGE_SIZE, practicePool.length)} of {practicePool.length} questions
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage === 0}
                onClick={() => setPracticePage((p) => Math.max(0, p - 1))}
                className="p-1.5 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] disabled:opacity-40 cursor-pointer"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono">
                {safePage + 1} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages - 1}
                onClick={() => setPracticePage((p) => Math.min(totalPages - 1, p + 1))}
                className="p-1.5 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] disabled:opacity-40 cursor-pointer"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {pageItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#B7C6DC] dark:border-[#294875] bg-white dark:bg-[#0A1B34] p-8 text-center text-sm text-[#4A5D7A] dark:text-[#9FB2CC]">
              {modeTab === 'bookmarks'
                ? 'No bookmarked questions yet. Tap the bookmark icon on any question to save it here.'
                : 'No questions match your active filter.'}
            </div>
          ) : (
            <div className="space-y-4">
              {pageItems.map((q, idx) => {
                const chosen = practiceAnswers[q.id];
                const answered = chosen !== undefined;
                const isBookmarked = bookmarkedQuestionIds.includes(q.id);
                const opts = isNe ? q.optionsNe : q.optionsEn;
                return (
                  <article
                    key={q.id}
                    className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <p className="text-[11px] font-medium text-[#1646A0] dark:text-[#D4AF37]">
                          {q.subtopic || q.category.toUpperCase()} · {q.difficulty} · #{safePage * PRACTICE_PAGE_SIZE + idx + 1}
                        </p>
                        <h3 className={`text-sm sm:text-base font-semibold text-[#071A36] dark:text-white ${isNe ? 'font-ne' : ''}`}>
                          {isNe ? q.questionNe : q.questionEn}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleBookmark(q.id)}
                        aria-label="Bookmark question"
                        className={`p-1.5 rounded-md cursor-pointer shrink-0 ${
                          isBookmarked ? 'text-[#D4AF37]' : 'text-[#64748B]'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-[#D4AF37]' : ''}`} />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {opts.map((opt, optIdx) => {
                        const isCorrect = optIdx === q.correctIndex;
                        const isChosen = chosen === optIdx;
                        let style =
                          'border-[#E2E8F0] dark:border-[#1A3154] hover:bg-[#F8FAFC] dark:hover:bg-[#0D213F]';
                        if (answered && isCorrect) {
                          style = 'border-[#15803D] bg-[#15803D]/10 text-[#15803D] dark:text-[#4ADE80] font-medium';
                        } else if (answered && isChosen && !isCorrect) {
                          style = 'border-[#DC2626] bg-[#DC2626]/10 text-[#DC2626] dark:text-[#F87171]';
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() =>
                              setPracticeAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                            }
                            className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm flex items-center justify-between gap-2 cursor-pointer transition-colors ${style} ${
                              isNe ? 'font-ne' : ''
                            }`}
                          >
                            <span>
                              {String.fromCharCode(65 + optIdx)}. {opt}
                            </span>
                            {answered && isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                            {answered && isChosen && !isCorrect && <XCircle className="w-4 h-4 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>

                    {answered && (
                      <p className={`text-xs text-[#4A5D7A] dark:text-[#CBD5E1] pt-2 border-t border-[#E2E8F0] dark:border-[#152B4A] leading-relaxed ${isNe ? 'font-ne' : ''}`}>
                        {isNe ? q.explanationNe : q.explanationEn}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
