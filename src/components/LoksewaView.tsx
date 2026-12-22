import { useEffect, useState } from 'react';
import { Check, Clock } from 'lucide-react';
import type { AppLang } from '../types/app';
import type { QuestionCategoryId } from '../data/questionBankData';
import {
  loksewaLevels,
  type InterviewRecord,
  type LoksewaLevelId,
  type LoksewaPageId,
  type WritingDraftRecord,
} from '../data/loksewaData';

interface LoksewaViewProps {
  lang: AppLang;
  completedLessons: string[];
  writingDrafts: WritingDraftRecord[];
  interviewHistory: InterviewRecord[];
  onToggleLesson: (lessonId: string) => void;
  onSaveDraft: (draft: WritingDraftRecord) => void;
  onSaveInterview: (entry: InterviewRecord) => void;
  onLaunchFirstPaperMock: (category: QuestionCategoryId) => void;
}

const checklistItems = [
  'Directly addressed the prompt',
  'Clear introduction, body, and conclusion',
  'Structured bullet points used',
  'Balanced, neutral administrative tone',
];

export function LoksewaView({
  lang,
  completedLessons,
  writingDrafts,
  interviewHistory,
  onToggleLesson,
  onSaveDraft,
  onSaveInterview,
  onLaunchFirstPaperMock,
}: LoksewaViewProps) {
  const [levelId, setLevelId] = useState<LoksewaLevelId>('kharidar');
  const [pageId, setPageId] = useState<LoksewaPageId>('daily');
  const [draftText, setDraftText] = useState('');
  const [draftSeconds, setDraftSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  const [showOutline, setShowOutline] = useState(false);

  const [interviewNotes, setInterviewNotes] = useState('');
  const [interviewRating, setInterviewRating] = useState(3);
  const [interviewIdx, setInterviewIdx] = useState(0);
  const [intTimer, setIntTimer] = useState(0);
  const [intRunning, setIntRunning] = useState(false);

  const level = loksewaLevels.find((l) => l.id === levelId) || loksewaLevels[0];
  const wordCount = draftText.trim() ? draftText.trim().split(/\s+/).length : 0;

  useEffect(() => {
    if (!timerRunning) return;
    const t = window.setInterval(() => setDraftSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [timerRunning]);

  useEffect(() => {
    if (!intRunning) return;
    const t = window.setInterval(() => setIntTimer((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [intRunning]);

  const activePaper = level.papers.find((p) => p.id === pageId && p.enabled) || level.papers[0];
  const fmt = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-[#071A36] dark:text-white tracking-tight">
          Loksewa Preparation Module
        </h1>
        <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC]">
          Separate Demo configurations, writing drafts, interview logs, and 7-day preparation plans for Kharidar, Nayab Subba, and Section Officer.
        </p>
      </div>

      {/* Level Switcher */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F] w-fit">
        {loksewaLevels.map((lvl) => (
          <button
            key={lvl.id}
            type="button"
            onClick={() => {
              setLevelId(lvl.id);
              setPageId('daily');
              setInterviewIdx(0);
            }}
            className={`px-4 py-2 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
              levelId === lvl.id
                ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
            }`}
          >
            {lang === 'ne' ? lvl.labelNe : lvl.labelEn}
          </button>
        ))}
      </div>

      {/* Paper Tabs (only enabled in config) */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[#D1DAE8] dark:border-[#1E3A63]">
        {level.papers
          .filter((p) => p.enabled)
          .map((paper) => (
            <button
              key={paper.id}
              type="button"
              onClick={() => setPageId(paper.id)}
              className={`px-3.5 py-2.5 text-xs font-medium border-b-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activePaper.id === paper.id
                  ? 'border-[#1646A0] dark:border-[#D4AF37] text-[#071A36] dark:text-white'
                  : 'border-transparent text-[#4A5D7A] dark:text-[#9FB2CC]'
              }`}
            >
              {lang === 'ne' ? paper.titleNe : paper.titleEn}
            </button>
          ))}
      </div>

      {/* Daily Preparation (7-day Demo) */}
      {activePaper.id === 'daily' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {level.sevenDayDemoPlan.map((plan) => {
            const lessonId = `${level.id}_day_${plan.day}`;
            const done = completedLessons.includes(lessonId);
            return (
              <div
                key={lessonId}
                className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <p className={`text-sm font-semibold ${lang === 'ne' ? 'font-ne' : ''}`}>
                    {lang === 'ne' ? plan.focusNe : plan.focusEn}
                  </p>
                  <p className={`text-xs text-[#4A5D7A] dark:text-[#9FB2CC] leading-relaxed ${lang === 'ne' ? 'font-ne' : ''}`}>
                    {lang === 'ne' ? plan.taskNe : plan.taskEn}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleLesson(lessonId)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
                    done
                      ? 'bg-[#15803D] text-white'
                      : 'border border-[#D1DAE8] dark:border-[#1E3A63] text-[#071A36] dark:text-white'
                  }`}
                >
                  {done && <Check className="w-3.5 h-3.5" />}
                  {done ? 'Completed' : 'Mark Day Done'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* First Paper -> Integrated Smart Mock Test Engine */}
      {activePaper.id === 'paper_1' && (
        <div className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold">
            {lang === 'ne' ? activePaper.titleNe : activePaper.titleEn} · Demo
          </h2>
          <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC]">
            Connected directly to the Smart Mock Test Engine with timer, random question order, -20% negative marking, answer review, and bilingual explanations.
          </p>
          <button
            type="button"
            onClick={() => onLaunchFirstPaperMock(activePaper.category || 'loksewa')}
            className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
          >
            Launch First Paper Mock Test
          </button>
        </div>
      )}

      {/* Second & Third Papers -> Subjective Writing Practice */}
      {(activePaper.id === 'paper_2' || activePaper.id === 'paper_3') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-8 bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                Subjective Writing Practice · No automatic official examiner marks
              </p>
              <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                <span>{fmt(draftSeconds)}</span>
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  className="px-2.5 py-1 rounded border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
                >
                  {timerRunning ? 'Pause' : 'Start Timer'}
                </button>
              </div>
            </div>
            <p className="text-sm font-semibold">
              {level.writingPrompts[activePaper.id].promptEn}
            </p>
            <textarea
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              rows={8}
              placeholder="Write your practice answer here..."
              className="w-full p-3.5 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-[#F8FAFC] dark:bg-[#050E1D]"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] tabular-nums">
                Words: {wordCount} · Self-check: {checkedItems.length}/{checklistItems.length}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowOutline((v) => !v)}
                  className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
                >
                  {showOutline ? 'Hide Outline' : 'Model Outline'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!draftText.trim()) return;
                    onSaveDraft({
                      id: `dr_${Date.now()}`,
                      levelId: level.id,
                      paperId: activePaper.id === 'paper_3' ? 'paper_3' : 'paper_2',
                      text: draftText.trim(),
                      wordCount,
                      elapsedSeconds: draftSeconds,
                      checklistDone: checkedItems.length,
                      savedAt: new Date().toLocaleString(),
                    });
                    setDraftText('');
                    setDraftSeconds(0);
                    setTimerRunning(false);
                    setCheckedItems([]);
                  }}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
                >
                  Save Draft
                </button>
              </div>
            </div>

            {showOutline && (
              <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#152B4A] space-y-1">
                <p className="text-xs font-semibold">Demo Model Answer Outline</p>
                {level.writingPrompts[activePaper.id].outline.map((line) => (
                  <p key={line} className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">· {line}</p>
                ))}
              </div>
            )}
          </section>

          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold">Self-Assessment Checklist</h3>
              {checklistItems.map((item) => {
                const checked = checkedItems.includes(item);
                return (
                  <label key={item} className="flex items-start gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setCheckedItems((prev) =>
                          prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
                        )
                      }
                    />
                    <span>{item}</span>
                  </label>
                );
              })}
            </div>

            <div className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-5 space-y-2">
              <h3 className="text-sm font-semibold">Writing History</h3>
              {writingDrafts.filter((d) => d.levelId === level.id && d.paperId === activePaper.id).length === 0 ? (
                <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">No saved drafts yet for this paper.</p>
              ) : (
                writingDrafts
                  .filter((d) => d.levelId === level.id && d.paperId === activePaper.id)
                  .map((d) => (
                    <div key={d.id} className="py-2 border-t border-[#E2E8F0] dark:border-[#152B4A] text-xs space-y-0.5">
                      <p className="font-medium truncate">{d.text}</p>
                      <p className="text-[#4A5D7A] dark:text-[#9FB2CC] tabular-nums">
                        {d.wordCount} words · {fmt(d.elapsedSeconds)} · {d.savedAt}
                      </p>
                    </div>
                  ))
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Interview Preparation */}
      {activePaper.id === 'interview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Mock Interview Practice · Demo</p>
              <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                <span>{fmt(intTimer)}</span>
                <button
                  type="button"
                  onClick={() => setIntRunning((r) => !r)}
                  className="px-2.5 py-1 rounded border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
                >
                  {intRunning ? 'Pause' : 'Start Timer'}
                </button>
              </div>
            </div>
            <h2 className={`text-base font-semibold ${lang === 'ne' ? 'font-ne' : ''}`}>
              {lang === 'ne'
                ? level.interviewQuestions[interviewIdx].qNe
                : level.interviewQuestions[interviewIdx].qEn}
            </h2>
            <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
              Guidance: {level.interviewQuestions[interviewIdx].guidance}
            </p>
            <textarea
              value={interviewNotes}
              onChange={(e) => setInterviewNotes(e.target.value)}
              rows={4}
              placeholder="Notes from your spoken mock answer..."
              className="w-full p-3 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-[#F8FAFC] dark:bg-[#050E1D]"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1">
                <span className="text-xs text-[#4A5D7A] mr-1">Self-rating:</span>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setInterviewRating(n)}
                    className={`w-8 h-8 text-xs font-mono font-semibold rounded-md border cursor-pointer ${
                      interviewRating === n
                        ? 'bg-[#1646A0] dark:bg-[#D4AF37] border-transparent text-white dark:text-[#071A36]'
                        : 'border-[#D1DAE8] dark:border-[#1E3A63]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setInterviewIdx((i) => (i + 1) % level.interviewQuestions.length)}
                  className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
                >
                  Next Prompt
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSaveInterview({
                      id: `int_${Date.now()}`,
                      levelId: level.id,
                      question: level.interviewQuestions[interviewIdx].qEn,
                      notes: interviewNotes.trim() || 'Completed verbal practice',
                      rating: interviewRating,
                      seconds: intTimer,
                      date: new Date().toLocaleDateString(),
                    });
                    setInterviewNotes('');
                    setIntTimer(0);
                    setIntRunning(false);
                  }}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
                >
                  Save Practice
                </button>
              </div>
            </div>
          </section>

          <aside className="lg:col-span-5 bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-5 space-y-2">
            <h3 className="text-sm font-semibold">Saved Interview History</h3>
            {interviewHistory.filter((h) => h.levelId === level.id).length === 0 ? (
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">No saved interview sessions yet for {level.labelEn}.</p>
            ) : (
              interviewHistory
                .filter((h) => h.levelId === level.id)
                .map((entry) => (
                  <div key={entry.id} className="py-2 border-t border-[#E2E8F0] dark:border-[#152B4A] text-xs space-y-0.5">
                    <p className="font-medium">{entry.question}</p>
                    <p className="text-[#4A5D7A] dark:text-[#9FB2CC] tabular-nums">
                      Rating: {entry.rating}/5 · {fmt(entry.seconds)} · {entry.date}
                    </p>
                  </div>
                ))
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
