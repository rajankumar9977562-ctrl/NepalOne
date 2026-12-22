import { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileText,
  ScrollText,
  Search,
} from 'lucide-react';
import type { AppLang, MainModuleId } from '../types/app';
import {
  studyResourcesData,
  type ResourceKind,
  type StudyResourceItem,
} from '../data/studyResourcesData';

interface StudyResourcesViewProps {
  lang: AppLang;
  moduleFilter?: Exclude<MainModuleId, 'library'> | 'all';
  bookmarkedResourceIds?: string[];
  onToggleBookmark?: (id: string) => void;
  onOpenMockCategory?: (moduleId: Exclude<MainModuleId, 'library'>) => void;
}

const kindLabels: Record<ResourceKind | 'all', { en: string; ne: string }> = {
  all: { en: 'All Resources', ne: 'सबै सामग्री' },
  syllabus: { en: 'Syllabus', ne: 'पाठ्यक्रम' },
  notes: { en: 'Study Notes', ne: 'अध्ययन नोट' },
  old_paper: { en: 'Model / Old Papers', ne: 'नमूना / पुराना प्रश्नपत्र' },
  exam_guide: { en: 'Exam Prep Guide', ne: 'तयारी मार्गदर्शिका' },
};

const kindIcon = (kind: ResourceKind) => {
  if (kind === 'syllabus') return ScrollText;
  if (kind === 'notes') return BookOpen;
  if (kind === 'old_paper') return FileText;
  return Compass;
};

const moduleLabels: Record<Exclude<MainModuleId, 'library'> | 'all', { en: string; ne: string }> = {
  all: { en: 'All Modules', ne: 'सबै मोड्युल' },
  loksewa: { en: 'Loksewa Sewa', ne: 'लोकसेवा सेवा' },
  banking: { en: 'Banking Sewa', ne: 'बैंकिङ सेवा' },
  shikshak: { en: 'Shikshak Sewa', ne: 'शिक्षक सेवा' },
  nepal_police: { en: 'Nepal Police', ne: 'नेपाल प्रहरी' },
  apf: { en: 'APF Nepal', ne: 'सशस्त्र प्रहरी (APF)' },
  nepal_army: { en: 'Nepal Army', ne: 'नेपाली सेना' },
};

export function StudyResourcesView({
  lang,
  moduleFilter = 'all',
  bookmarkedResourceIds = [],
  onToggleBookmark,
  onOpenMockCategory,
}: StudyResourcesViewProps) {
  const isNe = lang === 'ne';
  const [activeModule, setActiveModule] = useState<Exclude<MainModuleId, 'library'> | 'all'>(moduleFilter);
  const [activeKind, setActiveKind] = useState<ResourceKind | 'all'>('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<StudyResourceItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return studyResourcesData.filter((item) => {
      const modOk = activeModule === 'all' || item.moduleId === activeModule;
      const kindOk = activeKind === 'all' || item.kind === activeKind;
      const qOk =
        !q ||
        item.titleEn.toLowerCase().includes(q) ||
        item.titleNe.toLowerCase().includes(q) ||
        item.summaryEn.toLowerCase().includes(q) ||
        item.levelEn.toLowerCase().includes(q);
      return modOk && kindOk && qOk;
    });
  }, [activeKind, activeModule, query]);

  const currentDoc = selected || filtered[0] || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#1646A0] dark:text-[#D4AF37]">
            {isNe
              ? 'पाठ्यक्रम, अध्ययन नोट, नमूना प्रश्नपत्र र परीक्षा रणनीति'
              : 'Syllabus Outlines, Study Notes, Model Papers & Exam Prep'}
          </p>
          <h2 className={`text-2xl font-bold text-[#071A36] dark:text-white tracking-tight ${isNe ? 'font-ne' : ''}`}>
            {isNe ? 'अध्ययन सामग्री तथा पाठ्यक्रम केन्द्र' : 'Syllabus, Notes & Model Papers'}
          </h2>
          <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
            {isNe
              ? 'प्रत्येक सामग्रीमा आधिकारिक पोर्टलमा पाठ्यक्रम प्रमाणित गर्न अनुरोध गरिन्छ।'
              : 'Curated study outlines and original model practice sets — verify official notices on the linked government portals.'}
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isNe ? 'नोट वा पाठ्यक्रम खोज्नुहोस्...' : 'Search notes, syllabus, papers...'}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34]"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-wrap">
        {moduleFilter === 'all' && (
          <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F]">
            {(['all', 'loksewa', 'banking', 'shikshak', 'nepal_police', 'apf', 'nepal_army'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setActiveModule(m);
                  setSelected(null);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                  activeModule === m
                    ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                    : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
                }`}
              >
                {isNe ? moduleLabels[m].ne : moduleLabels[m].en}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F]">
          {(['all', 'syllabus', 'notes', 'old_paper', 'exam_guide'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setActiveKind(k);
                setSelected(null);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                activeKind === k
                  ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                  : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
              }`}
            >
              {isNe ? kindLabels[k].ne : kindLabels[k].en}
            </button>
          ))}
        </div>
      </div>

      {/* Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#B7C6DC] dark:border-[#294875] bg-white dark:bg-[#0A1B34] p-8 text-center text-sm text-[#4A5D7A] dark:text-[#9FB2CC]">
              {isNe ? 'कुनै सामग्री फेला परेन।' : 'No matching study resources found.'}
            </div>
          ) : (
            filtered.map((item) => {
              const Icon = kindIcon(item.kind);
              const active = currentDoc?.id === item.id;
              const saved = bookmarkedResourceIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item)}
                  className={`w-full text-left rounded-xl border p-4 space-y-1.5 transition-colors cursor-pointer bg-white dark:bg-[#0A1B34] ${
                    active
                      ? 'border-[#1646A0] dark:border-[#D4AF37]'
                      : 'border-[#D1DAE8] dark:border-[#1E3A63] hover:border-[#8AA2C7]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#1646A0] dark:text-[#D4AF37]">
                      <Icon className="w-3.5 h-3.5" />
                      <span>{isNe ? kindLabels[item.kind].ne : kindLabels[item.kind].en}</span>
                    </span>
                    {saved && <Bookmark className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37] shrink-0" />}
                  </div>
                  <p className={`text-sm font-semibold text-[#071A36] dark:text-white leading-snug ${isNe ? 'font-ne' : ''}`}>
                    {isNe ? item.titleNe : item.titleEn}
                  </p>
                  <p className="text-[11px] text-[#4A5D7A] dark:text-[#9FB2CC]">
                    {isNe ? item.levelNe : item.levelEn} · {item.readMinutes} min read
                  </p>
                </button>
              );
            })
          )}
        </div>

        <aside className="lg:col-span-7">
          {currentDoc && (
            <article className="rounded-2xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#152B4A] pb-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#B45309] dark:text-[#FBBF24]">
                    {currentDoc.labelTag}
                  </p>
                  <h3 className={`text-xl font-bold text-[#071A36] dark:text-white ${isNe ? 'font-ne' : ''}`}>
                    {isNe ? currentDoc.titleNe : currentDoc.titleEn}
                  </h3>
                  <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                    {isNe ? currentDoc.levelNe : currentDoc.levelEn} · {currentDoc.readMinutes} min read
                  </p>
                </div>

                {onToggleBookmark && (
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(currentDoc.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                      bookmarkedResourceIds.includes(currentDoc.id)
                        ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#071A36] dark:text-[#D4AF37]'
                        : 'border-[#D1DAE8] dark:border-[#1E3A63]'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{bookmarkedResourceIds.includes(currentDoc.id) ? 'Saved' : 'Bookmark'}</span>
                  </button>
                )}
              </div>

              <p className={`text-sm text-[#4A5D7A] dark:text-[#CBD5E1] leading-relaxed ${isNe ? 'font-ne' : ''}`}>
                {isNe ? currentDoc.summaryNe : currentDoc.summaryEn}
              </p>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#071A36] dark:text-white">
                  {isNe ? 'मुख्य बुँदाहरू' : 'Key Takeaways & Coverage'}
                </p>
                <ul className="space-y-2">
                  {(isNe ? currentDoc.highlightsNe : currentDoc.highlightsEn).map((pt, idx) => (
                    <li
                      key={idx}
                      className={`flex items-start gap-2.5 text-sm text-[#071A36] dark:text-[#E2E8F0] leading-relaxed ${isNe ? 'font-ne' : ''}`}
                    >
                      <CheckCircle2 className="w-4 h-4 mt-0.5 text-[#15803D] dark:text-[#4ADE80] shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E2E8F0] dark:border-[#152B4A]">
                {onOpenMockCategory && (
                  <button
                    type="button"
                    onClick={() => onOpenMockCategory(currentDoc.moduleId)}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#1646A0] hover:bg-[#123A86] dark:bg-[#D4AF37] dark:hover:bg-[#E2C35D] text-white dark:text-[#071A36] cursor-pointer"
                  >
                    {isNe ? 'अभ्यास परीक्षा सुरु गर्नुहोस्' : 'Practice MCQs'}
                  </button>
                )}

                {currentDoc.officialPortalUrl && (
                  <a
                    href={currentDoc.officialPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] text-[#1646A0] dark:text-[#D4AF37] hover:bg-[#EAF0F8] dark:hover:bg-[#132948]"
                  >
                    <span>
                      {isNe ? 'आधिकारिक पोर्टल: ' : 'Verify on '}
                      {currentDoc.officialPortalLabel || currentDoc.officialPortalUrl}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </article>
          )}
        </aside>
      </div>
    </div>
  );
}
