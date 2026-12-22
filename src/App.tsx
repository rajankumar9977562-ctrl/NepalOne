import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, type User as FirebaseUser } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  Bell,
  Calendar,
  Camera,
  LogIn,
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { auth, db, isVerifiedAdminUser, testConnection } from './firebase';
import { captureElementScreenshot, type CaptureResult } from './lib/screenshot';
import { HomeDashboardView } from './components/HomeDashboardView';
import { CurriculumView } from './components/CurriculumView';
import { MockTestView, type ActiveMockAttempt, type TestHistoryRecord } from './components/MockTestView';
import { LoksewaView } from './components/LoksewaView';
import { VacancyView } from './components/VacancyView';
import { AnalyticsView } from './components/AnalyticsView';
import { LibraryView, type LibraryDocRecord } from './components/LibraryView';
import { CloudPdfLibrarySection } from './components/CloudPdfLibrarySection';
import { StudyResourcesView } from './components/StudyResourcesView';
import { SmartSearchView } from './components/SmartSearchView';
import { AssistantView } from './components/AssistantView';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { AuthModal } from './components/AuthModal';
import { ScreenshotModal } from './components/ScreenshotModal';
import { StudyPlannerView } from './components/StudyPlannerView';
import { AdminDashboardView } from './components/AdminDashboardView';
import {
  createInitialDemoConversation,
  type ChatConversationRecord,
} from './data/assistantData';
import type {
  AdminAnnouncementRecord,
  AppLang,
  CloudVacancyRecord,
  ExamModuleId,
  MainModuleId,
  StudyPlanTaskRecord,
} from './types/app';
import type { QuestionCategoryId } from './data/questionBankData';
import type { InterviewRecord, WritingDraftRecord } from './data/loksewaData';
import type { ReminderRecord, RevisionRecord, StudyNoteRecord } from './data/curriculumData';
import type { StudySessionRecord, VacancyReminderItem } from './data/vacancyData';

type RouteTab =
  | 'home'
  | 'loksewa'
  | 'banking'
  | 'shikshak'
  | 'nepal_police'
  | 'apf'
  | 'nepal_army'
  | 'library'
  | 'tests'
  | 'vacancy'
  | 'planner'
  | 'admin'
  | 'search'
  | 'analytics'
  | 'assistant'
  | 'profile';

type ModuleSubTab = 'chapters' | 'resources' | 'papers_desk';
type LibrarySubTab = 'cloud_pdfs' | 'resources' | 'pdfs';
type IntroStep = 'none' | 'splash' | 'onboarding';

const STORE_KEY = 'nepalone_state_v7';
const LEGACY_KEYS = ['nepalone_state_v6', 'nepalone_state_v5', 'nepalone_state_v4'];

interface PersistedState {
  isDark: boolean;
  lang: AppLang;
  isDemoPro: boolean;
  dailyGoalMinutes: number;
  completedChapters: string[];
  completedTopics: string[];
  bookmarkedChapters: string[];
  bookmarkedResourceIds: string[];
  visitedChapters: string[];
  notes: StudyNoteRecord[];
  revisions: RevisionRecord[];
  reminders: ReminderRecord[];
  studyPlanTasks: StudyPlanTaskRecord[];
  activeAttempt: ActiveMockAttempt | null;
  testHistory: TestHistoryRecord[];
  bookmarkedQuestionIds: string[];
  loksewaCompletedLessons: string[];
  writingDrafts: WritingDraftRecord[];
  interviewHistory: InterviewRecord[];
  studySessions: StudySessionRecord[];
  bookmarkedVacancyIds: string[];
  vacancyReminders: VacancyReminderItem[];
  libraryDocs: LibraryDocRecord[];
  searchHistory: string[];
  chatConversations: ChatConversationRecord[];
  activeConversationId: string;
  userName: string;
  userEmail: string;
  preferredTrack: string;
  notificationsEnabled: boolean;
  studyRemindersEnabled: boolean;
  privacyAnalyticsOptIn: boolean;
}

const getSystemDarkPreference = (): boolean => {
  try {
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false;
  } catch {
    return false;
  }
};

const defaultState = (): PersistedState => {
  const initialConv = createInitialDemoConversation();
  return {
    isDark: getSystemDarkPreference(),
    lang: 'en',
    isDemoPro: false,
    dailyGoalMinutes: 60,
    completedChapters: [],
    completedTopics: [],
    bookmarkedChapters: [],
    bookmarkedResourceIds: [],
    visitedChapters: [],
    notes: [],
    revisions: [],
    reminders: [],
    studyPlanTasks: [],
    activeAttempt: null,
    testHistory: [],
    bookmarkedQuestionIds: [],
    loksewaCompletedLessons: [],
    writingDrafts: [],
    interviewHistory: [],
    studySessions: [],
    bookmarkedVacancyIds: [],
    vacancyReminders: [],
    libraryDocs: [],
    searchHistory: [],
    chatConversations: [initialConv],
    activeConversationId: initialConv.id,
    userName: '',
    userEmail: '',
    preferredTrack: '',
    notificationsEnabled: true,
    studyRemindersEnabled: true,
    privacyAnalyticsOptIn: false,
  };
};

const asArray = <T,>(value: unknown, fallback: T[]): T[] => (Array.isArray(value) ? (value as T[]) : fallback);

const sanitizePersistedState = (parsed: unknown): PersistedState => {
  const base = defaultState();
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return base;
  const p = parsed as Record<string, unknown>;
  const conversations = asArray<ChatConversationRecord>(p.chatConversations, base.chatConversations).filter(
    (c) => c && typeof c.id === 'string' && Array.isArray(c.messages)
  );
  const safeConversations = conversations.length > 0 ? conversations : base.chatConversations;
  const activeConversationId =
    typeof p.activeConversationId === 'string' && safeConversations.some((c) => c.id === p.activeConversationId)
      ? p.activeConversationId
      : safeConversations[0].id;
  const activeAttempt =
    p.activeAttempt && typeof p.activeAttempt === 'object' && !Array.isArray(p.activeAttempt)
      ? (p.activeAttempt as ActiveMockAttempt)
      : null;

  return {
    isDark: typeof p.isDark === 'boolean' ? p.isDark : base.isDark,
    lang: p.lang === 'ne' || p.lang === 'en' ? p.lang : base.lang,
    isDemoPro: typeof p.isDemoPro === 'boolean' ? p.isDemoPro : base.isDemoPro,
    dailyGoalMinutes:
      typeof p.dailyGoalMinutes === 'number' && Number.isFinite(p.dailyGoalMinutes) && p.dailyGoalMinutes > 0
        ? p.dailyGoalMinutes
        : base.dailyGoalMinutes,
    completedChapters: asArray<string>(p.completedChapters, base.completedChapters),
    completedTopics: asArray<string>(p.completedTopics, base.completedTopics),
    bookmarkedChapters: asArray<string>(p.bookmarkedChapters, base.bookmarkedChapters),
    bookmarkedResourceIds: asArray<string>(p.bookmarkedResourceIds, base.bookmarkedResourceIds),
    visitedChapters: asArray<string>(p.visitedChapters, base.visitedChapters),
    notes: asArray<StudyNoteRecord>(p.notes, base.notes),
    revisions: asArray<RevisionRecord>(p.revisions, base.revisions),
    reminders: asArray<ReminderRecord>(p.reminders, base.reminders),
    studyPlanTasks: asArray<StudyPlanTaskRecord>(p.studyPlanTasks, base.studyPlanTasks),
    activeAttempt,
    testHistory: asArray<TestHistoryRecord>(p.testHistory, base.testHistory),
    bookmarkedQuestionIds: asArray<string>(p.bookmarkedQuestionIds, base.bookmarkedQuestionIds),
    loksewaCompletedLessons: asArray<string>(p.loksewaCompletedLessons, base.loksewaCompletedLessons),
    writingDrafts: asArray<WritingDraftRecord>(p.writingDrafts, base.writingDrafts),
    interviewHistory: asArray<InterviewRecord>(p.interviewHistory, base.interviewHistory),
    studySessions: asArray<StudySessionRecord>(p.studySessions, base.studySessions),
    bookmarkedVacancyIds: asArray<string>(p.bookmarkedVacancyIds, base.bookmarkedVacancyIds),
    vacancyReminders: asArray<VacancyReminderItem>(p.vacancyReminders, base.vacancyReminders),
    libraryDocs: asArray<LibraryDocRecord>(p.libraryDocs, base.libraryDocs),
    searchHistory: asArray<string>(p.searchHistory, base.searchHistory),
    chatConversations: safeConversations,
    activeConversationId,
    userName: typeof p.userName === 'string' ? p.userName : base.userName,
    userEmail: typeof p.userEmail === 'string' ? p.userEmail : base.userEmail,
    preferredTrack: typeof p.preferredTrack === 'string' ? p.preferredTrack : base.preferredTrack,
    notificationsEnabled: typeof p.notificationsEnabled === 'boolean' ? p.notificationsEnabled : base.notificationsEnabled,
    studyRemindersEnabled: typeof p.studyRemindersEnabled === 'boolean' ? p.studyRemindersEnabled : base.studyRemindersEnabled,
    privacyAnalyticsOptIn: typeof p.privacyAnalyticsOptIn === 'boolean' ? p.privacyAnalyticsOptIn : base.privacyAnalyticsOptIn,
  };
};

const MODULE_META: Record<
  ExamModuleId,
  { titleEn: string; titleNe: string; defaultSubject: string; defaultMockCat: QuestionCategoryId }
> = {
  loksewa: { titleEn: 'Loksewa Sewa', titleNe: 'लोकसेवा सेवा', defaultSubject: 'loksewa_prep', defaultMockCat: 'loksewa' },
  banking: { titleEn: 'Banking Sewa', titleNe: 'बैंकिङ सेवा', defaultSubject: 'banking', defaultMockCat: 'banking' },
  shikshak: { titleEn: 'Shikshak Sewa (TSC)', titleNe: 'शिक्षक सेवा (TSC)', defaultSubject: 'education', defaultMockCat: 'shikshak' },
  nepal_police: { titleEn: 'Nepal Police', titleNe: 'नेपाल प्रहरी', defaultSubject: 'security_forces', defaultMockCat: 'nepal_police' },
  apf: { titleEn: 'Armed Police Force (APF)', titleNe: 'सशस्त्र प्रहरी बल (APF)', defaultSubject: 'security_forces', defaultMockCat: 'armed_police_force' },
  nepal_army: { titleEn: 'Nepal Army', titleNe: 'नेपाली सेना', defaultSubject: 'security_forces', defaultMockCat: 'nepal_army' },
};

const detectProvider = (u: FirebaseUser): 'google' | 'password' | 'phone' | 'other' => {
  const pid = u.providerData[0]?.providerId || '';
  if (pid.includes('google')) return 'google';
  if (pid.includes('phone')) return 'phone';
  if (pid.includes('password')) return 'password';
  return 'other';
};

export default function App() {
  const [state, setState] = useState<PersistedState>(() => {
    try {
      const raw =
        window.localStorage.getItem(STORE_KEY) ??
        LEGACY_KEYS.map((k) => window.localStorage.getItem(k)).find(Boolean);
      if (raw) return sanitizePersistedState(JSON.parse(raw));
    } catch {
      // Ignore storage errors
    }
    return defaultState();
  });

  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<RouteTab>('home');
  const [moduleSubTab, setModuleSubTab] = useState<ModuleSubTab>('resources');
  const [librarySubTab, setLibrarySubTab] = useState<LibrarySubTab>('cloud_pdfs');
  const [mockInitialCat, setMockInitialCat] = useState<QuestionCategoryId | null>(null);
  const [autoLaunchDaily, setAutoLaunchDaily] = useState(false);
  const [learnInitialSubject, setLearnInitialSubject] = useState<string | null>(null);
  const [libraryInitialDocId, setLibraryInitialDocId] = useState<string | null>(null);
  const [blobUrls, setBlobUrls] = useState<Record<string, string>>({});
  const [introStep, setIntroStep] = useState<IntroStep>('none');
  const [notifOpen, setNotifOpen] = useState(false);

  // Live Firestore public feeds
  const [liveVacancies, setLiveVacancies] = useState<CloudVacancyRecord[]>([]);
  const [liveAnnouncements, setLiveAnnouncements] = useState<AdminAnnouncementRecord[]>([]);
  const [cloudRefreshTick, setCloudRefreshTick] = useState(0);

  // Screenshot system state
  const appCaptureRef = useRef<HTMLDivElement | null>(null);
  const [shotModalOpen, setShotModalOpen] = useState(false);
  const [shotCapturing, setShotCapturing] = useState(false);
  const [shotResult, setShotResult] = useState<CaptureResult | null>(null);
  const [shotError, setShotError] = useState<string | null>(null);

  const isNe = state.lang === 'ne';
  const isAdmin = isVerifiedAdminUser(authUser);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3500);
  }, []);

  // Boot Firestore connection check & Auth state listener
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Load public Firestore vacancies & announcements (one-time bounded reads)
  const loadPublicCloudData = useCallback(async () => {
    try {
      const [vSnap, aSnap] = await Promise.all([
        getDocs(query(collection(db, 'vacancies'), orderBy('createdAt', 'desc'), limit(30))),
        getDocs(query(collection(db, 'adminAnnouncements'), orderBy('createdAt', 'desc'), limit(20))),
      ]);
      setLiveVacancies(
        vSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CloudVacancyRecord, 'id' | 'createdAt'>),
          createdAt: String(d.data().createdAt?.toDate?.()?.toISOString?.() || ''),
        }))
      );
      setLiveAnnouncements(
        aSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AdminAnnouncementRecord, 'id' | 'createdAt'>),
          createdAt: String(d.data().createdAt?.toDate?.()?.toISOString?.() || ''),
        }))
      );
    } catch {
      // Public collections may be empty initially
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    void loadPublicCloudData();
  }, [authReady, cloudRefreshTick, loadPublicCloudData]);

  // Load & bootstrap private user profile, progress, and study planner from Firestore when signed in
  useEffect(() => {
    if (!authReady || !authUser) return;
    let cancelled = false;

    const syncUserOnLogin = async () => {
      try {
        const userRef = doc(db, 'users', authUser.uid);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            uid: authUser.uid,
            displayName: (authUser.displayName || state.userName || 'NepalOne Student').slice(0, 100),
            email: (authUser.email || '').slice(0, 160),
            phoneNumber: (authUser.phoneNumber || '').slice(0, 24),
            photoURL: (authUser.photoURL || '').slice(0, 500),
            provider: detectProvider(authUser),
            preferredTrack: state.preferredTrack.slice(0, 80),
            dailyGoalMinutes: Math.min(720, Math.max(10, Math.round(state.dailyGoalMinutes || 60))),
            lang: state.lang,
            role: 'user',
            notificationsEnabled: state.notificationsEnabled,
            studyRemindersEnabled: state.studyRemindersEnabled,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else if (!cancelled) {
          const d = userSnap.data();
          setState((prev) => ({
            ...prev,
            userName: typeof d.displayName === 'string' ? d.displayName : prev.userName,
            userEmail: typeof d.email === 'string' ? d.email : prev.userEmail,
            preferredTrack: typeof d.preferredTrack === 'string' ? d.preferredTrack : prev.preferredTrack,
            dailyGoalMinutes: typeof d.dailyGoalMinutes === 'number' ? d.dailyGoalMinutes : prev.dailyGoalMinutes,
          }));
        }

        const progSnap = await getDoc(doc(db, 'users', authUser.uid, 'progress', 'state'));
        if (progSnap.exists() && !cancelled) {
          const pd = progSnap.data();
          const mergeArr = (a: string[], b: unknown) =>
            Array.from(new Set([...a, ...(Array.isArray(b) ? (b as string[]) : [])]));
          setState((prev) => ({
            ...prev,
            completedChapters: mergeArr(prev.completedChapters, pd.completedChapters),
            completedTopics: mergeArr(prev.completedTopics, pd.completedTopics),
            bookmarkedChapters: mergeArr(prev.bookmarkedChapters, pd.bookmarkedChapters),
            bookmarkedResourceIds: mergeArr(prev.bookmarkedResourceIds, pd.bookmarkedResourceIds),
            bookmarkedQuestionIds: mergeArr(prev.bookmarkedQuestionIds, pd.bookmarkedQuestionIds),
            bookmarkedVacancyIds: mergeArr(prev.bookmarkedVacancyIds, pd.bookmarkedVacancyIds),
          }));
        }

        const planSnap = await getDocs(
          query(collection(db, 'users', authUser.uid, 'studyPlan'), limit(100))
        );
        if (!planSnap.empty && !cancelled) {
          const remoteTasks: StudyPlanTaskRecord[] = planSnap.docs.map((d) => ({
            id: d.id,
            ownerId: authUser.uid,
            title: String(d.data().title || ''),
            moduleId: (d.data().moduleId || 'loksewa') as StudyPlanTaskRecord['moduleId'],
            targetDate: String(d.data().targetDate || ''),
            durationMinutes: Number(d.data().durationMinutes || 30),
            priority: (d.data().priority || 'medium') as StudyPlanTaskRecord['priority'],
            completed: Boolean(d.data().completed),
            notes: typeof d.data().notes === 'string' ? d.data().notes : '',
          }));
          setState((prev) => ({ ...prev, studyPlanTasks: remoteTasks }));
        }
      } catch (err) {
        console.warn('Cloud sync warning:', err);
      }
    };

    void syncUserOnLogin();
    return () => {
      cancelled = true;
    };
    // Intentionally keyed on authReady + authUser?.uid only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, authUser?.uid]);

  // Debounced sync of progress & bookmarks to Firestore when signed in
  useEffect(() => {
    if (!authReady || !authUser) return;
    const timer = window.setTimeout(async () => {
      try {
        await setDoc(doc(db, 'users', authUser.uid, 'progress', 'state'), {
          ownerId: authUser.uid,
          completedChapters: state.completedChapters.slice(0, 300),
          completedTopics: state.completedTopics.slice(0, 500),
          bookmarkedChapters: state.bookmarkedChapters.slice(0, 300),
          bookmarkedResourceIds: state.bookmarkedResourceIds.slice(0, 200),
          bookmarkedQuestionIds: state.bookmarkedQuestionIds.slice(0, 500),
          bookmarkedVacancyIds: state.bookmarkedVacancyIds.slice(0, 200),
          visitedChapters: state.visitedChapters.slice(0, 200),
          loksewaCompletedLessons: state.loksewaCompletedLessons.slice(0, 200),
          testsCompleted: state.testHistory.length,
          totalScorePoints: state.testHistory.reduce((s, r) => s + Math.max(0, Math.round(r.score)), 0),
          studyMinutesLogged: state.revisions.reduce((s, r) => s + Math.max(0, Math.round(r.minutes)), 0),
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Non-fatal background sync error
      }
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [
    authReady,
    authUser,
    state.completedChapters,
    state.completedTopics,
    state.bookmarkedChapters,
    state.bookmarkedResourceIds,
    state.bookmarkedQuestionIds,
    state.bookmarkedVacancyIds,
    state.visitedChapters,
    state.loksewaCompletedLessons,
    state.testHistory,
    state.revisions,
  ]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.isDark);
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  useEffect(() => {
    if (introStep !== 'splash') return;
    const timer = window.setTimeout(() => setIntroStep('onboarding'), 1000);
    return () => window.clearTimeout(timer);
  }, [introStep]);

  const handleTriggerScreenshot = async (fullPage = false) => {
    setNotifOpen(false);
    setShotModalOpen(true);
    setShotCapturing(true);
    setShotError(null);
    // Allow modal backdrop exclusion and layout settle
    await new Promise((r) => window.setTimeout(r, 80));
    try {
      const target = appCaptureRef.current || document.body;
      const result = await captureElementScreenshot(target, activeTab, fullPage);
      setShotResult(result);
    } catch (err) {
      setShotError(err instanceof Error ? err.message : 'Unable to capture screen.');
    } finally {
      setShotCapturing(false);
    }
  };

  const attachBlobUrl = (docId: string, file: File) => {
    const nextUrl = URL.createObjectURL(file);
    setBlobUrls((prev) => {
      if (prev[docId]) URL.revokeObjectURL(prev[docId]);
      return { ...prev, [docId]: nextUrl };
    });
  };

  const toggleInArray = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  const openModule = (mod: MainModuleId) => {
    setNotifOpen(false);
    if (mod === 'library') {
      setActiveTab('library');
      return;
    }
    setLearnInitialSubject(MODULE_META[mod].defaultSubject);
    setModuleSubTab('resources');
    setActiveTab(mod);
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showToast('Signed out securely.');
      if (activeTab === 'admin') setActiveTab('home');
    } catch {
      showToast('Sign-out failed. Please retry.');
    }
  };

  const handleAddStudyPlanTask = async (task: Omit<StudyPlanTaskRecord, 'id'>) => {
    const tempId = `task_${Date.now()}`;
    const optimistic: StudyPlanTaskRecord = { ...task, id: tempId, ownerId: authUser?.uid };
    setState((prev) => ({ ...prev, studyPlanTasks: [optimistic, ...prev.studyPlanTasks] }));
    if (authUser) {
      try {
        const ref = await addDoc(collection(db, 'users', authUser.uid, 'studyPlan'), {
          ownerId: authUser.uid,
          title: task.title,
          moduleId: task.moduleId,
          targetDate: task.targetDate,
          durationMinutes: task.durationMinutes,
          priority: task.priority,
          completed: task.completed,
          notes: task.notes || '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setState((prev) => ({
          ...prev,
          studyPlanTasks: prev.studyPlanTasks.map((t) => (t.id === tempId ? { ...t, id: ref.id } : t)),
        }));
        showToast('Task saved to your private study planner.');
      } catch {
        showToast('Saved locally (cloud sync pending).');
      }
    }
  };

  const handleToggleStudyPlanTask = async (id: string) => {
    const target = state.studyPlanTasks.find((t) => t.id === id);
    if (!target) return;
    const nextDone = !target.completed;
    setState((prev) => ({
      ...prev,
      studyPlanTasks: prev.studyPlanTasks.map((t) => (t.id === id ? { ...t, completed: nextDone } : t)),
    }));
    if (authUser && !id.startsWith('task_')) {
      try {
        await updateDoc(doc(db, 'users', authUser.uid, 'studyPlan', id), {
          completed: nextDone,
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Ignore non-fatal sync error
      }
    }
  };

  const handleDeleteStudyPlanTask = async (id: string) => {
    setState((prev) => ({
      ...prev,
      studyPlanTasks: prev.studyPlanTasks.filter((t) => t.id !== id),
    }));
    if (authUser && !id.startsWith('task_')) {
      try {
        await deleteDoc(doc(db, 'users', authUser.uid, 'studyPlan', id));
      } catch {
        // Ignore
      }
    }
  };

  const totalBookmarks =
    state.bookmarkedChapters.length +
    state.bookmarkedQuestionIds.length +
    state.bookmarkedVacancyIds.length +
    state.bookmarkedResourceIds.length;

  const notificationItems = [
    ...liveAnnouncements.map((a) => ({
      id: `ann_${a.id}`,
      title: isNe && a.titleNe ? a.titleNe : a.titleEn,
      sub: a.bodyEn,
    })),
    ...(state.studyRemindersEnabled
      ? [{ id: 'daily_quiz', title: isNe ? 'आजको दैनिक क्विज तयार छ' : "Today's Daily Quiz is ready", sub: '10 GK + 10 IQ bilingual questions' }]
      : []),
    ...state.reminders.map((r) => ({ id: `rem_${r.id}`, title: r.title, sub: r.date })),
    ...state.vacancyReminders.map((v) => ({ id: `vr_${v.vacancyId}`, title: v.title, sub: v.remindDate })),
  ];

  if (introStep === 'splash') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-[#071A36] to-[#1646A0] text-white p-6">
        <div className="w-20 h-20 rounded-2xl bg-[#D4AF37] text-[#071A36] flex items-center justify-center text-3xl font-bold mb-5 shadow-xl">
          N1
        </div>
        <h1 className="text-4xl font-bold tracking-tight">NepalOne</h1>
        <p className="text-sm text-white/80 mt-2">One Platform. Endless Possibilities.</p>
      </div>
    );
  }

  if (introStep === 'onboarding') {
    return (
      <div className="min-h-screen bg-[#F6F8FB] dark:bg-[#050E1D] text-[#071A36] dark:text-white flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-2xl p-8 space-y-6">
          <div className="space-y-2">
            <h1 className={`text-3xl font-bold ${isNe ? 'font-ne' : ''}`}>
              {isNe ? 'नेपालवन' : 'NepalOne'}
            </h1>
            <p className="text-sm font-medium text-[#1646A0] dark:text-[#D4AF37]">
              {isNe ? 'एउटै प्लेटफर्म। अनन्त सम्भावनाहरू।' : 'One Platform. Endless Possibilities.'}
            </p>
            <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC] leading-relaxed">
              Loksewa Sewa, Banking Sewa, Shikshak Sewa, Nepal Police, Armed Police Force (APF), Nepal Army, and Digital Library with 2,300+ GK & IQ questions, AI tutor, and cloud study sync.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(['en', 'ne'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setState((prev) => ({ ...prev, lang: l }))}
                className={`py-2.5 text-sm font-medium rounded-lg border cursor-pointer ${
                  state.lang === l
                    ? 'bg-[#1646A0] dark:bg-[#D4AF37] border-transparent text-white dark:text-[#071A36]'
                    : 'border-[#D1DAE8] dark:border-[#1E3A63]'
                }`}
              >
                {l === 'en' ? 'English' : 'नेपाली'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setIntroStep('none')}
            className="w-full py-3 rounded-lg bg-[#071A36] dark:bg-[#D4AF37] text-white dark:text-[#071A36] text-sm font-semibold cursor-pointer"
          >
            {isNe ? 'सुरु गर्नुहोस्' : 'Get Started'}
          </button>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: RouteTab; labelEn: string; labelNe: string }> = [
    { id: 'home', labelEn: 'Home', labelNe: 'गृहपृष्ठ' },
    { id: 'loksewa', labelEn: 'Loksewa', labelNe: 'लोकसेवा' },
    { id: 'banking', labelEn: 'Banking', labelNe: 'बैंकिङ' },
    { id: 'shikshak', labelEn: 'Shikshak', labelNe: 'शिक्षक' },
    { id: 'nepal_police', labelEn: 'Police', labelNe: 'प्रहरी' },
    { id: 'apf', labelEn: 'APF', labelNe: 'APF' },
    { id: 'nepal_army', labelEn: 'Army', labelNe: 'सेना' },
    { id: 'library', labelEn: 'Library', labelNe: 'पुस्तकालय' },
    { id: 'tests', labelEn: 'Tests', labelNe: 'टेस्ट' },
    { id: 'vacancy', labelEn: 'Vacancy', labelNe: 'विज्ञापन' },
    { id: 'planner', labelEn: 'Planner', labelNe: 'योजना' },
    ...(isAdmin ? [{ id: 'admin' as RouteTab, labelEn: 'Admin', labelNe: 'व्यवस्थापक' }] : []),
  ];

  const isExamModuleTab =
    activeTab === 'loksewa' ||
    activeTab === 'banking' ||
    activeTab === 'shikshak' ||
    activeTab === 'nepal_police' ||
    activeTab === 'apf' ||
    activeTab === 'nepal_army';

  return (
    <div
      ref={appCaptureRef}
      className="min-h-screen flex flex-col bg-[#F6F8FB] dark:bg-[#050E1D] text-[#071A36] dark:text-[#F1F5F9] transition-colors"
    >
      <header className="sticky top-0 z-30 border-b border-[#D1DAE8] dark:border-[#1E3A63] bg-white/95 dark:bg-[#071A36]/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveTab('home');
              setNotifOpen(false);
            }}
            className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-[#071A36] dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="w-7 h-7 rounded-lg bg-[#071A36] dark:bg-[#D4AF37] text-[#D4AF37] dark:text-[#071A36] flex items-center justify-center text-xs font-extrabold">
              N1
            </span>
            <span className="hidden sm:inline">NepalOne</span>
          </button>

          <nav aria-label="Primary navigation" className="flex items-center gap-3 overflow-x-auto no-scrollbar">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    if (
                      item.id === 'loksewa' ||
                      item.id === 'banking' ||
                      item.id === 'shikshak' ||
                      item.id === 'nepal_police' ||
                      item.id === 'apf' ||
                      item.id === 'nepal_army'
                    ) {
                      openModule(item.id);
                      return;
                    }
                    if (item.id === 'tests') {
                      setMockInitialCat(null);
                      setAutoLaunchDaily(false);
                    }
                    setActiveTab(item.id);
                  }}
                  className={`text-xs font-medium py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#1646A0] dark:border-[#D4AF37] text-[#071A36] dark:text-white'
                      : 'border-transparent text-[#4A5D7A] dark:text-[#9FB2CC] hover:text-[#071A36] dark:hover:text-white'
                  } ${isNe ? 'font-ne' : ''}`}
                >
                  {isNe ? item.labelNe : item.labelEn}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 shrink-0 relative" data-screenshot-ignore="true">
            <button
              type="button"
              onClick={() => void handleTriggerScreenshot(false)}
              aria-label="Take Screenshot"
              title="Take Screenshot"
              className="p-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] text-[#1646A0] dark:text-[#D4AF37] hover:bg-[#EAF0F8] dark:hover:bg-[#132948] cursor-pointer"
            >
              <Camera className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setNotifOpen(false);
                setActiveTab('search');
              }}
              aria-label="Smart Search"
              className="p-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] text-[#071A36] dark:text-white hover:bg-[#EAF0F8] dark:hover:bg-[#132948] cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setNotifOpen(false);
                setActiveTab('assistant');
              }}
              aria-label="AI Study Assistant"
              className="hidden md:inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] text-[#1646A0] dark:text-[#D4AF37] hover:bg-[#EAF0F8] dark:hover:bg-[#132948] cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">AI</span>
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Notifications"
              className="relative p-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] text-[#071A36] dark:text-white hover:bg-[#EAF0F8] dark:hover:bg-[#132948] cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {state.notificationsEnabled && notificationItems.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#D4AF37]" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-72 rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] shadow-xl p-4 space-y-3 z-40">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#071A36] dark:text-white">
                    {isNe ? 'सूचनाहरू' : 'Notifications'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-[11px] text-[#1646A0] dark:text-[#D4AF37] hover:underline cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                {!state.notificationsEnabled ? (
                  <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Notifications are turned off in Settings.</p>
                ) : notificationItems.length === 0 ? (
                  <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">No active reminders.</p>
                ) : (
                  <div className="divide-y divide-[#E2E8F0] dark:divide-[#152B4A] max-h-60 overflow-y-auto">
                    {notificationItems.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          if (n.id === 'daily_quiz') {
                            setAutoLaunchDaily(true);
                            setActiveTab('tests');
                          } else if (n.id.startsWith('vr_')) {
                            setActiveTab('vacancy');
                          } else {
                            setActiveTab('home');
                          }
                        }}
                        className="w-full text-left py-2 space-y-0.5 hover:opacity-80 cursor-pointer"
                      >
                        <p className="text-xs font-semibold text-[#071A36] dark:text-white">{n.title}</p>
                        <p className="text-[11px] text-[#4A5D7A] dark:text-[#9FB2CC]">{n.sub}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setState((prev) => ({ ...prev, lang: prev.lang === 'en' ? 'ne' : 'en' }))}
              aria-label="Toggle language"
              className="hidden sm:inline-flex px-2 py-2 text-xs font-semibold rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] text-[#071A36] dark:text-white hover:bg-[#EAF0F8] dark:hover:bg-[#132948] cursor-pointer"
            >
              {isNe ? 'EN' : 'ने'}
            </button>

            <button
              type="button"
              onClick={() => setState((prev) => ({ ...prev, isDark: !prev.isDark }))}
              aria-label="Toggle theme"
              className="p-2 rounded-lg bg-[#071A36] hover:bg-[#0D264C] dark:bg-[#D4AF37] dark:hover:bg-[#E2C35D] text-white dark:text-[#071A36] cursor-pointer"
            >
              {state.isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {authUser ? (
              <button
                type="button"
                onClick={() => {
                  setNotifOpen(false);
                  setActiveTab('profile');
                }}
                aria-label="Account & Profile"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] text-xs font-semibold cursor-pointer"
              >
                {isAdmin ? <ShieldCheck className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80]" /> : <User className="w-4 h-4" />}
                <span className="hidden xl:inline max-w-[90px] truncate">
                  {authUser.displayName?.split(' ')[0] || 'Account'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                aria-label="Sign In"
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-[#1646A0] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Inline Toast Feedback */}
      {toast && (
        <div
          data-screenshot-ignore="true"
          className="fixed bottom-4 right-4 z-50 rounded-xl bg-[#071A36] dark:bg-[#D4AF37] text-white dark:text-[#071A36] px-4 py-2.5 text-xs font-semibold shadow-xl"
        >
          {toast}
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        {activeTab === 'home' && (
          <HomeDashboardView
            lang={state.lang}
            isDark={state.isDark}
            completedChapters={state.completedChapters}
            visitedChapters={state.visitedChapters}
            bookmarkedTotal={totalBookmarks}
            testsCompleted={state.testHistory.length}
            revisions={state.revisions}
            reminders={state.reminders}
            onOpenModule={openModule}
            onStartDailyQuiz={() => {
              setAutoLaunchDaily(true);
              setActiveTab('tests');
            }}
            onOpenPractice={(cat) => {
              setAutoLaunchDaily(false);
              setMockInitialCat(cat);
              setActiveTab('tests');
            }}
            onOpenAnalytics={() => setActiveTab('analytics')}
            onOpenSearch={() => setActiveTab('search')}
            onOpenAssistant={() => setActiveTab('assistant')}
            onOpenVacancy={() => setActiveTab('vacancy')}
            onAddReminder={(title, date) =>
              setState((prev) => ({
                ...prev,
                reminders: [{ id: String(Date.now()), title, date }, ...prev.reminders],
              }))
            }
            onDeleteReminder={(id) =>
              setState((prev) => ({
                ...prev,
                reminders: prev.reminders.filter((r) => r.id !== id),
              }))
            }
            onReplayIntro={() => setIntroStep('splash')}
          />
        )}

        {isExamModuleTab && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#D1DAE8] dark:border-[#1E3A63] pb-5">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#1646A0] dark:text-[#D4AF37]">
                  NepalOne Main Module
                </p>
                <h1 className={`text-3xl font-bold tracking-tight text-[#071A36] dark:text-white ${isNe ? 'font-ne' : ''}`}>
                  {isNe ? MODULE_META[activeTab].titleNe : MODULE_META[activeTab].titleEn}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F] w-fit">
                <button
                  type="button"
                  onClick={() => setModuleSubTab('resources')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                    moduleSubTab === 'resources'
                      ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                      : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
                  }`}
                >
                  Syllabus, Notes & Papers
                </button>
                <button
                  type="button"
                  onClick={() => setModuleSubTab('chapters')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                    moduleSubTab === 'chapters'
                      ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                      : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
                  }`}
                >
                  Subjects & Chapters
                </button>
                {activeTab === 'loksewa' && (
                  <button
                    type="button"
                    onClick={() => setModuleSubTab('papers_desk')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                      moduleSubTab === 'papers_desk'
                        ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                        : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
                    }`}
                  >
                    Written & Interview Desk
                  </button>
                )}
              </div>
            </div>

            {moduleSubTab === 'resources' && (
              <StudyResourcesView
                key={`res_${activeTab}`}
                lang={state.lang}
                moduleFilter={activeTab}
                bookmarkedResourceIds={state.bookmarkedResourceIds}
                onToggleBookmark={(id) =>
                  setState((prev) => ({
                    ...prev,
                    bookmarkedResourceIds: toggleInArray(prev.bookmarkedResourceIds, id),
                  }))
                }
                onOpenMockCategory={(m) => {
                  setAutoLaunchDaily(false);
                  setMockInitialCat(MODULE_META[m].defaultMockCat);
                  setActiveTab('tests');
                }}
              />
            )}

            {moduleSubTab === 'chapters' && (
              <CurriculumView
                key={`cur_${activeTab}_${learnInitialSubject || 'all'}`}
                lang={state.lang}
                completedChapters={state.completedChapters}
                completedTopics={state.completedTopics}
                bookmarkedChapters={state.bookmarkedChapters}
                visitedChapters={state.visitedChapters}
                notes={state.notes}
                revisions={state.revisions}
                initialSubjectId={learnInitialSubject || MODULE_META[activeTab].defaultSubject}
                onToggleChapterComplete={(chapterId) =>
                  setState((prev) => ({
                    ...prev,
                    completedChapters: toggleInArray(prev.completedChapters, chapterId),
                  }))
                }
                onToggleTopicComplete={(topicId) =>
                  setState((prev) => ({
                    ...prev,
                    completedTopics: toggleInArray(prev.completedTopics, topicId),
                  }))
                }
                onToggleBookmark={(chapterId) =>
                  setState((prev) => ({
                    ...prev,
                    bookmarkedChapters: toggleInArray(prev.bookmarkedChapters, chapterId),
                  }))
                }
                onVisitChapter={(chapterId) =>
                  setState((prev) => ({
                    ...prev,
                    visitedChapters: [chapterId, ...prev.visitedChapters.filter((id) => id !== chapterId)],
                  }))
                }
                onAddNote={(chapterId, title, body) =>
                  setState((prev) => ({
                    ...prev,
                    notes: [
                      { id: String(Date.now()), chapterId, title, body, createdAt: new Date().toLocaleDateString() },
                      ...prev.notes,
                    ],
                  }))
                }
                onLogRevision={(chapterId, summary, minutes) =>
                  setState((prev) => ({
                    ...prev,
                    revisions: [
                      { id: String(Date.now()), chapterId, summary, minutes, date: new Date().toLocaleDateString() },
                      ...prev.revisions,
                    ],
                  }))
                }
              />
            )}

            {moduleSubTab === 'papers_desk' && activeTab === 'loksewa' && (
              <LoksewaView
                lang={state.lang}
                completedLessons={state.loksewaCompletedLessons}
                writingDrafts={state.writingDrafts}
                interviewHistory={state.interviewHistory}
                onToggleLesson={(lessonId) =>
                  setState((prev) => ({
                    ...prev,
                    loksewaCompletedLessons: toggleInArray(prev.loksewaCompletedLessons, lessonId),
                  }))
                }
                onSaveDraft={(draft) =>
                  setState((prev) => ({ ...prev, writingDrafts: [draft, ...prev.writingDrafts] }))
                }
                onSaveInterview={(entry) =>
                  setState((prev) => ({ ...prev, interviewHistory: [entry, ...prev.interviewHistory] }))
                }
                onLaunchFirstPaperMock={(cat) => {
                  setAutoLaunchDaily(false);
                  setMockInitialCat(cat);
                  setActiveTab('tests');
                }}
              />
            )}
          </div>
        )}

        {activeTab === 'tests' && (
          <MockTestView
            key={`${mockInitialCat || 'default'}_${autoLaunchDaily ? 'daily' : 'std'}`}
            lang={state.lang}
            isDemoPro={state.isDemoPro}
            onToggleDemoPro={() => setState((prev) => ({ ...prev, isDemoPro: !prev.isDemoPro }))}
            activeAttempt={state.activeAttempt}
            onChangeAttempt={(attempt) => setState((prev) => ({ ...prev, activeAttempt: attempt }))}
            history={state.testHistory}
            onRecordHistory={(record) =>
              setState((prev) => ({ ...prev, testHistory: [record, ...prev.testHistory] }))
            }
            bookmarkedQuestionIds={state.bookmarkedQuestionIds}
            onToggleBookmarkQuestion={(id) =>
              setState((prev) => ({
                ...prev,
                bookmarkedQuestionIds: toggleInArray(prev.bookmarkedQuestionIds, id),
              }))
            }
            initialCategory={mockInitialCat}
            autoLaunchDaily={autoLaunchDaily}
            onClearDailyFlag={() => setAutoLaunchDaily(false)}
          />
        )}

        {activeTab === 'library' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F] w-fit">
              <button
                type="button"
                onClick={() => setLibrarySubTab('cloud_pdfs')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                  librarySubTab === 'cloud_pdfs'
                    ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                    : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
                }`}
              >
                {isNe ? 'क्लाउड PDF (२/ब्याच)' : 'Cloud PDFs (2/Batch)'}
              </button>
              <button
                type="button"
                onClick={() => setLibrarySubTab('resources')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                  librarySubTab === 'resources'
                    ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                    : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
                }`}
              >
                {isNe ? 'नोट, पाठ्यक्रम र नमूना' : 'Notes, Syllabus & Papers'}
              </button>
              <button
                type="button"
                onClick={() => setLibrarySubTab('pdfs')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                  librarySubTab === 'pdfs'
                    ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                    : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
                }`}
              >
                {isNe ? 'मेरो स्थानीय PDF' : 'My Local PDFs'}
              </button>
            </div>

            {librarySubTab === 'cloud_pdfs' && (
              <CloudPdfLibrarySection
                lang={state.lang}
                authUser={authUser}
                onOpenAuth={() => setAuthModalOpen(true)}
                refreshSignal={cloudRefreshTick}
              />
            )}

            {librarySubTab === 'resources' && (
              <StudyResourcesView
                lang={state.lang}
                moduleFilter="all"
                bookmarkedResourceIds={state.bookmarkedResourceIds}
                onToggleBookmark={(id) =>
                  setState((prev) => ({
                    ...prev,
                    bookmarkedResourceIds: toggleInArray(prev.bookmarkedResourceIds, id),
                  }))
                }
                onOpenMockCategory={(m) => {
                  setAutoLaunchDaily(false);
                  setMockInitialCat(MODULE_META[m].defaultMockCat);
                  setActiveTab('tests');
                }}
              />
            )}

            {librarySubTab === 'pdfs' && (
              <LibraryView
                key={libraryInitialDocId || 'library'}
                lang={state.lang}
                documents={state.libraryDocs}
                initialDocId={libraryInitialDocId}
                blobUrls={blobUrls}
                onAddDocument={(docItem, file) => {
                  attachBlobUrl(docItem.id, file);
                  setState((prev) => ({ ...prev, libraryDocs: [docItem, ...prev.libraryDocs] }));
                }}
                onAttachFile={attachBlobUrl}
                onUpdateDocument={(docId, updater) =>
                  setState((prev) => ({
                    ...prev,
                    libraryDocs: prev.libraryDocs.map((d) => (d.id === docId ? updater(d) : d)),
                  }))
                }
                onDeleteDocument={(docId) => {
                  setBlobUrls((prev) => {
                    if (!prev[docId]) return prev;
                    URL.revokeObjectURL(prev[docId]);
                    const next = { ...prev };
                    delete next[docId];
                    return next;
                  });
                  setState((prev) => ({
                    ...prev,
                    libraryDocs: prev.libraryDocs.filter((d) => d.id !== docId),
                  }));
                }}
              />
            )}
          </div>
        )}

        {activeTab === 'planner' && (
          <StudyPlannerView
            lang={state.lang}
            isSignedIn={Boolean(authUser)}
            tasks={state.studyPlanTasks}
            onAddTask={(t) => void handleAddStudyPlanTask(t)}
            onToggleTask={(id) => void handleToggleStudyPlanTask(id)}
            onDeleteTask={(id) => void handleDeleteStudyPlanTask(id)}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        )}

        {activeTab === 'admin' && (
          <AdminDashboardView
            authUser={authUser}
            onOpenAuth={() => setAuthModalOpen(true)}
            onDataChanged={() => setCloudRefreshTick((c) => c + 1)}
          />
        )}

        {activeTab === 'search' && (
          <SmartSearchView
            lang={state.lang}
            documents={state.libraryDocs}
            notes={state.notes}
            searchHistory={state.searchHistory}
            onRecordSearch={(term) =>
              setState((prev) => ({
                ...prev,
                searchHistory: [
                  term,
                  ...prev.searchHistory.filter((item) => item.toLowerCase() !== term.toLowerCase()),
                ].slice(0, 12),
              }))
            }
            onClearHistory={() => setState((prev) => ({ ...prev, searchHistory: [] }))}
            onNavigateSubject={(subjectId) => {
              const target: ExamModuleId =
                subjectId === 'banking'
                  ? 'banking'
                  : subjectId === 'education'
                    ? 'shikshak'
                    : subjectId === 'security_forces'
                      ? 'nepal_police'
                      : 'loksewa';
              setLearnInitialSubject(subjectId);
              setModuleSubTab('chapters');
              setActiveTab(target);
            }}
            onNavigateChapter={(subjectId) => {
              const target: ExamModuleId =
                subjectId === 'banking'
                  ? 'banking'
                  : subjectId === 'education'
                    ? 'shikshak'
                    : subjectId === 'security_forces'
                      ? 'nepal_police'
                      : 'loksewa';
              setLearnInitialSubject(subjectId);
              setModuleSubTab('chapters');
              setActiveTab(target);
            }}
            onNavigateQuestionCategory={(category) => {
              setAutoLaunchDaily(false);
              setMockInitialCat(category);
              setActiveTab('tests');
            }}
            onNavigateLibraryDoc={(docId) => {
              setLibraryInitialDocId(docId);
              setLibrarySubTab('pdfs');
              setActiveTab('library');
            }}
            onNavigateVacancy={() => setActiveTab('vacancy')}
          />
        )}

        {activeTab === 'vacancy' && (
          <VacancyView
            lang={state.lang}
            liveVacancies={liveVacancies}
            bookmarkedIds={state.bookmarkedVacancyIds}
            reminders={state.vacancyReminders}
            onToggleBookmark={(id) =>
              setState((prev) => ({
                ...prev,
                bookmarkedVacancyIds: toggleInArray(prev.bookmarkedVacancyIds, id),
              }))
            }
            onToggleReminder={(item) =>
              setState((prev) => {
                const exists = prev.vacancyReminders.some((r) => r.vacancyId === item.id);
                return {
                  ...prev,
                  vacancyReminders: exists
                    ? prev.vacancyReminders.filter((r) => r.vacancyId !== item.id)
                    : [
                        { vacancyId: item.id, title: item.titleEn, remindDate: item.deadline || 'Reminder' },
                        ...prev.vacancyReminders,
                      ],
                };
              })
            }
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            isDemoPro={state.isDemoPro}
            onToggleDemoPro={() => setState((prev) => ({ ...prev, isDemoPro: !prev.isDemoPro }))}
            dailyGoalMinutes={state.dailyGoalMinutes}
            onChangeDailyGoal={(mins) => setState((prev) => ({ ...prev, dailyGoalMinutes: mins }))}
            studySessions={state.studySessions}
            onSaveSession={(session) =>
              setState((prev) => ({ ...prev, studySessions: [session, ...prev.studySessions] }))
            }
            completedChapters={state.completedChapters}
            completedTopics={state.completedTopics}
            revisions={state.revisions}
            testHistory={state.testHistory}
          />
        )}

        {activeTab === 'assistant' && (
          <AssistantView
            lang={state.lang}
            conversations={state.chatConversations}
            activeConversationId={state.activeConversationId}
            onSelectConversation={(id) => setState((prev) => ({ ...prev, activeConversationId: id }))}
            onNewConversation={() => {
              const newConv: ChatConversationRecord = {
                id: `conv_${Date.now()}`,
                title: 'New Study Chat',
                updatedAt: Date.now(),
                messages: [],
              };
              setState((prev) => ({
                ...prev,
                chatConversations: [newConv, ...prev.chatConversations],
                activeConversationId: newConv.id,
              }));
            }}
            onClearConversation={(id) =>
              setState((prev) => ({
                ...prev,
                chatConversations: prev.chatConversations.map((c) =>
                  c.id === id ? { ...c, messages: [], updatedAt: Date.now() } : c
                ),
              }))
            }
            onAppendMessages={(conversationId, newMessages, titleIfNew) =>
              setState((prev) => ({
                ...prev,
                chatConversations: prev.chatConversations
                  .map((c) =>
                    c.id === conversationId
                      ? {
                          ...c,
                          title: titleIfNew || c.title,
                          updatedAt: Date.now(),
                          messages: [...c.messages, ...newMessages],
                        }
                      : c
                  )
                  .sort((a, b) => b.updatedAt - a.updatedAt),
              }))
            }
          />
        )}

        {activeTab === 'profile' && (
          <ProfileSettingsView
            lang={state.lang}
            isDark={state.isDark}
            bookmarksCount={totalBookmarks}
            authUser={authUser}
            isAdmin={isAdmin}
            onOpenAuth={() => setAuthModalOpen(true)}
            onSignOut={() => void handleSignOut()}
            onOpenAdmin={() => setActiveTab('admin')}
            data={{
              userName: state.userName,
              userEmail: state.userEmail,
              preferredTrack: state.preferredTrack,
              dailyGoalMinutes: state.dailyGoalMinutes,
              isDemoPro: state.isDemoPro,
              notificationsEnabled: state.notificationsEnabled,
              studyRemindersEnabled: state.studyRemindersEnabled,
              privacyAnalyticsOptIn: state.privacyAnalyticsOptIn,
            }}
            onChangeLang={(lang) => setState((prev) => ({ ...prev, lang }))}
            onToggleDark={() => setState((prev) => ({ ...prev, isDark: !prev.isDark }))}
            onUpdate={(patch) => setState((prev) => ({ ...prev, ...patch }))}
          />
        )}
      </main>

      <footer className="border-t border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#071A36]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
          <span>NepalOne · One Platform. Endless Possibilities.</span>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button type="button" onClick={() => setActiveTab('planner')} className="inline-flex items-center gap-1 hover:underline cursor-pointer">
              <Calendar className="w-3.5 h-3.5" />
              <span>Study Planner</span>
            </button>
            <button type="button" onClick={() => setActiveTab('profile')} className="hover:underline cursor-pointer">
              Profile & Settings
            </button>
            <button type="button" onClick={() => setActiveTab('assistant')} className="hover:underline cursor-pointer">
              AI Study Assistant
            </button>
            <button type="button" onClick={() => setActiveTab('analytics')} className="hover:underline cursor-pointer">
              Analytics
            </button>
            <button type="button" onClick={() => setActiveTab('admin')} className="hover:underline cursor-pointer">
              Admin
            </button>
          </div>
        </div>
      </footer>

      <AuthModal
        open={authModalOpen}
        lang={state.lang}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(_u, message) => showToast(message)}
      />

      <ScreenshotModal
        open={shotModalOpen}
        capturing={shotCapturing}
        result={shotResult}
        error={shotError}
        onCaptureMode={(full) => void handleTriggerScreenshot(full)}
        onClose={() => setShotModalOpen(false)}
      />
    </div>
  );
}
