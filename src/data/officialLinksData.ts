export type OfficialSectorId = 'loksewa' | 'banking' | 'shikshak' | 'security';

export interface OfficialLinkResource {
  url: string;
  verified: boolean;
}

export interface OfficialCommissionRecord {
  id: string;
  sector: OfficialSectorId;
  nameEn: string;
  nameNe: string;
  shortCode: string;
  scopeLabelEn: string;
  scopeLabelNe: string;
  locationEn: string;
  locationNe: string;
  isFederal: boolean;
  officialWebsite: OfficialLinkResource;
  alternateWebsite?: OfficialLinkResource;
  vacancyNotices: OfficialLinkResource;
  syllabus: OfficialLinkResource;
  examResults: OfficialLinkResource;
  onlineApplication: OfficialLinkResource;
  extraPortal?: { labelEn: string; labelNe: string; resource: OfficialLinkResource };
  verifiedAt: string;
}

const VERIFIED_NON_GOV_HOSTS = new Set([
  'www.nrb.org.np',
  'nrb.org.np',
  'jobs.nrb.org.np',
  'www.rbb.com.np',
  'rbb.com.np',
  'recruitment.rbb.com.np',
  'www.nepalbank.com.np',
  'nepalbank.com.np',
  'jobs.nepalbank.com.np',
]);

/**
 * Enforces HTTPS and authentic official Nepali government / military / public-bank domains only.
 * Rejects cleartext HTTP and spoofed subdomains.
 */
export function isSafeOfficialGovUrl(rawUrl: string): boolean {
  if (!rawUrl || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'gov.np' ||
      host.endsWith('.gov.np') ||
      host === 'mil.np' ||
      host.endsWith('.mil.np') ||
      VERIFIED_NON_GOV_HOSTS.has(host)
    );
  } catch {
    return false;
  }
}

const pendingLink = (): OfficialLinkResource => ({ url: '', verified: false });

/**
 * Verified official portals for:
 * 1. Loksewa Sewa (Federal PSC + all 7 Provincial PSCs)
 * 2. Banking Sewa (NRB, RBB, Nepal Bank Ltd, ADBL)
 * 3. Shikshak Sewa (Teacher Service Commission - TSC)
 * 4. Security Services (Nepal Police, APF Nepal, Nepal Army)
 *
 * Unverified sub-pages remain strictly empty so the UI displays "Link Verification Pending".
 */
export const officialCommissions: OfficialCommissionRecord[] = [
  // --- 1. LOKSEWA SEWA (Federal + 7 Provinces) ---
  {
    id: 'federal_psc',
    sector: 'loksewa',
    nameEn: 'Public Service Commission (Federal)',
    nameNe: 'लोक सेवा आयोग (संघीय)',
    shortCode: 'PSC',
    scopeLabelEn: 'Federal Government',
    scopeLabelNe: 'संघीय सरकार',
    locationEn: 'Kathmandu, Nepal',
    locationNe: 'काठमाडौं, नेपाल',
    isFederal: true,
    officialWebsite: { url: 'https://psc.gov.np', verified: true },
    vacancyNotices: pendingLink(),
    syllabus: pendingLink(),
    examResults: pendingLink(),
    onlineApplication: { url: 'https://psconline.psc.gov.np', verified: true },
    verifiedAt: '2026-12-21',
  },
  {
    id: 'koshi_ppsc',
    sector: 'loksewa',
    nameEn: 'Province Public Service Commission, Koshi',
    nameNe: 'प्रदेश लोक सेवा आयोग, कोशी प्रदेश',
    shortCode: 'KP',
    scopeLabelEn: 'Koshi Province',
    scopeLabelNe: 'कोशी प्रदेश',
    locationEn: 'Biratnagar, Koshi',
    locationNe: 'विराटनगर, कोशी',
    isFederal: false,
    officialWebsite: { url: 'https://psc.p1.gov.np', verified: true },
    alternateWebsite: { url: 'https://psc.koshi.gov.np', verified: true },
    vacancyNotices: pendingLink(),
    syllabus: pendingLink(),
    examResults: pendingLink(),
    onlineApplication: { url: 'https://ppsconline.p1.gov.np', verified: true },
    verifiedAt: '2026-12-21',
  },
  {
    id: 'madhesh_ppsc',
    sector: 'loksewa',
    nameEn: 'Province Public Service Commission, Madhesh',
    nameNe: 'प्रदेश लोक सेवा आयोग, मधेश प्रदेश',
    shortCode: 'MP',
    scopeLabelEn: 'Madhesh Province',
    scopeLabelNe: 'मधेश प्रदेश',
    locationEn: 'Janakpurdham, Madhesh',
    locationNe: 'जनकपुरधाम, मधेश',
    isFederal: false,
    officialWebsite: { url: 'https://ppsc.p2.gov.np', verified: true },
    vacancyNotices: pendingLink(),
    syllabus: pendingLink(),
    examResults: pendingLink(),
    onlineApplication: { url: 'https://ppsconline.p2.gov.np', verified: true },
    verifiedAt: '2026-12-21',
  },
  {
    id: 'bagmati_ppsc',
    sector: 'loksewa',
    nameEn: 'Province Public Service Commission, Bagmati',
    nameNe: 'प्रदेश लोक सेवा आयोग, बागमती प्रदेश',
    shortCode: 'BP',
    scopeLabelEn: 'Bagmati Province',
    scopeLabelNe: 'बागमती प्रदेश',
    locationEn: 'Hetauda, Bagmati',
    locationNe: 'हेटौंडा, बागमती',
    isFederal: false,
    officialWebsite: { url: 'https://spsc.bagamati.gov.np', verified: true },
    vacancyNotices: pendingLink(),
    syllabus: pendingLink(),
    examResults: pendingLink(),
    onlineApplication: { url: 'https://ppsconline.bagamati.gov.np', verified: true },
    verifiedAt: '2026-12-21',
  },
  {
    id: 'gandaki_ppsc',
    sector: 'loksewa',
    nameEn: 'Province Public Service Commission, Gandaki',
    nameNe: 'प्रदेश लोक सेवा आयोग, गण्डकी प्रदेश',
    shortCode: 'GP',
    scopeLabelEn: 'Gandaki Province',
    scopeLabelNe: 'गण्डकी प्रदेश',
    locationEn: 'Pokhara, Gandaki',
    locationNe: 'पोखरा, गण्डकी',
    isFederal: false,
    officialWebsite: { url: 'https://ppsc.gandaki.gov.np', verified: true },
    vacancyNotices: pendingLink(),
    syllabus: pendingLink(),
    examResults: pendingLink(),
    onlineApplication: pendingLink(),
    verifiedAt: '2026-12-21',
  },
  {
    id: 'lumbini_ppsc',
    sector: 'loksewa',
    nameEn: 'Province Public Service Commission, Lumbini',
    nameNe: 'प्रदेश लोक सेवा आयोग, लुम्बिनी प्रदेश',
    shortCode: 'LP',
    scopeLabelEn: 'Lumbini Province',
    scopeLabelNe: 'लुम्बिनी प्रदेश',
    locationEn: 'Butwal, Lumbini',
    locationNe: 'बुटवल, लुम्बिनी',
    isFederal: false,
    officialWebsite: { url: 'https://ppsc.lumbini.gov.np', verified: true },
    vacancyNotices: pendingLink(),
    syllabus: pendingLink(),
    examResults: pendingLink(),
    onlineApplication: { url: 'https://ppsconline.lumbini.gov.np', verified: true },
    verifiedAt: '2026-12-21',
  },
  {
    id: 'karnali_ppsc',
    sector: 'loksewa',
    nameEn: 'Province Public Service Commission, Karnali',
    nameNe: 'प्रदेश लोक सेवा आयोग, कर्णाली प्रदेश',
    shortCode: 'KA',
    scopeLabelEn: 'Karnali Province',
    scopeLabelNe: 'कर्णाली प्रदेश',
    locationEn: 'Birendranagar, Karnali',
    locationNe: 'वीरेन्द्रनगर, कर्णाली',
    isFederal: false,
    officialWebsite: { url: 'https://ppsc.karnali.gov.np', verified: true },
    vacancyNotices: pendingLink(),
    syllabus: pendingLink(),
    examResults: pendingLink(),
    onlineApplication: { url: 'https://ppsconline.karnali.gov.np', verified: true },
    verifiedAt: '2026-12-21',
  },
  {
    id: 'sudurpashchim_ppsc',
    sector: 'loksewa',
    nameEn: 'Province Public Service Commission, Sudurpashchim',
    nameNe: 'प्रदेश लोक सेवा आयोग, सुदूरपश्चिम प्रदेश',
    shortCode: 'SP',
    scopeLabelEn: 'Sudurpashchim Province',
    scopeLabelNe: 'सुदूरपश्चिम प्रदेश',
    locationEn: 'Dhangadhi, Sudurpashchim',
    locationNe: 'धनगढी, सुदूरपश्चिम',
    isFederal: false,
    officialWebsite: { url: 'https://psc.sudurpashchim.gov.np', verified: true },
    vacancyNotices: pendingLink(),
    syllabus: pendingLink(),
    examResults: pendingLink(),
    onlineApplication: { url: 'https://ppsconline.sudurpashchim.gov.np', verified: true },
    verifiedAt: '2026-12-21',
  },

  // --- 2. BANKING SEWA ---
  {
    id: 'nrb',
    sector: 'banking',
    nameEn: 'Nepal Rastra Bank (NRB)',
    nameNe: 'नेपाल राष्ट्र बैंक',
    shortCode: 'NRB',
    scopeLabelEn: 'Central Bank · Federal',
    scopeLabelNe: 'केन्द्रीय बैंक · संघीय',
    locationEn: 'Baluwatar, Kathmandu',
    locationNe: 'बालुवाटार, काठमाडौं',
    isFederal: true,
    officialWebsite: { url: 'https://www.nrb.org.np', verified: true },
    vacancyNotices: pendingLink(),
    syllabus: pendingLink(),
    examResults: pendingLink(),
    onlineApplication: { url: 'https://jobs.nrb.org.np', verified: true },
    verifiedAt: '2026-12-21',
  },
  {
    id: 'rbb',
    sector: 'banking',
    nameEn: 'Rastriya Banijya Bank (RBB)',
    nameNe: 'राष्ट्रिय वाणिज्य बैंक लिमिटेड',
    shortCode: 'RBB',
    scopeLabelEn: 'Public Commercial Bank',
    scopeLabelNe: 'सरकारी वाणिज्य बैंक',
    locationEn: 'Singhadurbar Plaza, Kathmandu',
    locationNe: 'सिंहदरबार प्लाजा, काठमाडौं',
    isFederal: true,
    officialWebsite: { url: 'https://www.rbb.com.np', verified: true },
    vacancyNotices: pendingLink(),
    syllabus: pendingLink(),
    examResults: pendingLink(),
    onlineApplication: { url: 'https://recruitment.rbb.com.np', verified: true },
    verifiedAt: '2026-12-21',
  },
  {
    id: 'nbl',
    sector: 'banking',
    nameEn: 'Nepal Bank Limited (NBL)',
    nameNe: 'नेपाल बैंक लिमिटेड',
    shortCode: 'NBL',
    scopeLabelEn: 'First Commercial Bank',
    scopeLabelNe: 'प्रथम वाणिज्य बैंक',
    locationEn: 'Dharmapath, Kathmandu',
    locationNe: 'धर्मपथ, काठमाडौं',
    isFederal: true,
    officialWebsite: { url: 'https://www.nepalbank.com.np', verified: true },
    vacancyNotices: pendingLink(),
    syllabus: pendingLink(),
    examResults: pendingLink(),
    onlineApplication: { url: 'https://jobs.nepalbank.com.np', verified: true },
    verifiedAt: '2026-12-21',
  },
  {
    id: 'adbl',
    sector: 'banking',
    nameEn: 'Agricultural Development Bank (ADBL)',
    nameNe: 'कृषि विकास बैंक लिमिटेड',
    shortCode: 'ADBL',
    scopeLabelEn: 'Development / Commercial Bank',
    scopeLabelNe: 'विकास / वाणिज्य बैंक',
    locationEn: 'Ramshahpath, Kathmandu',
    locationNe: 'रामशाहपथ, काठमाडौं',
    isFederal: true,
    officialWebsite: { url: 'https://www.adbl.gov.np', verified: true },
    vacancyNotices: pendingLink(),
    syllabus: pendingLink(),
    examResults: pendingLink(),
    onlineApplication: { url: 'https://vacancy.adbl.gov.np', verified: true },
    verifiedAt: '2026-12-21',
  },

  // --- 3. SHIKSHAK SEWA (TSC) ---
  {
    id: 'tsc_nepal',
    sector: 'shikshak',
    nameEn: 'Teacher Service Commission (TSC / Shikshak Sewa)',
    nameNe: 'शिक्षक सेवा आयोग (TSC)',
    shortCode: 'TSC',
    scopeLabelEn: 'Federal + All 7 Provinces',
    scopeLabelNe: 'संघीय + सबै ७ प्रदेश',
    locationEn: 'Sanothimi, Bhaktapur',
    locationNe: 'सानोठिमी, भक्तपुर',
    isFederal: true,
    officialWebsite: { url: 'https://www.tsc.gov.np', verified: true },
    vacancyNotices: pendingLink(),
    syllabus: pendingLink(),
    examResults: pendingLink(),
    onlineApplication: { url: 'https://online.tsc.gov.np', verified: true },
    extraPortal: {
      labelEn: 'Teaching License Portal',
      labelNe: 'अध्यापन अनुमति पत्र पोर्टल',
      resource: { url: 'https://license.tsc.gov.np', verified: true },
    },
    verifiedAt: '2026-12-21',
  },

  // --- 4. SECURITY SERVICES ---
  {
    id: 'nepal_police',
    sector: 'security',
    nameEn: 'Nepal Police',
    nameNe: 'नेपाल प्रहरी',
    shortCode: 'NP',
    scopeLabelEn: 'Security Service · Federal',
    scopeLabelNe: 'सुरक्षा सेवा · संघीय',
    locationEn: 'Naxal, Kathmandu',
    locationNe: 'नक्साल, काठमाडौं',
    isFederal: true,
    officialWebsite: { url: 'https://www.nepalpolice.gov.np', verified: true },
    vacancyNotices: pendingLink(),
    syllabus: pendingLink(),
    examResults: pendingLink(),
    onlineApplication: { url: 'https://careers.nepalpolice.gov.np', verified: true },
    verifiedAt: '2026-12-21',
  },
  {
    id: 'apf_nepal',
    sector: 'security',
    nameEn: 'Armed Police Force, Nepal (APF)',
    nameNe: 'सशस्त्र प्रहरी बल, नेपाल (APF)',
    shortCode: 'APF',
    scopeLabelEn: 'Security Service · Federal',
    scopeLabelNe: 'सुरक्षा सेवा · संघीय',
    locationEn: 'Halchowk, Kathmandu',
    locationNe: 'हल्चोक, काठमाडौं',
    isFederal: true,
    officialWebsite: { url: 'https://www.apf.gov.np', verified: true },
    vacancyNotices: pendingLink(),
    syllabus: pendingLink(),
    examResults: pendingLink(),
    onlineApplication: { url: 'https://online.apf.gov.np', verified: true },
    verifiedAt: '2026-12-21',
  },
  {
    id: 'nepal_army',
    sector: 'security',
    nameEn: 'Nepal Army',
    nameNe: 'नेपाली सेना',
    shortCode: 'NA',
    scopeLabelEn: 'Defense Service · Federal',
    scopeLabelNe: 'रक्षा सेवा · संघीय',
    locationEn: 'Bhadrakali, Kathmandu',
    locationNe: 'भद्रकाली, काठमाडौं',
    isFederal: true,
    officialWebsite: { url: 'https://www.nepalarmy.mil.np', verified: true },
    vacancyNotices: pendingLink(),
    syllabus: pendingLink(),
    examResults: pendingLink(),
    onlineApplication: { url: 'https://vacancy.nepalarmy.mil.np', verified: true },
    verifiedAt: '2026-12-21',
  },
];

export const loksewaCommissions = officialCommissions.filter((c) => c.sector === 'loksewa');
export const bankingPortals = officialCommissions.filter((c) => c.sector === 'banking');
export const shikshakPortals = officialCommissions.filter((c) => c.sector === 'shikshak');
export const securityPortals = officialCommissions.filter((c) => c.sector === 'security');
