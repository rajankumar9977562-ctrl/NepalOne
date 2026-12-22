import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, Square, Save } from 'lucide-react';
import { chaptersData, subjectsData, type RevisionRecord } from '../data/curriculumData';
import type { TestHistoryRecord } from './MockTestView';
import type { StudySessionRecord } from '../data/vacancyData';

interface AnalyticsViewProps {
  isDemoPro: boolean;
  onToggleDemoPro: () => void;
  dailyGoalMinutes: number;
  onChangeDailyGoal: (mins: number) => void;
  studySessions: StudySessionRecord[];
  onSaveSession: (session: StudySessionRecord) => void;
  completedChapters: string[];
  completedTopics: string[];
  revisions: RevisionRecord[];
  testHistory: TestHistoryRecord[];
}

const fmtTimer = (sec: number) => {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h > 0
    ? `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export function AnalyticsView({
  isDemoPro,
  onToggleDemoPro,
  dailyGoalMinutes,
  onChangeDailyGoal,
  studySessions,
  onSaveSession,
  completedChapters,
  completedTopics,
  revisions,
  testHistory,
}: AnalyticsViewProps) {
  const [timerSec, setTimerSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [sessionSubject, setSessionSubject] = useState('gk');
  const [sessionTopic, setSessionTopic] = useState('');

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setTimerSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const todayKey = new Date().toISOString().slice(0, 10);
  const totalStudySeconds =
    studySessions.reduce((sum, s) => sum + s.durationSeconds, 0) +
    revisions.reduce((sum, r) => sum + r.minutes * 60, 0);
  const todaySeconds = studySessions
    .filter((s) => s.dateKey === todayKey)
    .reduce((sum, s) => sum + s.durationSeconds, 0);
  const todayMinutes = Math.round(todaySeconds / 60);
  const goalPct = dailyGoalMinutes > 0 ? Math.min(100, Math.round((todayMinutes / dailyGoalMinutes) * 100)) : 0;

  const totalCorrect = testHistory.reduce((s, h) => s + h.correct, 0);
  const totalAnswered = testHistory.reduce((s, h) => s + h.correct + h.incorrect, 0);
  const accuracy = totalAnswered === 0 ? 0 : Math.round((totalCorrect / totalAnswered) * 1000) / 10;

  const activeDaysSet = new Set(studySessions.map((s) => s.dateKey));
  const streakDays = activeDaysSet.size;

  const trendDays = isDemoPro ? 30 : 7;
  const trendBars = useMemo(() => {
    const out: Array<{ label: string; dateKey: string; minutes: number }> = [];
    for (let i = trendDays - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const mins = Math.round(
        studySessions
          .filter((s) => s.dateKey === key)
          .reduce((acc, s) => acc + s.durationSeconds, 0) / 60
      );
      out.push({
        label: i === 0 ? 'Today' : `${d.getMonth() + 1}/${d.getDate()}`,
        dateKey: key,
        minutes: mins,
      });
    }
    return out;
  }, [studySessions, trendDays]);

  const maxBar = Math.max(1, ...trendBars.map((b) => b.minutes));

  const categoryPerformance = useMemo(() => {
    const map = new Map<string, { correct: number; answered: number }>();
    testHistory.forEach((h) => {
      const prev = map.get(h.categoryLabel) || { correct: 0, answered: 0 };
      map.set(h.categoryLabel, {
        correct: prev.correct + h.correct,
        answered: prev.answered + h.correct + h.incorrect,
      });
    });
    return Array.from(map.entries()).map(([cat, v]) => ({
      cat,
      accuracy: v.answered === 0 ? 0 : Math.round((v.correct / v.answered) * 100),
      answered: v.answered,
    }));
  }, [testHistory]);

  const strongTopics = categoryPerformance.filter((c) => c.accuracy >= 70);
  const weakTopics = categoryPerformance.filter((c) => c.accuracy < 70);
  const hasAnyData =
    studySessions.length > 0 ||
    testHistory.length > 0 ||
    completedChapters.length > 0 ||
    revisions.length > 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-[#071A36] dark:text-white tracking-tight">
            Study Analytics Dashboard
          </h1>
          <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC]">
            Computed strictly from your saved study sessions, chapters, revisions, and mock test history. Zero fabricated analytics.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleDemoPro}
          className={`px-4 py-2 text-xs font-semibold rounded-lg border cursor-pointer whitespace-nowrap shrink-0 ${
            isDemoPro
              ? 'bg-[#D4AF37] border-[#D4AF37] text-[#071A36]'
              : 'bg-white dark:bg-[#0A1B34] border-[#D1DAE8] dark:border-[#1E3A63] text-[#071A36] dark:text-white'
          }`}
        >
          {isDemoPro ? 'Demo Pro: 30-Day Full Analytics' : 'Free: 7-Day Trend · Switch to Demo Pro'}
        </button>
      </div>

      {/* Live Study Timer & Daily Goal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Study Timer</h2>
            <span className="font-mono text-2xl font-bold tabular-nums text-[#1646A0] dark:text-[#D4AF37]">
              {fmtTimer(timerSec)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <select
              value={sessionSubject}
              onChange={(e) => setSessionSubject(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-[#F8FAFC] dark:bg-[#050E1D]"
            >
              {subjectsData.map((s) => (
                <option key={s.id} value={s.id}>{s.titleEn}</option>
              ))}
            </select>
            <input
              value={sessionTopic}
              onChange={(e) => setSessionTopic(e.target.value)}
              placeholder="Optional topic label..."
              className="px-3 py-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-[#F8FAFC] dark:bg-[#050E1D]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!timerRunning ? (
              <button
                type="button"
                onClick={() => setTimerRunning(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                {timerSec > 0 ? 'Resume' : 'Start'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setTimerRunning(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
              >
                <Pause className="w-3.5 h-3.5" />
                Pause
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setTimerSec(0);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
            >
              <Square className="w-3.5 h-3.5" />
              Stop & Reset
            </button>
            <button
              type="button"
              disabled={timerSec < 1}
              onClick={() => {
                onSaveSession({
                  id: `sess_${Date.now()}`,
                  subjectId: sessionSubject,
                  topicLabel: sessionTopic.trim() || 'Focused Study Session',
                  durationSeconds: timerSec,
                  dateKey: todayKey,
                  savedAt: new Date().toLocaleTimeString(),
                });
                setTimerRunning(false);
                setTimerSec(0);
                setSessionTopic('');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#15803D] text-white disabled:opacity-40 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Session
            </button>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Daily Study Goal</h2>
            <span className="text-xs font-mono tabular-nums text-[#4A5D7A] dark:text-[#9FB2CC]">
              {todayMinutes} / {dailyGoalMinutes} min ({goalPct}%)
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-[#EAF0F8] dark:bg-[#132948] overflow-hidden">
            <div
              className="h-full bg-[#1646A0] dark:bg-[#D4AF37] transition-all"
              style={{ width: `${goalPct}%` }}
            />
          </div>
          <label className="flex items-center justify-between gap-3 text-xs">
            <span className="text-[#4A5D7A] dark:text-[#9FB2CC]">Target minutes per day</span>
            <input
              type="number"
              min={10}
              max={600}
              step={10}
              value={dailyGoalMinutes}
              onChange={(e) => onChangeDailyGoal(Math.max(10, Number(e.target.value) || 60))}
              className="w-24 px-2.5 py-1.5 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-[#F8FAFC] dark:bg-[#050E1D] tabular-nums text-right"
            />
          </label>
        </section>
      </div>

      {/* Real Empty State when no data */}
      {!hasAnyData ? (
        <div className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-10 text-center space-y-2">
          <h2 className="text-lg font-semibold text-[#071A36] dark:text-white">
            No study analytics recorded yet
          </h2>
          <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC] max-w-lg mx-auto">
            Start and save a Study Timer session, mark chapters completed under Learn, or submit a Mock Test under Tests. Real charts and topic insights appear automatically as you study.
          </p>
        </div>
      ) : (
        <>
          {/* Summary Strip */}
          <section className="grid grid-cols-2 lg:grid-cols-5 gap-4 border-y border-[#D1DAE8] dark:border-[#1E3A63] py-5">
            <div><p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Total Study Time</p><p className="text-xl font-bold font-mono tabular-nums">{Math.round(totalStudySeconds / 60)} min</p></div>
            <div><p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Active Days / Streak</p><p className="text-xl font-bold font-mono tabular-nums">{streakDays} d</p></div>
            <div><p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Completed Chapters</p><p className="text-xl font-bold font-mono tabular-nums">{completedChapters.length}/{chaptersData.length}</p></div>
            <div><p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Mock Tests</p><p className="text-xl font-bold font-mono tabular-nums">{testHistory.length}</p></div>
            <div><p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Question Accuracy</p><p className="text-xl font-bold font-mono tabular-nums">{accuracy}%</p></div>
          </section>

          {/* Trend Chart */}
          <section className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-6 space-y-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-semibold">{trendDays}-Day Study Duration (min)</h2>
              <span className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                {isDemoPro ? 'Demo Pro extended view' : 'Free 7-day trend'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <svg viewBox={`0 0 ${Math.max(420, trendBars.length * 28)} 140`} className="w-full h-40">
                {trendBars.map((bar, idx) => {
                  const totalW = Math.max(420, trendBars.length * 28);
                  const slot = totalW / trendBars.length;
                  const bw = Math.max(8, slot - 8);
                  const h = (bar.minutes / maxBar) * 100;
                  const x = idx * slot + 4;
                  const y = 112 - h;
                  return (
                    <g key={bar.dateKey}>
                      <rect x={x} y={12} width={bw} height={100} rx={3} className="fill-[#EAF0F8] dark:fill-[#132948]" />
                      <rect x={x} y={y} width={bw} height={h} rx={3} className="fill-[#1646A0] dark:fill-[#D4AF37]" />
                      {(trendBars.length <= 10 || idx % 5 === 0 || idx === trendBars.length - 1) && (
                        <text
                          x={x + bw / 2}
                          y={132}
                          textAnchor="middle"
                          className="fill-[#4A5D7A] dark:fill-[#9FB2CC] text-[9px] font-mono"
                        >
                          {bar.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>

          {/* Strong/Weak Topics & Session History */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-6 space-y-4">
              <h2 className="text-base font-semibold">Strong & Weak Topics</h2>
              {!isDemoPro ? (
                <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                  Switch to Demo Pro above to unlock detailed strong/weak topic diagnostics and completed topic counts ({completedTopics.length} completed topics).
                </p>
              ) : categoryPerformance.length === 0 ? (
                <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Submit a mock test to populate topic accuracy.</p>
              ) : (
                <div className="space-y-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#15803D] dark:text-[#4ADE80] mb-1">Strong (≥70%)</p>
                    <p className="text-[#4A5D7A] dark:text-[#9FB2CC]">
                      {strongTopics.length ? strongTopics.map((t) => `${t.cat} (${t.accuracy}%)`).join(' · ') : 'None yet'}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#DC2626] dark:text-[#F87171] mb-1">Needs Practice (&lt;70%)</p>
                    <p className="text-[#4A5D7A] dark:text-[#9FB2CC]">
                      {weakTopics.length ? weakTopics.map((t) => `${t.cat} (${t.accuracy}%)`).join(' · ') : 'None yet'}
                    </p>
                  </div>
                </div>
              )}
            </section>

            <section className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-6 space-y-3">
              <h2 className="text-base font-semibold">Saved Study & Revision History</h2>
              {studySessions.length === 0 && revisions.length === 0 ? (
                <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">No saved timer sessions yet.</p>
              ) : (
                <div className="divide-y divide-[#E2E8F0] dark:divide-[#152B4A] max-h-56 overflow-y-auto text-xs">
                  {studySessions.map((s) => (
                    <div key={s.id} className="py-2 flex items-center justify-between gap-2">
                      <span>{s.topicLabel} · {s.subjectId.toUpperCase()}</span>
                      <span className="font-mono tabular-nums text-[#4A5D7A] dark:text-[#9FB2CC]">
                        {fmtTimer(s.durationSeconds)} · {s.dateKey}
                      </span>
                    </div>
                  ))}
                  {revisions.map((r) => (
                    <div key={r.id} className="py-2 flex items-center justify-between gap-2">
                      <span>Revision: {r.summary}</span>
                      <span className="font-mono tabular-nums text-[#4A5D7A] dark:text-[#9FB2CC]">
                        {r.minutes} min · {r.date}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
