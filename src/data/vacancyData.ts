export interface StudySessionRecord {
  id: string;
  subjectId: string;
  topicLabel: string;
  durationSeconds: number;
  dateKey: string; // YYYY-MM-DD
  savedAt: string;
}

export type VacancyProvinceId =
  | 'all'
  | 'federal'
  | 'koshi'
  | 'madhesh'
  | 'bagmati'
  | 'gandaki'
  | 'lumbini'
  | 'karnali'
  | 'sudurpashchim';

export type VacancyCategoryId =
  | 'all'
  | 'loksewa'
  | 'banking'
  | 'education'
  | 'nepal_police'
  | 'armed_police_force'
  | 'nepal_army'
  | 'other';

export interface VacancyItem {
  id: string;
  titleEn: string;
  titleNe: string;
  organization: string;
  provinceId: Exclude<VacancyProvinceId, 'all'>;
  category: Exclude<VacancyCategoryId, 'all'>;
  publishedDate: string;
  deadline: string;
  deadlineStatus: string;
  description: string;
  officialUrl: string; // Kept empty unless verified
  isDemo: true;
}

export interface VacancyReminderItem {
  vacancyId: string;
  title: string;
  remindDate: string;
}

export const vacancyProvinces: Array<{ id: VacancyProvinceId; labelEn: string; labelNe: string }> = [
  { id: 'all', labelEn: 'All Scopes', labelNe: 'सबै क्षेत्र' },
  { id: 'federal', labelEn: 'Federal Government', labelNe: 'संघीय सरकार' },
  { id: 'koshi', labelEn: 'Koshi', labelNe: 'कोशी' },
  { id: 'madhesh', labelEn: 'Madhesh', labelNe: 'मधेश' },
  { id: 'bagmati', labelEn: 'Bagmati', labelNe: 'बागमती' },
  { id: 'gandaki', labelEn: 'Gandaki', labelNe: 'गण्डकी' },
  { id: 'lumbini', labelEn: 'Lumbini', labelNe: 'लुम्बिनी' },
  { id: 'karnali', labelEn: 'Karnali', labelNe: 'कर्णाली' },
  { id: 'sudurpashchim', labelEn: 'Sudurpashchim', labelNe: 'सुदूरपश्चिम' },
];

export const vacancyCategories: Array<{ id: VacancyCategoryId; labelEn: string; labelNe: string }> = [
  { id: 'all', labelEn: 'All Categories', labelNe: 'सबै श्रेणी' },
  { id: 'loksewa', labelEn: 'Loksewa Sewa', labelNe: 'लोकसेवा सेवा' },
  { id: 'banking', labelEn: 'Banking Sewa', labelNe: 'बैंकिङ सेवा' },
  { id: 'education', labelEn: 'Shikshak Sewa (TSC)', labelNe: 'शिक्षक सेवा (TSC)' },
  { id: 'nepal_police', labelEn: 'Nepal Police', labelNe: 'नेपाल प्रहरी' },
  { id: 'armed_police_force', labelEn: 'Armed Police Force', labelNe: 'सशस्त्र प्रहरी बल' },
  { id: 'nepal_army', labelEn: 'Nepal Army', labelNe: 'नेपाली सेना' },
  { id: 'other', labelEn: 'Other Gov. Organizations', labelNe: 'अन्य सरकारी निकाय' },
];

/**
 * Separate Official Portal Configuration.
 * Only verified official HTTPS domains are listed. Unverified URLs remain strictly empty ("").
 */
export const officialPortalConfig: Array<{
  categoryId: Exclude<VacancyCategoryId, 'all'>;
  name: string;
  officialUrl: string;
  verified: boolean;
}> = [
  { categoryId: 'loksewa', name: 'Public Service Commission (Loksewa)', officialUrl: 'https://psc.gov.np', verified: true },
  { categoryId: 'banking', name: 'Nepal Rastra Bank (Banking Sewa)', officialUrl: 'https://www.nrb.org.np', verified: true },
  { categoryId: 'education', name: 'Teacher Service Commission (Shikshak Sewa)', officialUrl: 'https://www.tsc.gov.np', verified: true },
  { categoryId: 'nepal_police', name: 'Nepal Police', officialUrl: 'https://www.nepalpolice.gov.np', verified: true },
  { categoryId: 'armed_police_force', name: 'Armed Police Force Nepal', officialUrl: 'https://www.apf.gov.np', verified: true },
  { categoryId: 'nepal_army', name: 'Nepal Army', officialUrl: 'https://www.nepalarmy.mil.np', verified: true },
  { categoryId: 'other', name: 'Other Government Organizations', officialUrl: '', verified: false },
];

export const demoVacancyRecords: VacancyItem[] = [
  {
    id: 'demo_v_fed_1',
    titleEn: 'Demo – Not a Real Vacancy: Federal Administrative Sample',
    titleNe: 'डेमो – वास्तविक विज्ञापन होइन: संघीय प्रशासन नमूना',
    organization: 'Demo Placeholder Body',
    provinceId: 'federal',
    category: 'loksewa',
    publishedDate: 'Demo (Unpublished)',
    deadline: 'No real deadline',
    deadlineStatus: 'Demo – Not a Real Vacancy',
    description: 'Sample layout record demonstrating how verified Federal Government vacancy notices will render when a verified backend API is connected.',
    officialUrl: '',
    isDemo: true,
  },
  {
    id: 'demo_v_bag_1',
    titleEn: 'Demo – Not a Real Vacancy: Banking Trainee Sample',
    titleNe: 'डेमो – वास्तविक विज्ञापन होइन: बैंकिङ प्रशिक्षार्थी नमूना',
    organization: 'Demo Financial Institution',
    provinceId: 'bagmati',
    category: 'banking',
    publishedDate: 'Demo (Unpublished)',
    deadline: 'No real deadline',
    deadlineStatus: 'Demo – Not a Real Vacancy',
    description: 'Sample layout record only. All vacancy browsing, bookmarking, and reminders remain FREE for every user.',
    officialUrl: '',
    isDemo: true,
  },
  {
    id: 'demo_v_kos_1',
    titleEn: 'Demo – Not a Real Vacancy: Education Track Sample',
    titleNe: 'डेमो – वास्तविक विज्ञापन होइन: शिक्षा क्षेत्र नमूना',
    organization: 'Demo Education Board',
    provinceId: 'koshi',
    category: 'education',
    publishedDate: 'Demo (Unpublished)',
    deadline: 'No real deadline',
    deadlineStatus: 'Demo – Not a Real Vacancy',
    description: 'Placeholder record showing provincial filtering and detail view. No official application links are fabricated.',
    officialUrl: '',
    isDemo: true,
  },
  {
    id: 'demo_v_gan_1',
    titleEn: 'Demo – Not a Real Vacancy: Security Forces Sample',
    titleNe: 'डेमो – वास्तविक विज्ञापन होइन: सुरक्षा निकाय नमूना',
    organization: 'Demo Security Placeholder',
    provinceId: 'gandaki',
    category: 'nepal_police',
    publishedDate: 'Demo (Unpublished)',
    deadline: 'No real deadline',
    deadlineStatus: 'Demo – Not a Real Vacancy',
    description: 'Demonstrates category filtering, bookmarking, and reminder saving without inventing official dates or URLs.',
    officialUrl: '',
    isDemo: true,
  },
];
