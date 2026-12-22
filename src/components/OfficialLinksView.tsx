import { useMemo, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ExternalLink,
  FileText,
  GraduationCap,
  Hourglass,
  Info,
  Landmark,
  Search,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import type { AppLang } from '../types/app';
import {
  isSafeOfficialGovUrl,
  officialCommissions,
  type OfficialCommissionRecord,
  type OfficialLinkResource,
  type OfficialSectorId,
} from '../data/officialLinksData';

interface OfficialLinksViewProps {
  lang: AppLang;
}

type SectorTab = 'all' | OfficialSectorId;

const sectorIcon = (entry: OfficialCommissionRecord) => {
  if (entry.sector === 'banking') return Building2;
  if (entry.sector === 'shikshak') return GraduationCap;
  if (entry.sector === 'security') return Shield;
  return Landmark;
};

function ResourceRow({
  icon,
  label,
  resource,
  lang,
}: {
  icon: typeof Briefcase;
  label: string;
  resource: OfficialLinkResource;
  lang: AppLang;
}) {
  const Icon = icon;
  const usable = resource.verified && isSafeOfficialGovUrl(resource.url);
  return (
    <div className="flex items-center justify-between gap-3 py-1.5 text-xs">
      <span className="inline-flex items-center gap-2 text-[#4A5D7A] dark:text-[#9FB2CC] min-w-0">
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span className="truncate">{label}</span>
      </span>
      {usable ? (
        <a
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-[#1646A0] dark:text-[#D4AF37] hover:underline shrink-0"
        >
          <span>{lang === 'ne' ? 'खोल्नुहोस्' : 'Open'}</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      ) : (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B45309] dark:text-[#FBBF24] shrink-0">
          <Hourglass className="w-3 h-3" />
          <span>Link Verification Pending</span>
        </span>
      )}
    </div>
  );
}

export function OfficialLinksView({ lang }: OfficialLinksViewProps) {
  const [query, setQuery] = useState('');
  const [sector, setSector] = useState<SectorTab>('all');

  const isNe = lang === 'ne';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return officialCommissions.filter((item) => {
      const sectorOk = sector === 'all' || item.sector === sector;
      const queryOk =
        !q ||
        item.nameEn.toLowerCase().includes(q) ||
        item.nameNe.toLowerCase().includes(q) ||
        item.scopeLabelEn.toLowerCase().includes(q) ||
        item.locationEn.toLowerCase().includes(q) ||
        item.officialWebsite.url.toLowerCase().includes(q);
      return sectorOk && queryOk;
    });
  }, [query, sector]);

  const counts = {
    all: officialCommissions.length,
    loksewa: officialCommissions.filter((c) => c.sector === 'loksewa').length,
    banking: officialCommissions.filter((c) => c.sector === 'banking').length,
    shikshak: officialCommissions.filter((c) => c.sector === 'shikshak').length,
    security: officialCommissions.filter((c) => c.sector === 'security').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D] dark:text-[#4ADE80]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>
              {isNe
                ? 'प्रमाणित आधिकारिक सरकारी, बैंकिङ तथा सुरक्षा पोर्टलहरू'
                : 'Verified Official Government, Banking & Security Portals'}
            </span>
          </p>
          <h1 className={`text-2xl font-bold text-[#071A36] dark:text-white tracking-tight ${isNe ? 'font-ne' : ''}`}>
            {isNe ? 'आधिकारिक पोर्टल तथा अनलाइन दरखास्त केन्द्र' : 'Official Links & Online Application Center'}
          </h1>
          <p className={`text-sm text-[#4A5D7A] dark:text-[#9FB2CC] ${isNe ? 'font-ne' : ''}`}>
            {isNe
              ? 'संघीय र ७ प्रदेश लोक सेवा, बैंकिङ सेवा (NRB/RBB/NBL/ADBL), शिक्षक सेवा आयोग र सुरक्षा निकाय।'
              : 'Direct HTTPS access to Federal + 7 Provincial PSCs, NRB/RBB/NBL/ADBL, TSC, Nepal Police, APF & Nepal Army.'}
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isNe ? 'निकाय वा प्रदेश खोज्नुहोस्...' : 'Search commission, bank, or force...'}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34]"
          />
        </div>
      </div>

      <div className="rounded-xl border border-[#BFDBFE] dark:border-[#1E3A63] bg-[#EFF6FF] dark:bg-[#0D213F] p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-[#1646A0] dark:text-[#D4AF37] shrink-0 mt-0.5" />
        <p className={`text-xs text-[#1E3A5F] dark:text-[#CBD5E1] leading-relaxed ${isNe ? 'font-ne' : ''}`}>
          {isNe
            ? 'नेपालवन स्वतन्त्र शैक्षिक प्लेटफर्म हो र नेपाल सरकारसँग आबद्ध छैन। प्रमाणित लिङ्कहरू सुरक्षित रूपमा नयाँ ट्याबमा खुल्छन्। प्रमाणित नभएका उप-पृष्ठहरूमा "Link Verification Pending" देखाइन्छ।'
            : 'NepalOne is an independent educational platform and is not affiliated with any government agency. Verified HTTPS portals open safely in a new tab (Android uses Custom Tabs). Unverified sub-pages show "Link Verification Pending".'}
        </p>
      </div>

      <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F] w-fit">
        {([
          { id: 'all', en: `All (${counts.all})`, ne: `सबै (${counts.all})` },
          { id: 'loksewa', en: `Loksewa (${counts.loksewa})`, ne: `लोकसेवा (${counts.loksewa})` },
          { id: 'banking', en: `Banking (${counts.banking})`, ne: `बैंकिङ (${counts.banking})` },
          { id: 'shikshak', en: `Shikshak TSC (${counts.shikshak})`, ne: `शिक्षक सेवा (${counts.shikshak})` },
          { id: 'security', en: `Security (${counts.security})`, ne: `सुरक्षा (${counts.security})` },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSector(tab.id)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors whitespace-nowrap ${
              sector === tab.id
                ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
            }`}
          >
            {isNe ? tab.ne : tab.en}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-8 text-center text-sm text-[#4A5D7A] dark:text-[#9FB2CC]">
          {isNe ? 'कुनै निकाय फेला परेन।' : 'No matching portals found.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((entry) => {
            const Icon = sectorIcon(entry);
            const siteOk =
              entry.officialWebsite.verified && isSafeOfficialGovUrl(entry.officialWebsite.url);
            const altOk =
              Boolean(entry.alternateWebsite?.verified) &&
              isSafeOfficialGovUrl(entry.alternateWebsite?.url || '');
            const onlineOk =
              entry.onlineApplication.verified &&
              isSafeOfficialGovUrl(entry.onlineApplication.url);

            return (
              <article
                key={entry.id}
                className="bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-2xl p-5 flex flex-col gap-4 shadow-sm hover:border-[#1646A0]/60 dark:hover:border-[#D4AF37]/60 transition-colors"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                      entry.sector === 'loksewa' && entry.isFederal
                        ? 'bg-[#071A36] text-[#D4AF37]'
                        : entry.sector === 'banking'
                          ? 'bg-[#0F766E] text-white'
                          : entry.sector === 'shikshak'
                            ? 'bg-[#6D28D9] text-white'
                            : entry.sector === 'security'
                              ? 'bg-[#991B1B] text-white'
                              : 'bg-[#1646A0] text-white'
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <h2 className={`text-base font-bold text-[#071A36] dark:text-white leading-snug ${isNe ? 'font-ne' : ''}`}>
                      {isNe ? entry.nameNe : entry.nameEn}
                    </h2>
                    <p className={`text-xs text-[#4A5D7A] dark:text-[#9FB2CC] ${isNe ? 'font-ne' : ''}`}>
                      {isNe
                        ? `${entry.scopeLabelNe} · ${entry.locationNe}`
                        : `${entry.scopeLabelEn} · ${entry.locationEn}`}
                    </p>
                    {siteOk && (
                      <p className="inline-flex items-center gap-1 text-xs font-mono text-[#15803D] dark:text-[#4ADE80] pt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{entry.officialWebsite.url.replace('https://', '')}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {siteOk ? (
                    <a
                      href={entry.officialWebsite.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-lg bg-[#1646A0] hover:bg-[#123A86] dark:bg-[#D4AF37] dark:hover:bg-[#E2C35D] text-white dark:text-[#071A36] transition-colors"
                    >
                      <span>{isNe ? 'आधिकारिक वेबसाइट खोल्नुहोस्' : 'Visit Official Website'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-lg border border-[#F59E0B]/50 text-[#B45309] dark:text-[#FBBF24]">
                      Link Verification Pending
                    </span>
                  )}

                  {onlineOk && (
                    <a
                      href={entry.onlineApplication.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-lg border border-[#1646A0]/35 dark:border-[#D4AF37]/40 text-[#1646A0] dark:text-[#D4AF37] hover:bg-[#EAF0F8] dark:hover:bg-[#132948] transition-colors"
                    >
                      <span>{isNe ? 'अनलाइन दरखास्त' : 'Online Application'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {altOk && entry.alternateWebsite && (
                  <p className="text-[11px] text-[#4A5D7A] dark:text-[#9FB2CC]">
                    {isNe ? 'वैकल्पिक आधिकारिक पोर्टल: ' : 'Alternate official portal: '}
                    <a
                      href={entry.alternateWebsite.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-[#1646A0] dark:text-[#D4AF37] hover:underline"
                    >
                      {entry.alternateWebsite.url.replace('https://', '')}
                    </a>
                  </p>
                )}

                <div className="border-t border-[#E2E8F0] dark:border-[#152B4A] pt-3 divide-y divide-[#F1F5F9] dark:divide-[#132948]">
                  {entry.extraPortal && (
                    <ResourceRow
                      icon={GraduationCap}
                      label={isNe ? entry.extraPortal.labelNe : entry.extraPortal.labelEn}
                      resource={entry.extraPortal.resource}
                      lang={lang}
                    />
                  )}
                  <ResourceRow
                    icon={Briefcase}
                    label={isNe ? 'विज्ञापन सूचनाहरू' : 'Vacancy Notices'}
                    resource={entry.vacancyNotices}
                    lang={lang}
                  />
                  <ResourceRow
                    icon={BookOpen}
                    label={isNe ? 'पाठ्यक्रम' : 'Syllabus'}
                    resource={entry.syllabus}
                    lang={lang}
                  />
                  <ResourceRow
                    icon={FileText}
                    label={isNe ? 'परीक्षा नतिजा' : 'Exam Results'}
                    resource={entry.examResults}
                    lang={lang}
                  />
                  {!onlineOk && (
                    <ResourceRow
                      icon={ExternalLink}
                      label={isNe ? 'अनलाइन दरखास्त' : 'Online Application'}
                      resource={entry.onlineApplication}
                      lang={lang}
                    />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
