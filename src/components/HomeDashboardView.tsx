import { useState } from 'react';
import {
  Bell,
  Bookmark,
  BookOpen,
  Building2,
  Calendar,
  ExternalLink,
  GraduationCap,
  Landmark,
  Library,
  Plus,
  Search,
  Shield,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { AppLang, MainModuleId } from '../types/app';
import {
  chaptersData,
  vacancyScopes,
  type ReminderRecord,
  type RevisionRecord,
} from '../data/curriculumData';
import { questionBankStats } from '../data/questionBankData';
import { officialCommissions } from '../data/officialLinksData';

interface HomeDashboardViewProps {
  lang: AppLang;
  isDark: boolean;
  completedChapters: string[];
  visitedChapters: string[];
  bookmarkedTotal: number;
  testsCompleted: number;
  revisions: RevisionRecord[];
  reminders: ReminderRecord[];
  onOpenModule: (moduleId: MainModuleId) => void;
  onStartDailyQuiz: () => void;
  onOpenPractice: (cat: 'gk' | 'iq') => void;
  onOpenAnalytics: () => void;
  onOpenSearch: () => void;
  onOpenAssistant: () => void;
  onOpenVacancy: () => void;
  onAddReminder: (title: string, date: string) => void;
  onDeleteReminder: (id: string) => void;
  onReplayIntro: () => void;
}

export function HomeDashboardView({
  lang,
  completedChapters,
  visitedChapters,
  bookmarkedTotal,
  testsCompleted,
  revisions,
  reminders,
  onOpenModule,
  onStartDailyQuiz,
  onOpenPractice,
  onOpenAnalytics,
  onOpenSearch,
  onOpenAssistant,
  onOpenVacancy,
  onAddReminder,
  onDeleteReminder,
}: HomeDashboardViewProps) {
  const isNe = lang === 'ne';
  const [selectedVacancyScope, setSelectedVacancyScope] =
    useState<(typeof vacancyScopes)[number]>('Federal Government');
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderDate, setReminderDate] = useState('');

  const today = (() => {
    try {
      return new Date().toLocaleDateString(isNe ? 'ne-NP' : 'en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return new Date().toDateString();
    }
  })();

  const totalMinutes = revisions.reduce((sum, r) => sum + r.minutes, 0);
  const recentChapters = visitedChapters
    .slice(0, 3)
    .map((id) => chaptersData.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const mainModules: Array<{
    id: MainModuleId;
    num: string;
    titleEn: string;
    titleNe: string;
    descEn: string;
    descNe: string;
    accent: string;
    icon: typeof Landmark;
  }> = [
    {
      id: 'loksewa',
      num: '01',
      titleEn: 'Loksewa Sewa',
      titleNe: 'लोकसेवा सेवा',
      descEn: 'Federal & 7 Provinces · Kharidar, Nasu, Section Officer, GK/IQ & Papers I–III',
      descNe: 'संघीय + ७ प्रदेश · खरिदार, नासु, शाखा अधिकृत, GK/IQ र पत्र १–३',
      accent: 'bg-[#1646A0] text-white',
      icon: Landmark,
    },
    {
      id: 'banking',
      num: '02',
      titleEn: 'Banking Sewa',
      titleNe: 'बैंकिङ सेवा',
      descEn: 'NRB, RBB, NBL & ADBL · Accounting, Monetary Policy & Official Apply Links',
      descNe: 'NRB, RBB, NBL र ADBL · लेखा, मौद्रिक नीति र आधिकारिक दरखास्त',
      accent: 'bg-[#0F766E] text-white',
      icon: Building2,
    },
    {
      id: 'shikshak',
      num: '03',
      titleEn: 'Shikshak Sewa (TSC)',
      titleNe: 'शिक्षक सेवा (TSC)',
      descEn: 'Teaching License, Pedagogy, Evaluation, Curriculum & Official TSC Portal',
      descNe: 'अध्यापन अनुमति पत्र, शिक्षण विधि, मूल्याङ्कन र आधिकारिक TSC पोर्टल',
      accent: 'bg-[#6D28D9] text-white',
      icon: GraduationCap,
    },
    {
      id: 'nepal_police',
      num: '04',
      titleEn: 'Nepal Police',
      titleNe: 'नेपाल प्रहरी',
      descEn: 'Constable, ASI & Inspector · Written, GK/IQ & Official Careers Portal',
      descNe: 'जवान, असई र इन्सपेक्टर · लिखित, GK/IQ र आधिकारिक भर्ना पोर्टल',
      accent: 'bg-[#1D4ED8] text-white',
      icon: Shield,
    },
    {
      id: 'apf',
      num: '05',
      titleEn: 'Armed Police Force (APF)',
      titleNe: 'सशस्त्र प्रहरी बल (APF)',
      descEn: 'Border Security, Disaster Response, Written Prep & Online APF Portal',
      descNe: 'सीमा सुरक्षा, विपद् व्यवस्थापन, तयारी र अनलाइन APF पोर्टल',
      accent: 'bg-[#B45309] text-white',
      icon: Shield,
    },
    {
      id: 'nepal_army',
      num: '06',
      titleEn: 'Nepal Army',
      titleNe: 'नेपाली सेना',
      descEn: 'Sainya & Officer Cadet · Military GK, IQ, Math & Official Recruitment',
      descNe: 'सैन्य र अधिकृत क्याडेट · GK, IQ, गणित र आधिकारिक भर्ना',
      accent: 'bg-[#166534] text-white',
      icon: Shield,
    },
    {
      id: 'library',
      num: '07',
      titleEn: 'Digital Library',
      titleNe: 'डिजिटल पुस्तकालय',
      descEn: 'Cloud PDFs (2/batch dl), Syllabus, Notes, Model Papers & Local PDF Reader',
      descNe: 'क्लाउड PDF (२/ब्याच), पाठ्यक्रम, नोट र स्थानीय PDF पाठक',
      accent: 'bg-[#071A36] text-[#D4AF37]',
      icon: Library,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Modern Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#071A36] via-[#0F2C59] to-[#1646A0] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6 shadow-sm">
        <div className="space-y-2.5 max-w-2xl">
          <p className="text-xs text-[#E2C35D] font-medium tabular-nums">
            {today} · {questionBankStats.total.toLocaleString()}{' '}
            {isNe ? 'प्रश्नहरू' : 'Practice Questions'} · {officialCommissions.length}{' '}
            {isNe ? 'आधिकारिक पोर्टल' : 'Official Portals'}
          </p>
          <h1
            className={`text-3xl sm:text-4xl font-bold tracking-tight leading-tight ${isNe ? 'font-ne' : ''}`}
            style={{ textWrap: 'balance' }}
          >
            {isNe ? 'नेपालवन — तपाईंको सम्पूर्ण परीक्षा साथी' : 'NepalOne — One Platform. Endless Possibilities.'}
          </h1>
          <p className={`text-sm sm:text-base text-white/85 leading-relaxed ${isNe ? 'font-ne' : ''}`}>
            {isNe
              ? 'लोकसेवा, बैंकिङ, शिक्षक सेवा, सुरक्षा निकाय र डिजिटल पुस्तकालय — एउटै आधुनिक द्विभाषी मञ्चमा।'
              : 'Prepare for Loksewa Sewa, Banking Sewa, Shikshak Sewa (TSC), and Security Services with 1,000+ GK & 1,000+ IQ questions, daily quizzes, study notes, and verified official portals.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onStartDailyQuiz}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-lg bg-[#D4AF37] hover:bg-[#E2C35D] text-[#071A36] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isNe ? 'दैनिक क्विज सुरु' : 'Start Daily Quiz'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{isNe ? 'स्मार्ट खोज' : 'Smart Search'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenAssistant}
            className="px-3.5 py-2.5 text-xs font-semibold rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            {isNe ? 'AI सहायक' : 'AI Assistant'}
          </button>
        </div>
      </section>

      {/* 5 Main Modules Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className={`text-lg sm:text-xl font-bold text-[#071A36] dark:text-white ${isNe ? 'font-ne' : ''}`}>
            {isNe ? 'मुख्य ७ सेवा मोड्युलहरू' : '7 Main Preparation Modules'}
          </h2>
          <button
            type="button"
            onClick={onOpenAnalytics}
            className="text-xs font-semibold text-[#1646A0] dark:text-[#D4AF37] hover:underline cursor-pointer"
          >
            {isNe ? 'प्रगति विश्लेषण हेर्नुहोस्' : 'View Full Progress'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {mainModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onOpenModule(mod.id)}
                className="group text-left bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] hover:border-[#1646A0] dark:hover:border-[#D4AF37] rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all hover:shadow-sm cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${mod.accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-mono text-[#64748B] dark:text-[#9FB2CC]">
                      {mod.num}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <h3 className={`text-sm font-bold text-[#071A36] dark:text-white group-hover:text-[#1646A0] dark:group-hover:text-[#D4AF37] transition-colors ${isNe ? 'font-ne' : ''}`}>
                      {isNe ? mod.titleNe : mod.titleEn}
                    </h3>
                    <p className={`text-xs text-[#4A5D7A] dark:text-[#9FB2CC] leading-relaxed ${isNe ? 'font-ne' : ''}`}>
                      {isNe ? mod.descNe : mod.descEn}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#1646A0] dark:text-[#D4AF37]">
                  {isNe ? 'खोल्नुहोस् →' : 'Open →'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Progress KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-[#D1DAE8] dark:border-[#1E3A63] py-5">
        <div>
          <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">{isNe ? 'पूरा भएका अध्याय' : 'Completed Chapters'}</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#071A36] dark:text-white">
            {completedChapters.length}
          </p>
          <p className="text-[11px] text-[#4A5D7A] dark:text-[#9FB2CC]">Recorded locally</p>
        </div>
        <div>
          <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">{isNe ? 'अध्ययन समय' : 'Study Time Logged'}</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#071A36] dark:text-white">
            {totalMinutes} min
          </p>
          <p className="text-[11px] text-[#4A5D7A] dark:text-[#9FB2CC]">From revisions</p>
        </div>
        <div>
          <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">{isNe ? 'कुल बुकमार्क' : 'Saved Bookmarks'}</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#071A36] dark:text-white inline-flex items-center gap-1.5">
            <Bookmark className="w-4 h-4 text-[#D4AF37]" />
            <span>{bookmarkedTotal}</span>
          </p>
          <p className="text-[11px] text-[#4A5D7A] dark:text-[#9FB2CC]">Chapters, Qs & Notes</p>
        </div>
        <div>
          <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">{isNe ? 'पूरा भएका परीक्षा' : 'Mock Tests Done'}</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#071A36] dark:text-white">
            {testsCompleted}
          </p>
          <p className="text-[11px] text-[#4A5D7A] dark:text-[#9FB2CC]">{reminders.length} reminders saved</p>
        </div>
      </section>

      {/* 1000+ GK & 1000+ IQ Practice + Continue Learning */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className={`text-lg font-semibold text-[#071A36] dark:text-white ${isNe ? 'font-ne' : ''}`}>
              {isNe ? '१०००+ GK र १०००+ IQ अभ्यास' : '1000+ GK & 1000+ IQ Practice'}
            </h2>
            <button
              type="button"
              onClick={onStartDailyQuiz}
              className="text-xs font-semibold text-[#1646A0] dark:text-[#D4AF37] hover:underline cursor-pointer"
            >
              Daily Quiz (20)
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-5 space-y-3">
              <p className="text-xs font-mono font-semibold text-[#1646A0] dark:text-[#D4AF37]">
                {questionBankStats.gk.toLocaleString()} Questions
              </p>
              <h3 className="text-base font-semibold">General Knowledge (GK)</h3>
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] leading-relaxed">
                All 77 districts, 7 provinces, peaks, lakes, national parks, world capitals, elements, SI units & constitution.
              </p>
              <button
                type="button"
                onClick={() => onOpenPractice('gk')}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
              >
                Practice GK
              </button>
            </div>
            <div className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-5 space-y-3">
              <p className="text-xs font-mono font-semibold text-[#1646A0] dark:text-[#D4AF37]">
                {questionBankStats.iq.toLocaleString()} Questions
              </p>
              <h3 className="text-base font-semibold">Intelligence Quotient (IQ)</h3>
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] leading-relaxed">
                Series, coding, percentages, averages, ratios, simple interest, profit & loss, clocks, calendar & speed.
              </p>
              <button
                type="button"
                onClick={() => onOpenPractice('iq')}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
              >
                Practice IQ
              </button>
            </div>
          </div>
        </section>

        <section className="lg:col-span-6 space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className={`text-lg font-semibold text-[#071A36] dark:text-white ${isNe ? 'font-ne' : ''}`}>
              {isNe ? 'अध्ययन जारी राख्नुहोस्' : 'Continue Learning'}
            </h2>
            <button
              type="button"
              onClick={() => onOpenModule('library')}
              className="text-xs font-semibold text-[#1646A0] dark:text-[#D4AF37] hover:underline cursor-pointer"
            >
              {isNe ? 'डिजिटल पुस्तकालय' : 'Open Digital Library'}
            </button>
          </div>
          <div className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-5 min-h-[178px] flex flex-col justify-center">
            {recentChapters.length === 0 ? (
              <div className="text-center space-y-2">
                <BookOpen className="w-5 h-5 mx-auto text-[#64748B]" />
                <p className="text-sm font-medium">No recently opened chapters yet</p>
                <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                  Open Loksewa, Banking, Shikshak Sewa, or Security Services to track your learning progress.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#152B4A]">
                {recentChapters.map((ch) => (
                  <div key={ch.id} className="py-2.5 flex items-center justify-between gap-4">
                    <div>
                      <p className={`text-sm font-semibold ${isNe ? 'font-ne' : ''}`}>
                        {isNe ? ch.titleNe : ch.titleEn}
                      </p>
                      <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                        {completedChapters.includes(ch.id) ? 'Completed' : 'In progress'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenModule(
                          ch.subjectId === 'banking'
                            ? 'banking'
                            : ch.subjectId === 'education'
                              ? 'shikshak'
                              : ch.branch === 'armed_police_force'
                                ? 'apf'
                                : ch.branch === 'nepal_army'
                                  ? 'nepal_army'
                                  : ch.subjectId === 'security_forces'
                                    ? 'nepal_police'
                                    : 'loksewa'
                        )
                      }
                      className="text-xs font-semibold text-[#1646A0] dark:text-[#D4AF37] hover:underline cursor-pointer shrink-0"
                    >
                      Continue
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Vacancy & Official Links Center + Reminders & AI Assistant */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className={`text-lg font-semibold text-[#071A36] dark:text-white ${isNe ? 'font-ne' : ''}`}>
              {isNe ? 'विज्ञापन र आधिकारिक पोर्टल केन्द्र' : 'Vacancy & Official Application Center'}
            </h2>
            <span className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
              Federal + 7 Provinces · 16 verified portals
            </span>
          </div>
          <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F]">
            {vacancyScopes.map((scope) => (
              <button
                key={scope}
                type="button"
                onClick={() => setSelectedVacancyScope(scope)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                  selectedVacancyScope === scope
                    ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                    : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
                }`}
              >
                {scope}
              </button>
            ))}
          </div>
          <div className="py-5 text-center space-y-2.5 border-t border-[#E2E8F0] dark:border-[#152B4A]">
            <Bell className="w-5 h-5 mx-auto text-[#64748B]" />
            <p className="text-sm font-medium">No live vacancy feed connected for {selectedVacancyScope}</p>
            <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
              Open the Official Links Center to check real-time notices & submit applications on authentic .gov.np / .mil.np portals.
            </p>
            <button
              type="button"
              onClick={onOpenVacancy}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#1646A0] hover:bg-[#123A86] dark:bg-[#D4AF37] dark:hover:bg-[#E2C35D] text-white dark:text-[#071A36] transition-colors cursor-pointer"
            >
              <span>
                {isNe ? 'आधिकारिक पोर्टल केन्द्र (१६)' : 'Open Official Links Center (16)'}
              </span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#071A36] dark:text-white">
              {isNe ? 'परीक्षा रिमाइन्डर' : 'Upcoming Reminders'}
            </h2>
            <Calendar className="w-4 h-4 text-[#64748B]" />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!reminderTitle.trim()) return;
              onAddReminder(reminderTitle.trim(), reminderDate || 'No date set');
              setReminderTitle('');
              setReminderDate('');
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <input
              value={reminderTitle}
              onChange={(e) => setReminderTitle(e.target.value)}
              placeholder={isNe ? 'परीक्षा रिमाइन्डर...' : 'Exam reminder...'}
              className="flex-1 px-3 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-[#F8FAFC] dark:bg-[#050E1D]"
            />
            <input
              type="date"
              value={reminderDate}
              onChange={(e) => setReminderDate(e.target.value)}
              className="px-2.5 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-[#F8FAFC] dark:bg-[#050E1D]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </form>

          {reminders.length === 0 ? (
            <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] py-2">
              No saved examination reminders yet.
            </p>
          ) : (
            <div className="divide-y divide-[#E2E8F0] dark:divide-[#152B4A]">
              {reminders.map((rem) => (
                <div key={rem.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-medium text-[#071A36] dark:text-white">{rem.title}</p>
                    <p className="text-[#4A5D7A] dark:text-[#9FB2CC] tabular-nums">{rem.date}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteReminder(rem.id)}
                    aria-label="Remove reminder"
                    className="p-1.5 text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#152B4A] flex items-center justify-between">
            <span className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
              AI Study Assistant · Live Tutor
            </span>
            <button
              type="button"
              onClick={onOpenAssistant}
              className="text-xs font-semibold text-[#1646A0] dark:text-[#D4AF37] hover:underline cursor-pointer"
            >
              Open Chat
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
