import { useMemo, useState } from 'react';
import { Bell, Bookmark, ExternalLink, Search } from 'lucide-react';
import type { AppLang, CloudVacancyRecord } from '../types/app';
import { OfficialLinksView } from './OfficialLinksView';
import { isSafeOfficialGovUrl } from '../data/officialLinksData';
import {
  demoVacancyRecords,
  officialPortalConfig,
  vacancyCategories,
  vacancyProvinces,
  type VacancyCategoryId,
  type VacancyItem,
  type VacancyProvinceId,
  type VacancyReminderItem,
} from '../data/vacancyData';

interface VacancyViewProps {
  lang: AppLang;
  liveVacancies?: CloudVacancyRecord[];
  bookmarkedIds: string[];
  reminders: VacancyReminderItem[];
  onToggleBookmark: (id: string) => void;
  onToggleReminder: (item: VacancyItem) => void;
}

export function VacancyView({
  lang,
  liveVacancies = [],
  bookmarkedIds,
  reminders,
  onToggleBookmark,
  onToggleReminder,
}: VacancyViewProps) {
  const [subTab, setSubTab] = useState<'official_links' | 'notices'>('official_links');
  const [query, setQuery] = useState('');
  const [provinceFilter, setProvinceFilter] = useState<VacancyProvinceId>('all');
  const [categoryFilter, setCategoryFilter] = useState<VacancyCategoryId>('all');
  const [selectedVacancy, setSelectedVacancy] = useState<VacancyItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const mappedLive: Array<VacancyItem & { isLive?: boolean }> = liveVacancies.map((lv) => ({
      id: lv.id,
      titleEn: lv.titleEn,
      titleNe: lv.titleNe || lv.titleEn,
      organization: lv.organization,
      provinceId: lv.provinceId,
      category: lv.category,
      publishedDate: lv.publishedDate || 'Published',
      deadline: lv.deadline,
      deadlineStatus: 'Verified Admin Notice',
      description: lv.description || '',
      officialUrl: lv.officialUrl || '',
      isDemo: true,
      isLive: true,
    }));
    const source: Array<VacancyItem & { isLive?: boolean }> = mappedLive.length > 0 ? mappedLive : demoVacancyRecords;
    return source.filter((v) => {
      const provOk = provinceFilter === 'all' || v.provinceId === provinceFilter;
      const catOk = categoryFilter === 'all' || v.category === categoryFilter;
      const queryOk =
        !q ||
        v.titleEn.toLowerCase().includes(q) ||
        v.titleNe.toLowerCase().includes(q) ||
        v.organization.toLowerCase().includes(q);
      return provOk && catOk && queryOk;
    });
  }, [categoryFilter, liveVacancies, provinceFilter, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F] w-fit">
        <button
          type="button"
          onClick={() => setSubTab('official_links')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
            subTab === 'official_links'
              ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
              : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
          }`}
        >
          {lang === 'ne' ? 'आधिकारिक पोर्टल केन्द्र (१६)' : 'Official Links Center (16)'}
        </button>
        <button
          type="button"
          onClick={() => setSubTab('notices')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
            subTab === 'notices'
              ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
              : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
          }`}
        >
          {liveVacancies.length > 0
            ? (lang === 'ne' ? `विज्ञापन सूचनाहरू (${liveVacancies.length})` : `Vacancy Notices (${liveVacancies.length})`)
            : (lang === 'ne' ? 'विज्ञापन सूचनाहरू (डेमो)' : 'Vacancy Notices (Demo)')}
        </button>
      </div>

      {subTab === 'official_links' ? (
        <OfficialLinksView lang={lang} />
      ) : (
        <>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#15803D] dark:text-[#4ADE80]">
            FREE for all users · Demo – Not a Real Vacancy
          </p>
          <h1 className="text-2xl font-bold text-[#071A36] dark:text-white tracking-tight">
            Vacancy Center
          </h1>
          <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC]">
            Federal Government and all seven provinces. No live API is connected yet — unverified official URLs remain intentionally empty and no fake Apply Now links are shown.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search vacancies or bodies..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34]"
          />
        </div>
      </div>

      {/* Province / Federal Filter */}
      <div className="space-y-2">
        <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Scope (Federal & 7 Provinces)</p>
        <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F]">
          {vacancyProvinces.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setProvinceFilter(p.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                provinceFilter === p.id
                  ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                  : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
              }`}
            >
              {lang === 'ne' ? p.labelNe : p.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter */}
      <div className="space-y-2">
        <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">Category</p>
        <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F]">
          {vacancyCategories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategoryFilter(c.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                categoryFilter === c.id
                  ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                  : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
              }`}
            >
              {lang === 'ne' ? c.labelNe : c.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Listing + Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3">
          {filtered.length === 0 ? (
            <div className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-8 text-center space-y-1">
              <p className="text-sm font-semibold">No matching Demo records</p>
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                No verified notices match the active filters. Change filters to inspect sample layouts.
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const saved = bookmarkedIds.includes(item.id);
              const reminded = reminders.some((r) => r.vacancyId === item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedVacancy(item)}
                  className={`bg-white dark:bg-[#0A1B34] border rounded-xl p-5 space-y-2.5 cursor-pointer transition-colors ${
                    selectedVacancy?.id === item.id
                      ? 'border-[#1646A0] dark:border-[#D4AF37]'
                      : 'border-[#D1DAE8] dark:border-[#1E3A63]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-[11px] font-medium text-[#B45309] dark:text-[#FBBF24]">
                        Demo – Not a Real Vacancy
                      </p>
                      <h2 className={`text-base font-semibold ${lang === 'ne' ? 'font-ne' : ''}`}>
                        {lang === 'ne' ? item.titleNe : item.titleEn}
                      </h2>
                    </div>
                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(item.id)}
                        aria-label="Bookmark vacancy"
                        className={`p-2 rounded-md cursor-pointer ${saved ? 'text-[#D4AF37]' : 'text-[#64748B]'}`}
                      >
                        <Bookmark className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleReminder(item)}
                        aria-label="Toggle vacancy reminder"
                        className={`p-2 rounded-md cursor-pointer ${reminded ? 'text-[#1646A0] dark:text-[#D4AF37]' : 'text-[#64748B]'}`}
                      >
                        <Bell className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                    {item.organization} · {item.publishedDate} · {item.deadline}
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Detail & Official Portal Directory */}
        <aside className="lg:col-span-5 space-y-5">
          {selectedVacancy && (
            <div className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-5 space-y-3">
              <p className="text-xs font-medium text-[#B45309] dark:text-[#FBBF24]">
                Demo – Not a Real Vacancy
              </p>
              <h3 className={`text-base font-semibold ${lang === 'ne' ? 'font-ne' : ''}`}>
                {lang === 'ne' ? selectedVacancy.titleNe : selectedVacancy.titleEn}
              </h3>
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] leading-relaxed">
                {selectedVacancy.description}
              </p>
              <div className="text-xs space-y-1 pt-2 border-t border-[#E2E8F0] dark:border-[#152B4A]">
                <p>Published: {selectedVacancy.publishedDate}</p>
                <p>Deadline: {selectedVacancy.deadline}</p>
                {selectedVacancy.officialUrl && isSafeOfficialGovUrl(selectedVacancy.officialUrl) ? (
                  <a
                    href={selectedVacancy.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#1646A0] dark:text-[#D4AF37] hover:underline pt-1"
                  >
                    <span>Open Official Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <p>Official Portal: Not verified (no link displayed)</p>
                )}
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold">Official Portal Configuration</h3>
            <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
              Unverified portal URLs remain intentionally empty until verified sources are configured.
            </p>
            <div className="divide-y divide-[#E2E8F0] dark:divide-[#152B4A]">
              {officialPortalConfig.map((portal) => (
                <div key={portal.categoryId} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <span className="truncate">{portal.name}</span>
                  {portal.verified && portal.officialUrl ? (
                    <a
                      href={portal.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#15803D] dark:text-[#4ADE80] font-medium hover:underline shrink-0"
                    >
                      <span>{portal.officialUrl.replace('https://', '')}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-[#B45309] dark:text-[#FBBF24] shrink-0">
                      Link Verification Pending
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
        </>
      )}
    </div>
  );
}
