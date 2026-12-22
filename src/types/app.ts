export type AppLang = 'en' | 'ne';

export type MainModuleId =
  | 'loksewa'
  | 'banking'
  | 'shikshak'
  | 'nepal_police'
  | 'apf'
  | 'nepal_army'
  | 'library';

export type ExamModuleId = Exclude<MainModuleId, 'library'>;

export type StudyPlanModuleId =
  | 'loksewa'
  | 'banking'
  | 'shikshak'
  | 'nepal_police'
  | 'apf'
  | 'nepal_army'
  | 'gk_iq'
  | 'library';

export interface CloudPdfDoc {
  id: string;
  title: string;
  moduleId: StudyPlanModuleId;
  category: string;
  description: string;
  fileName: string;
  sizeBytes: number;
  batchId: string;
  uploadedBy: string;
  uploaderEmail?: string;
  downloadCount: number;
  createdAt: string;
}

export interface StudyPlanTaskRecord {
  id: string;
  ownerId?: string;
  title: string;
  moduleId: StudyPlanModuleId;
  targetDate: string;
  durationMinutes: number;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  notes?: string;
}

export interface AdminAnnouncementRecord {
  id: string;
  titleEn: string;
  titleNe?: string;
  bodyEn: string;
  moduleId: 'all' | StudyPlanModuleId;
  createdAt: string;
}

export interface CloudVacancyRecord {
  id: string;
  titleEn: string;
  titleNe?: string;
  organization: string;
  provinceId: 'federal' | 'koshi' | 'madhesh' | 'bagmati' | 'gandaki' | 'lumbini' | 'karnali' | 'sudurpashchim';
  category: 'loksewa' | 'banking' | 'education' | 'nepal_police' | 'armed_police_force' | 'nepal_army' | 'other';
  publishedDate?: string;
  deadline: string;
  description?: string;
  officialUrl?: string;
  createdAt: string;
}
