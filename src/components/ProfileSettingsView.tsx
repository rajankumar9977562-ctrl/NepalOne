import { useState } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import { Bell, Check, HelpCircle, Info, Shield, User } from 'lucide-react';
import type { AppLang } from '../types/app';
import { adPlacementRules, defaultAdManagementConfig } from '../data/adConfigData';

export interface ProfileSettingsData {
  userName: string;
  userEmail: string;
  preferredTrack: string;
  dailyGoalMinutes: number;
  isDemoPro: boolean;
  notificationsEnabled: boolean;
  studyRemindersEnabled: boolean;
  privacyAnalyticsOptIn: boolean;
}

interface ProfileSettingsViewProps {
  lang: AppLang;
  isDark: boolean;
  bookmarksCount: number;
  data: ProfileSettingsData;
  authUser?: FirebaseUser | null;
  isAdmin?: boolean;
  onOpenAuth?: () => void;
  onSignOut?: () => void;
  onOpenAdmin?: () => void;
  onChangeLang: (lang: AppLang) => void;
  onToggleDark: () => void;
  onUpdate: (patch: Partial<ProfileSettingsData>) => void;
}

const freePlanItems = [
  "Today's learning tasks",
  'One mock test per day',
  'Maximum 20 questions per test',
  'Maximum 20 bookmarks',
  'Basic analytics & 7-day study trend',
  'Vacancy Center access (always FREE)',
  'Basic study materials',
];

const proPlanItems = [
  'Unlimited mock tests',
  'Up to 100 questions per test',
  'Unlimited bookmarks',
  'Historical learning content',
  'Mock interview practice',
  'Full analytics & detailed study history',
  'Pro digital books (when available)',
];

const trackOptions = [
  '',
  'Loksewa Sewa',
  'Banking Sewa',
  'Shikshak Sewa (TSC)',
  'Security Services (Police / APF / Army)',
];

export function ProfileSettingsView({
  lang,
  isDark,
  bookmarksCount,
  data,
  authUser,
  isAdmin = false,
  onOpenAuth,
  onSignOut,
  onOpenAdmin,
  onChangeLang,
  onToggleDark,
  onUpdate,
}: ProfileSettingsViewProps) {
  const [subTab, setSubTab] = useState<'profile' | 'settings'>('profile');
  const [nameDraft, setNameDraft] = useState(data.userName);
  const [emailDraft, setEmailDraft] = useState(data.userEmail);
  const [savedToast, setSavedToast] = useState(false);
  const [showPaymentNotice, setShowPaymentNotice] = useState(false);

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#D1DAE8] dark:border-[#1E3A63] pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#1646A0] dark:text-[#D4AF37]">
            {data.isDemoPro ? 'Demo Pro Active' : 'Free Plan Active'} · Demo Membership – No Real Payment
          </p>
          <h1 className={`text-3xl font-bold tracking-tight text-[#071A36] dark:text-white ${lang === 'ne' ? 'font-ne' : ''}`}>
            {lang === 'ne' ? 'प्रोफाइल, सदस्यता र सेटिङहरू' : 'Profile, Membership & Settings'}
          </h1>
          <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC]">
            Manage local learning preferences, preview Demo Pro limits, and configure privacy and reminders. No personal data is invented or transmitted.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F] w-fit shrink-0">
          <button
            type="button"
            onClick={() => setSubTab('profile')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
              subTab === 'profile'
                ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
            }`}
          >
            Profile & Membership
          </button>
          <button
            type="button"
            onClick={() => setSubTab('settings')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
              subTab === 'settings'
                ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
            }`}
          >
            Settings
          </button>
        </div>
      </section>

      {subTab === 'profile' ? (
        <div className="space-y-8">
          {/* Honest Profile Card */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6 rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-6">
            <div className="md:col-span-2 flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#EAF0F8] dark:bg-[#152B4A] flex items-center justify-center text-[#1646A0] dark:text-[#D4AF37] shrink-0">
                <User className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-[#071A36] dark:text-white">
                  {authUser?.displayName || data.userName.trim() || 'Student Profile'}
                </h2>
                <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                  {authUser
                    ? (authUser.email || authUser.phoneNumber || 'Authenticated Account')
                    : (data.userEmail.trim() || 'Guest mode · Sign in to sync progress privately')}
                </p>
                <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] pt-1 tabular-nums">
                  Bookmarks saved: {bookmarksCount} · Daily Goal: {data.dailyGoalMinutes} min
                  {data.preferredTrack ? ` · Focus: ${data.preferredTrack}` : ''}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {authUser ? (
                    <>
                      <button
                        type="button"
                        onClick={onSignOut}
                        className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] text-[#DC2626] dark:text-[#F87171] cursor-pointer"
                      >
                        Sign Out
                      </button>
                      {isAdmin && onOpenAdmin && (
                        <button
                          type="button"
                          onClick={onOpenAdmin}
                          className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#071A36] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
                        >
                          Open Admin Dashboard
                        </button>
                      )}
                    </>
                  ) : (
                    onOpenAuth && (
                      <button
                        type="button"
                        onClick={onOpenAuth}
                        className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
                      >
                        Sign In / Register (Google · Email · Phone OTP)
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2 md:text-right">
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Active Membership</p>
              <p className="text-base font-bold text-[#071A36] dark:text-white">
                {data.isDemoPro ? 'Pro Plan (Demo)' : 'Free Plan'}
              </p>
              <p className="text-xs font-medium text-[#1646A0] dark:text-[#D4AF37]">
                {authUser ? 'Cloud Sync Active' : 'Local Only'}
              </p>
            </div>
          </section>

          {/* Learning Preferences */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-5 space-y-4">
              <h3 className="text-sm font-semibold text-[#071A36] dark:text-white">
                Daily Study Goal & Learning Track
              </h3>
              <div className="flex flex-wrap gap-2">
                {[30, 60, 90, 120].map((goal) => (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => onUpdate({ dailyGoalMinutes: goal })}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border tabular-nums cursor-pointer ${
                      data.dailyGoalMinutes === goal
                        ? 'bg-[#1646A0] dark:bg-[#D4AF37] border-transparent text-white dark:text-[#071A36]'
                        : 'border-[#D1DAE8] dark:border-[#1E3A63]'
                    }`}
                  >
                    {goal} min/day
                  </button>
                ))}
              </div>
              <label className="block space-y-1 text-xs">
                <span className="text-[#4A5D7A] dark:text-[#9FB2CC] font-medium">Primary Preparation Track (optional)</span>
                <select
                  value={data.preferredTrack}
                  onChange={(e) => onUpdate({ preferredTrack: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#071A36] text-sm"
                >
                  {trackOptions.map((opt) => (
                    <option key={opt || 'none'} value={opt}>
                      {opt || 'Not selected'}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-5 space-y-4">
              <h3 className="text-sm font-semibold text-[#071A36] dark:text-white">
                Language & Theme
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {(['en', 'ne'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => onChangeLang(l)}
                    className={`py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                      lang === l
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
                onClick={onToggleDark}
                className="w-full py-2 text-xs font-semibold rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
              >
                Switch to {isDark ? 'Light Mode' : 'Dark Mode'}
              </button>
            </div>
          </section>

          {/* Preview Pro (Demo) Toggle & Free vs Pro Matrix */}
          <section className="rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#152B4A] pb-4">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-[#071A36] dark:text-white">
                  Preview Pro (Demo)
                </h2>
                <p className="text-xs font-medium text-[#1646A0] dark:text-[#D4AF37]">
                  Demo Membership – No Real Payment
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={data.isDemoPro}
                onClick={() => onUpdate({ isDemoPro: !data.isDemoPro })}
                className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  data.isDemoPro
                    ? 'bg-[#15803D] text-white'
                    : 'bg-[#071A36] dark:bg-[#D4AF37] text-white dark:text-[#071A36]'
                }`}
              >
                {data.isDemoPro ? 'Demo Pro Enabled — Switch to Free' : 'Enable Preview Pro (Demo)'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#071A36] dark:text-white">Free Plan</h3>
                <ul className="space-y-2 text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                  {freePlanItems.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 mt-0.5 text-[#15803D] dark:text-[#4ADE80] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#071A36] dark:text-white">Pro Plan (Preview)</h3>
                <ul className="space-y-2 text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                  {proPlanItems.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 mt-0.5 text-[#1646A0] dark:text-[#D4AF37] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#152B4A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                Real billing is not integrated. Turning on Preview Pro only toggles local demo limits for testing.
              </p>
              <button
                type="button"
                onClick={() => setShowPaymentNotice(true)}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer whitespace-nowrap"
              >
                Upgrade to Pro · Coming Soon
              </button>
            </div>
            {showPaymentNotice && (
              <p className="text-xs font-medium text-[#B45309] dark:text-[#FBBF24]">
                Payment: Coming Soon. No payment has been requested or completed.
              </p>
            )}
          </section>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Notifications & Study Reminders */}
          <section className="rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-6 space-y-4">
            <h2 className="inline-flex items-center gap-2 text-base font-semibold text-[#071A36] dark:text-white">
              <Bell className="w-4 h-4 text-[#1646A0] dark:text-[#D4AF37]" />
              <span>Notifications & Study Reminders</span>
            </h2>
            <label className="flex items-center justify-between gap-4 text-sm cursor-pointer">
              <div>
                <p className="font-medium">App Notifications</p>
                <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Preference saved locally (Android DataStore / browser localStorage).</p>
              </div>
              <input
                type="checkbox"
                checked={data.notificationsEnabled}
                onChange={(e) => onUpdate({ notificationsEnabled: e.target.checked })}
                className="w-4 h-4"
              />
            </label>
            <label className="flex items-center justify-between gap-4 text-sm cursor-pointer">
              <div>
                <p className="font-medium">Study Reminders</p>
                <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Daily revision reminder preference.</p>
              </div>
              <input
                type="checkbox"
                checked={data.studyRemindersEnabled}
                onChange={(e) => onUpdate({ studyRemindersEnabled: e.target.checked })}
                className="w-4 h-4"
              />
            </label>
          </section>

          {/* Privacy Settings */}
          <section className="rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-6 space-y-3">
            <h2 className="inline-flex items-center gap-2 text-base font-semibold text-[#071A36] dark:text-white">
              <Shield className="w-4 h-4 text-[#1646A0] dark:text-[#D4AF37]" />
              <span>Privacy Settings</span>
            </h2>
            <label className="flex items-center justify-between gap-4 text-sm cursor-pointer">
              <div>
                <p className="font-medium">Optional Usage Analytics Opt-In</p>
                <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Off by default. All study history, notes, and chat stay strictly local.</p>
              </div>
              <input
                type="checkbox"
                checked={data.privacyAnalyticsOptIn}
                onChange={(e) => onUpdate({ privacyAnalyticsOptIn: e.target.checked })}
                className="w-4 h-4"
              />
            </label>
          </section>

          {/* Ad Policy & Readiness (Disabled — No Real Ads) */}
          <section className="rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-6 space-y-3">
            <h2 className="text-base font-semibold text-[#071A36] dark:text-white">
              Advertising Readiness & Policy Controls
            </h2>
            <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] leading-relaxed">
              Status: <span className="font-semibold text-[#B45309] dark:text-[#FBBF24]">Disabled (No Real Ad SDK Connected)</span> · {defaultAdManagementConfig.revenueStatus}.
              Ads stay disabled until an approved provider, consent prompt, and child-safety settings are configured.
            </p>
            <div className="divide-y divide-[#F1F5F9] dark:divide-[#132948] text-xs">
              {adPlacementRules.map((rule) => (
                <div key={rule.id} className="py-1.5 flex items-center justify-between gap-2">
                  <span className="text-[#4A5D7A] dark:text-[#9FB2CC]">{rule.label}</span>
                  <span className={`font-medium shrink-0 ${
                    rule.allowed ? 'text-[#15803D] dark:text-[#4ADE80]' : 'text-[#DC2626] dark:text-[#F87171]'
                  }`}>
                    {rule.allowed ? 'Eligible (Off)' : 'Blocked'}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Account Settings */}
          <section className="rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#071A36] dark:text-white">Account Settings (Optional Local Profile)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="space-y-1 text-xs">
                <span className="text-[#4A5D7A] dark:text-[#9FB2CC] font-medium">Name</span>
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => {
                    setNameDraft(e.target.value);
                    setSavedToast(false);
                  }}
                  placeholder="Optional display name"
                  className="w-full px-3 py-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent text-sm"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-[#4A5D7A] dark:text-[#9FB2CC] font-medium">Email</span>
                <input
                  type="email"
                  value={emailDraft}
                  onChange={(e) => {
                    setEmailDraft(e.target.value);
                    setSavedToast(false);
                  }}
                  placeholder="Optional email"
                  className="w-full px-3 py-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent text-sm"
                />
              </label>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onUpdate({ userName: nameDraft.trim(), userEmail: emailDraft.trim() });
                  setSavedToast(true);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#071A36] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
              >
                Save Account Fields
              </button>
              <button
                type="button"
                onClick={() => {
                  setNameDraft('');
                  setEmailDraft('');
                  onUpdate({ userName: '', userEmail: '' });
                  setSavedToast(false);
                }}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
              >
                Clear
              </button>
              {savedToast && (
                <span className="text-xs text-[#15803D] dark:text-[#4ADE80]">Saved locally.</span>
              )}
            </div>
          </section>

          {/* About & Help */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-5 space-y-2">
              <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-[#071A36] dark:text-white">
                <Info className="w-4 h-4 text-[#1646A0] dark:text-[#D4AF37]" />
                <span>About NepalOne</span>
              </h2>
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] leading-relaxed">
                NepalOne · One Platform. Endless Possibilities. Version 0.1.0 offline-first Demo architecture. No real payment or official government vacancy API is connected.
              </p>
            </section>
            <section className="rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-5 space-y-2">
              <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-[#071A36] dark:text-white">
                <HelpCircle className="w-4 h-4 text-[#1646A0] dark:text-[#D4AF37]" />
                <span>Help & Support</span>
              </h2>
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] leading-relaxed">
                Official support portal: Coming Soon. In the meantime, open Demo AI Assistant for study planning and module navigation tips.
              </p>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
