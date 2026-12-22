import { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Circle, Clock, Plus, Trash2 } from 'lucide-react';
import type { AppLang, StudyPlanModuleId, StudyPlanTaskRecord } from '../types/app';

interface StudyPlannerViewProps {
  lang: AppLang;
  isSignedIn: boolean;
  tasks: StudyPlanTaskRecord[];
  onAddTask: (task: Omit<StudyPlanTaskRecord, 'id'>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onOpenAuth: () => void;
}

const moduleOptions: Array<{ id: StudyPlanModuleId; label: string }> = [
  { id: 'loksewa', label: 'Loksewa Sewa' },
  { id: 'banking', label: 'Banking Sewa' },
  { id: 'shikshak', label: 'Shikshak Sewa (TSC)' },
  { id: 'nepal_police', label: 'Nepal Police' },
  { id: 'apf', label: 'Armed Police Force (APF)' },
  { id: 'nepal_army', label: 'Nepal Army' },
  { id: 'gk_iq', label: 'GK & IQ Practice' },
  { id: 'library', label: 'Digital Library / PDFs' },
];

const priorityStyle: Record<StudyPlanTaskRecord['priority'], string> = {
  high: 'text-[#DC2626] dark:text-[#F87171]',
  medium: 'text-[#B45309] dark:text-[#FBBF24]',
  low: 'text-[#15803D] dark:text-[#4ADE80]',
};

export function StudyPlannerView({
  lang,
  isSignedIn,
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onOpenAuth,
}: StudyPlannerViewProps) {
  const isNe = lang === 'ne';
  const todayStr = new Date().toISOString().slice(0, 10);
  const [title, setTitle] = useState('');
  const [moduleId, setModuleId] = useState<StudyPlanModuleId>('loksewa');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [priority, setPriority] = useState<StudyPlanTaskRecord['priority']>('medium');
  const [notes, setNotes] = useState('');
  const [filter, setFilter] = useState<'all' | 'today' | 'pending' | 'completed'>('all');

  const filtered = useMemo(() => {
    return tasks
      .filter((t) => {
        if (filter === 'today') return t.targetDate === todayStr;
        if (filter === 'pending') return !t.completed;
        if (filter === 'completed') return t.completed;
        return true;
      })
      .sort((a, b) => Number(a.completed) - Number(b.completed) || a.targetDate.localeCompare(b.targetDate));
  }, [tasks, filter, todayStr]);

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalMinutes = tasks.reduce((sum, t) => sum + t.durationMinutes, 0);
  const donePct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask({
      title: title.trim().slice(0, 140),
      moduleId,
      targetDate: targetDate || todayStr,
      durationMinutes: Math.min(600, Math.max(5, Number(durationMinutes) || 30)),
      priority,
      completed: false,
      notes: notes.trim().slice(0, 400),
    });
    setTitle('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#D1DAE8] dark:border-[#1E3A63] pb-5">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#1646A0] dark:text-[#D4AF37]">
            {isSignedIn ? 'Synced privately to your cloud account' : 'Saved locally — sign in to sync across devices'}
          </p>
          <h1 className={`text-3xl font-bold tracking-tight text-[#071A36] dark:text-white ${isNe ? 'font-ne' : ''}`}>
            {isNe ? 'व्यक्तिगत अध्ययन योजनाकार' : 'Personal Study Planner'}
          </h1>
        </div>
        {!isSignedIn && (
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer whitespace-nowrap"
          >
            Sign In to Cloud Sync
          </button>
        )}
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-3 gap-4 bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-5">
        <div>
          <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Completion</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#071A36] dark:text-white">{donePct}%</p>
          <p className="text-[11px] text-[#4A5D7A] dark:text-[#9FB2CC]">
            {completedCount} / {tasks.length} tasks
          </p>
        </div>
        <div>
          <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Planned Time</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#071A36] dark:text-white">
            {totalMinutes}m
          </p>
          <p className="text-[11px] text-[#4A5D7A] dark:text-[#9FB2CC]">Total scheduled</p>
        </div>
        <div>
          <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Today&apos;s Tasks</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#071A36] dark:text-white">
            {tasks.filter((t) => t.targetDate === todayStr).length}
          </p>
          <p className="text-[11px] text-[#4A5D7A] dark:text-[#9FB2CC]">{todayStr}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Create Task Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-5 space-y-3"
        >
          <h2 className="text-sm font-bold text-[#071A36] dark:text-white">Add Study Session</h2>
          <label className="block space-y-1 text-xs">
            <span className="text-[#4A5D7A] dark:text-[#9FB2CC]">Goal / Topic</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={140}
              placeholder="e.g., Revise Nepal Constitution Part 3"
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-xs">
              <span className="text-[#4A5D7A] dark:text-[#9FB2CC]">Module</span>
              <select
                value={moduleId}
                onChange={(e) => setModuleId(e.target.value as StudyPlanModuleId)}
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#071A36]"
              >
                {moduleOptions.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-[#4A5D7A] dark:text-[#9FB2CC]">Priority</span>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as StudyPlanTaskRecord['priority'])}
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#071A36]"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-xs">
              <span className="text-[#4A5D7A] dark:text-[#9FB2CC]">Target Date</span>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-[#4A5D7A] dark:text-[#9FB2CC]">Duration (min)</span>
              <input
                type="number"
                min={5}
                max={600}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent font-mono"
              />
            </label>
          </div>
          <label className="block space-y-1 text-xs">
            <span className="text-[#4A5D7A] dark:text-[#9FB2CC]">Notes (optional)</span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              maxLength={400}
              placeholder="Key chapters or practice sets to finish..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent resize-none"
            />
          </label>
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-lg bg-[#071A36] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add to Study Plan</span>
          </button>
        </form>

        {/* Task List */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F] w-fit">
            {(['all', 'today', 'pending', 'completed'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md capitalize cursor-pointer ${
                  filter === tab
                    ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                    : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#B7C6DC] dark:border-[#294875] bg-white dark:bg-[#0A1B34] p-8 text-center text-sm text-[#4A5D7A] dark:text-[#9FB2CC]">
              No study plan items match this view. Add a goal to organize your preparation.
            </div>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((task) => {
                const modLabel = moduleOptions.find((m) => m.id === task.moduleId)?.label || task.moduleId;
                return (
                  <article
                    key={task.id}
                    className={`rounded-xl border p-4 bg-white dark:bg-[#0A1B34] flex items-start justify-between gap-3 ${
                      task.completed
                        ? 'border-[#BBF7D0] dark:border-[#166534] opacity-75'
                        : 'border-[#D1DAE8] dark:border-[#1E3A63]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-[#15803D] dark:text-[#4ADE80] shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-5 h-5 text-[#64748B] shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 space-y-1">
                        <p className={`text-sm font-semibold ${task.completed ? 'line-through text-[#64748B]' : 'text-[#071A36] dark:text-white'}`}>
                          {task.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#4A5D7A] dark:text-[#9FB2CC]">
                          <span>{modLabel}</span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Calendar className="w-3 h-3" />
                            {task.targetDate}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="w-3 h-3" />
                            {task.durationMinutes} min
                          </span>
                          <span className={`font-semibold capitalize ${priorityStyle[task.priority]}`}>
                            {task.priority}
                          </span>
                        </div>
                        {task.notes && (
                          <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">{task.notes}</p>
                        )}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      aria-label="Delete task"
                      className="p-1.5 text-[#64748B] hover:text-[#DC2626] cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
