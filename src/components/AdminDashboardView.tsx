import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  AlertCircle,
  Bell,
  Briefcase,
  CheckCircle2,
  FileUp,
  Loader2,
  Lock,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { ADMIN_EMAIL, db, isVerifiedAdminUser } from '../firebase';
import { isSafeOfficialGovUrl } from '../data/officialLinksData';
import type {
  AdminAnnouncementRecord,
  CloudPdfDoc,
  CloudVacancyRecord,
  StudyPlanModuleId,
} from '../types/app';

const MAX_UPLOAD_BATCH = 5;

interface BatchLogEntry {
  id: string;
  userId: string;
  userEmail: string;
  type: 'upload' | 'download';
  fileCount: number;
  fileNames: string[];
  createdAt: string;
}

interface HealthInfo {
  status: string;
  geminiConfigured: boolean;
  pdfCount: number;
  maxUploadBatch: number;
  maxDownloadBatch: number;
  authConfigured: boolean;
}

interface AdminDashboardViewProps {
  authUser: User | null;
  onOpenAuth: () => void;
  onDataChanged: () => void;
}

export function AdminDashboardView({
  authUser,
  onOpenAuth,
  onDataChanged,
}: AdminDashboardViewProps) {
  const isAdmin = isVerifiedAdminUser(authUser);
  const [tab, setTab] = useState<'pdfs' | 'vacancies' | 'announcements' | 'batches'>('pdfs');
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // PDF upload state
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [pdfModule, setPdfModule] = useState<StudyPlanModuleId>('loksewa');
  const [pdfCategory, setPdfCategory] = useState('Study Note');
  const [pdfDesc, setPdfDesc] = useState('');
  const [cloudPdfs, setCloudPdfs] = useState<CloudPdfDoc[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Vacancy manager state
  const [vacancies, setVacancies] = useState<CloudVacancyRecord[]>([]);
  const [vacTitleEn, setVacTitleEn] = useState('');
  const [vacTitleNe, setVacTitleNe] = useState('');
  const [vacOrg, setVacOrg] = useState('');
  const [vacProvince, setVacProvince] = useState<CloudVacancyRecord['provinceId']>('federal');
  const [vacCat, setVacCat] = useState<CloudVacancyRecord['category']>('loksewa');
  const [vacDeadline, setVacDeadline] = useState('');
  const [vacUrl, setVacUrl] = useState('');
  const [vacDesc, setVacDesc] = useState('');

  // Announcements state
  const [announcements, setAnnouncements] = useState<AdminAnnouncementRecord[]>([]);
  const [annTitleEn, setAnnTitleEn] = useState('');
  const [annTitleNe, setAnnTitleNe] = useState('');
  const [annBodyEn, setAnnBodyEn] = useState('');
  const [annModule, setAnnModule] = useState<AdminAnnouncementRecord['moduleId']>('all');

  // Health & batch logs
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [batchLogs, setBatchLogs] = useState<BatchLogEntry[]>([]);

  const loadAdminData = useCallback(async () => {
    if (!authUser || !isAdmin) return;
    try {
      const [hRes, pRes] = await Promise.all([fetch('/api/health'), fetch('/api/pdfs')]);
      if (hRes.ok) setHealth((await hRes.json()) as HealthInfo);
      if (pRes.ok) {
        const pData = (await pRes.json()) as { documents?: CloudPdfDoc[] };
        setCloudPdfs(Array.isArray(pData.documents) ? pData.documents : []);
      }

      const token = await authUser.getIdToken();
      const bRes = await fetch('/api/admin/batches', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (bRes.ok) {
        const bData = (await bRes.json()) as { batches?: BatchLogEntry[] };
        setBatchLogs(Array.isArray(bData.batches) ? bData.batches : []);
      }

      const vSnap = await getDocs(query(collection(db, 'vacancies'), orderBy('createdAt', 'desc'), limit(50)));
      setVacancies(
        vSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CloudVacancyRecord, 'id' | 'createdAt'>),
          createdAt: String(d.data().createdAt?.toDate?.()?.toISOString?.() || ''),
        }))
      );

      const aSnap = await getDocs(query(collection(db, 'adminAnnouncements'), orderBy('createdAt', 'desc'), limit(50)));
      setAnnouncements(
        aSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AdminAnnouncementRecord, 'id' | 'createdAt'>),
          createdAt: String(d.data().createdAt?.toDate?.()?.toISOString?.() || ''),
        }))
      );
    } catch {
      // Non-fatal partial load
    }
  }, [authUser, isAdmin]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  if (!authUser || !isAdmin) {
    return (
      <div className="max-w-lg mx-auto rounded-2xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-[#EAF0F8] dark:bg-[#152B4A] mx-auto flex items-center justify-center text-[#1646A0] dark:text-[#D4AF37]">
          <Lock className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-[#071A36] dark:text-white">Admin Dashboard</h1>
          <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] leading-relaxed">
            Restricted access. Sign in with the verified administrator Google account ({ADMIN_EMAIL}) to upload PDF batches (max 5/batch), publish vacancies, manage announcements, and view batch logs.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAuth}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-lg bg-[#071A36] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{authUser ? 'Switch to Admin Account' : 'Sign In as Admin'}</span>
        </button>
      </div>
    );
  }

  const handleFilePick = (fileList: FileList | null) => {
    setFeedback(null);
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    if (files.length > MAX_UPLOAD_BATCH) {
      setFeedback({
        kind: 'error',
        text: `Batch limit exceeded: Admins can upload up to ${MAX_UPLOAD_BATCH} PDFs per batch (you selected ${files.length}).`,
      });
      return;
    }
    const invalid = files.find((f) => !f.name.toLowerCase().endsWith('.pdf'));
    if (invalid) {
      setFeedback({ kind: 'error', text: `"${invalid.name}" is not a .pdf file.` });
      return;
    }
    setSelectedFiles(files);
  };

  const handleUploadBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFiles.length === 0) {
      setFeedback({ kind: 'error', text: 'Select 1 to 5 PDF files first.' });
      return;
    }
    if (selectedFiles.length > MAX_UPLOAD_BATCH) {
      setFeedback({ kind: 'error', text: `Maximum ${MAX_UPLOAD_BATCH} PDFs allowed per batch.` });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const token = await authUser.getIdToken();
      const form = new FormData();
      selectedFiles.forEach((f) => form.append('pdfs', f));
      form.append('moduleId', pdfModule);
      form.append('category', pdfCategory.trim() || 'Study Note');
      form.append('description', pdfDesc.trim());

      const res = await fetch('/api/pdfs/upload-batch', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      const payload = (await res.json()) as {
        error?: string;
        batchId?: string;
        uploadedCount?: number;
        documents?: CloudPdfDoc[];
      };
      if (!res.ok) throw new Error(payload.error || 'Upload failed.');

      // Mirror metadata + batch audit log into Firestore
      const docs = payload.documents || [];
      for (const d of docs) {
        try {
          await setDoc(doc(db, 'pdfDocuments', d.id), {
            id: d.id,
            title: d.title,
            moduleId: d.moduleId,
            category: d.category,
            description: d.description || '',
            fileName: d.fileName,
            sizeBytes: d.sizeBytes,
            batchId: d.batchId,
            uploadedBy: authUser.uid,
            downloadCount: 0,
            createdAt: serverTimestamp(),
          });
        } catch {
          // Non-fatal mirror failure
        }
      }
      try {
        await addDoc(collection(db, 'batchLogs'), {
          userId: authUser.uid,
          userEmail: authUser.email || '',
          type: 'upload',
          fileCount: docs.length,
          fileNames: docs.map((d) => d.fileName),
          createdAt: serverTimestamp(),
        });
      } catch {
        // Non-fatal mirror failure
      }

      setFeedback({
        kind: 'success',
        text: `Successfully uploaded batch of ${payload.uploadedCount} PDF${(payload.uploadedCount || 0) > 1 ? 's' : ''}!`,
      });
      setSelectedFiles([]);
      setPdfDesc('');
      onDataChanged();
      void loadAdminData();
    } catch (err) {
      setFeedback({ kind: 'error', text: err instanceof Error ? err.message : 'Batch upload failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePdf = async (id: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const token = await authUser.getIdToken();
      const res = await fetch(`/api/pdfs/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(d.error || 'Delete failed.');
      }
      try {
        await deleteDoc(doc(db, 'pdfDocuments', id));
      } catch {
        // Ignore if not mirrored
      }
      setFeedback({ kind: 'success', text: 'PDF removed successfully.' });
      onDataChanged();
      void loadAdminData();
    } catch (err) {
      setFeedback({ kind: 'error', text: err instanceof Error ? err.message : 'Failed to delete PDF.' });
    } finally {
      setBusy(false);
    }
  };

  const handleAddVacancy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vacTitleEn.trim() || !vacOrg.trim() || !vacDeadline.trim()) return;
    if (vacUrl.trim() && !isSafeOfficialGovUrl(vacUrl.trim())) {
      setFeedback({
        kind: 'error',
        text: 'Official URL must be HTTPS on a verified .gov.np, .mil.np, NRB, RBB, or Nepal Bank domain (or leave blank).',
      });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      await addDoc(collection(db, 'vacancies'), {
        titleEn: vacTitleEn.trim().slice(0, 180),
        titleNe: vacTitleNe.trim().slice(0, 180),
        organization: vacOrg.trim().slice(0, 140),
        provinceId: vacProvince,
        category: vacCat,
        publishedDate: new Date().toISOString().slice(0, 10),
        deadline: vacDeadline.trim().slice(0, 32),
        description: vacDesc.trim().slice(0, 800),
        officialUrl: vacUrl.trim().slice(0, 300),
        createdBy: authUser.uid,
        createdAt: serverTimestamp(),
      });
      setVacTitleEn('');
      setVacTitleNe('');
      setVacOrg('');
      setVacDeadline('');
      setVacUrl('');
      setVacDesc('');
      setFeedback({ kind: 'success', text: 'Vacancy notice published to Firestore.' });
      onDataChanged();
      void loadAdminData();
    } catch (err) {
      setFeedback({ kind: 'error', text: err instanceof Error ? err.message : 'Failed to publish vacancy.' });
    } finally {
      setBusy(false);
    }
  };

  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitleEn.trim() || !annBodyEn.trim()) return;
    setBusy(true);
    setFeedback(null);
    try {
      await addDoc(collection(db, 'adminAnnouncements'), {
        titleEn: annTitleEn.trim().slice(0, 140),
        titleNe: annTitleNe.trim().slice(0, 140),
        bodyEn: annBodyEn.trim().slice(0, 500),
        moduleId: annModule,
        createdBy: authUser.uid,
        createdAt: serverTimestamp(),
      });
      setAnnTitleEn('');
      setAnnTitleNe('');
      setAnnBodyEn('');
      setFeedback({ kind: 'success', text: 'Announcement published to all user notifications.' });
      onDataChanged();
      void loadAdminData();
    } catch (err) {
      setFeedback({ kind: 'error', text: err instanceof Error ? err.message : 'Failed to publish announcement.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#D1DAE8] dark:border-[#1E3A63] pb-5">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#15803D] dark:text-[#4ADE80]">
            Verified Admin · {authUser.email}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[#071A36] dark:text-white">
            NepalOne Admin Dashboard
          </h1>
          <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
            Upload max 5 PDFs per batch · Users download max 2 PDFs per batch · Manage vacancies & announcements
          </p>
        </div>

        <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F]">
          {(
            [
              ['pdfs', 'PDF Batches (5)'],
              ['vacancies', 'Vacancies'],
              ['announcements', 'Announcements'],
              ['batches', 'Logs & Health'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                tab === id
                  ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                  : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {feedback && (
        <div
          className={`flex items-start gap-2 rounded-lg p-3 text-xs border ${
            feedback.kind === 'error'
              ? 'bg-[#FEF2F2] dark:bg-[#3B1218] border-[#FECACA] dark:border-[#7F1D1D] text-[#991B1B] dark:text-[#FCA5A5]'
              : 'bg-[#F0FDF4] dark:bg-[#0D2B1B] border-[#BBF7D0] dark:border-[#166534] text-[#166534] dark:text-[#86EFAC]'
          }`}
        >
          {feedback.kind === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {tab === 'pdfs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleUploadBatch}
            className="lg:col-span-5 rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-5 space-y-4"
          >
            <div className="flex items-center gap-2">
              <FileUp className="w-5 h-5 text-[#1646A0] dark:text-[#D4AF37]" />
              <h2 className="text-sm font-bold text-[#071A36] dark:text-white">
                Batch Upload PDFs (Max 5 per Batch)
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs space-y-1">
                <span className="text-[#4A5D7A] dark:text-[#9FB2CC]">Module</span>
                <select
                  value={pdfModule}
                  onChange={(e) => setPdfModule(e.target.value as StudyPlanModuleId)}
                  className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#071A36]"
                >
                  <option value="loksewa">Loksewa Sewa</option>
                  <option value="banking">Banking Sewa</option>
                  <option value="shikshak">Shikshak Sewa (TSC)</option>
                  <option value="nepal_police">Nepal Police</option>
                  <option value="apf">APF Nepal</option>
                  <option value="nepal_army">Nepal Army</option>
                  <option value="gk_iq">GK & IQ</option>
                  <option value="library">Digital Library</option>
                </select>
              </label>
              <label className="text-xs space-y-1">
                <span className="text-[#4A5D7A] dark:text-[#9FB2CC]">Category</span>
                <input
                  value={pdfCategory}
                  onChange={(e) => setPdfCategory(e.target.value)}
                  placeholder="Syllabus / Notes / Paper"
                  className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent"
                />
              </label>
            </div>

            <label className="block text-xs space-y-1">
              <span className="text-[#4A5D7A] dark:text-[#9FB2CC]">Description (optional)</span>
              <input
                value={pdfDesc}
                onChange={(e) => setPdfDesc(e.target.value)}
                maxLength={400}
                placeholder="Brief study description..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent"
              />
            </label>

            <div className="rounded-lg border border-dashed border-[#8AA2C7] dark:border-[#294875] p-4 text-center space-y-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] text-xs font-semibold cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Select 1–5 PDF Files</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="application/pdf"
                className="hidden"
                onChange={(e) => {
                  handleFilePick(e.target.files);
                  e.target.value = '';
                }}
              />
              <p className="text-[11px] text-[#4A5D7A] dark:text-[#9FB2CC]">
                Max 15 MB each · Strict PDF magic-byte check
              </p>
              {selectedFiles.length > 0 && (
                <ul className="text-left text-xs space-y-1 pt-2 border-t border-[#E2E8F0] dark:border-[#152B4A]">
                  {selectedFiles.map((f, i) => (
                    <li key={i} className="truncate font-mono text-[11px]">
                      {i + 1}. {f.name} ({Math.max(1, Math.round(f.size / 1024))} KB)
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button
              type="submit"
              disabled={busy || selectedFiles.length === 0}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-lg bg-[#071A36] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer disabled:opacity-50"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              <span>Upload Batch ({selectedFiles.length} / {MAX_UPLOAD_BATCH})</span>
            </button>
          </form>

          <section className="lg:col-span-7 rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#071A36] dark:text-white">
              Published PDFs ({cloudPdfs.length})
            </h2>
            {cloudPdfs.length === 0 ? (
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] py-6 text-center">
                No PDFs uploaded yet. Use the batch uploader on the left to publish study PDFs.
              </p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#152B4A]">
                {cloudPdfs.map((docItem) => (
                  <div key={docItem.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#071A36] dark:text-white truncate">{docItem.title}</p>
                      <p className="text-[#4A5D7A] dark:text-[#9FB2CC] truncate">
                        {docItem.moduleId} · {docItem.category} · {docItem.downloadCount} downloads
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleDeletePdf(docItem.id)}
                      className="p-1.5 text-[#DC2626] hover:bg-[#FEF2F2] dark:hover:bg-[#3B1218] rounded-md cursor-pointer"
                      aria-label="Delete PDF"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {tab === 'vacancies' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddVacancy}
            className="lg:col-span-5 rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-5 space-y-3"
          >
            <h2 className="inline-flex items-center gap-2 text-sm font-bold">
              <Briefcase className="w-4 h-4 text-[#1646A0] dark:text-[#D4AF37]" />
              <span>Publish Verified Vacancy</span>
            </h2>
            <input
              required
              value={vacTitleEn}
              onChange={(e) => setVacTitleEn(e.target.value)}
              placeholder="Vacancy title (English)"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent"
            />
            <input
              value={vacTitleNe}
              onChange={(e) => setVacTitleNe(e.target.value)}
              placeholder="Vacancy title (Nepali, optional)"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent"
            />
            <input
              required
              value={vacOrg}
              onChange={(e) => setVacOrg(e.target.value)}
              placeholder="Organization (e.g., Public Service Commission)"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={vacProvince}
                onChange={(e) => setVacProvince(e.target.value as CloudVacancyRecord['provinceId'])}
                className="px-2.5 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#071A36]"
              >
                <option value="federal">Federal</option>
                <option value="koshi">Koshi</option>
                <option value="madhesh">Madhesh</option>
                <option value="bagmati">Bagmati</option>
                <option value="gandaki">Gandaki</option>
                <option value="lumbini">Lumbini</option>
                <option value="karnali">Karnali</option>
                <option value="sudurpashchim">Sudurpashchim</option>
              </select>
              <select
                value={vacCat}
                onChange={(e) => setVacCat(e.target.value as CloudVacancyRecord['category'])}
                className="px-2.5 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#071A36]"
              >
                <option value="loksewa">Loksewa</option>
                <option value="banking">Banking</option>
                <option value="education">Shikshak (TSC)</option>
                <option value="nepal_police">Nepal Police</option>
                <option value="armed_police_force">APF Nepal</option>
                <option value="nepal_army">Nepal Army</option>
                <option value="other">Other</option>
              </select>
            </div>
            <input
              type="date"
              required
              value={vacDeadline}
              onChange={(e) => setVacDeadline(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent"
            />
            <input
              type="url"
              value={vacUrl}
              onChange={(e) => setVacUrl(e.target.value)}
              placeholder="Official HTTPS URL (.gov.np / .mil.np)"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent"
            />
            <textarea
              value={vacDesc}
              onChange={(e) => setVacDesc(e.target.value)}
              rows={2}
              placeholder="Summary & notice details..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent resize-none"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 text-xs font-bold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
            >
              Publish Vacancy Notice
            </button>
          </form>

          <div className="lg:col-span-7 rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-5 space-y-3">
            <h2 className="text-sm font-bold">Published Vacancies ({vacancies.length})</h2>
            {vacancies.length === 0 ? (
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] py-6 text-center">No live vacancies published yet.</p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#152B4A]">
                {vacancies.map((v) => (
                  <div key={v.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{v.titleEn}</p>
                      <p className="text-[#4A5D7A] dark:text-[#9FB2CC]">
                        {v.organization} · {v.provinceId} · Deadline: {v.deadline}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteDoc(doc(db, 'vacancies', v.id));
                        onDataChanged();
                        void loadAdminData();
                      }}
                      className="p-1.5 text-[#DC2626] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'announcements' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddAnnouncement}
            className="lg:col-span-5 rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-5 space-y-3"
          >
            <h2 className="inline-flex items-center gap-2 text-sm font-bold">
              <Bell className="w-4 h-4 text-[#1646A0] dark:text-[#D4AF37]" />
              <span>Publish Announcement</span>
            </h2>
            <input
              required
              value={annTitleEn}
              onChange={(e) => setAnnTitleEn(e.target.value)}
              placeholder="Title (English)"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent"
            />
            <input
              value={annTitleNe}
              onChange={(e) => setAnnTitleNe(e.target.value)}
              placeholder="Title (Nepali, optional)"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent"
            />
            <select
              value={annModule}
              onChange={(e) => setAnnModule(e.target.value as AdminAnnouncementRecord['moduleId'])}
              className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#071A36]"
            >
              <option value="all">All Users</option>
              <option value="loksewa">Loksewa Sewa</option>
              <option value="banking">Banking Sewa</option>
              <option value="shikshak">Shikshak Sewa</option>
              <option value="nepal_police">Nepal Police</option>
              <option value="apf">APF Nepal</option>
              <option value="nepal_army">Nepal Army</option>
              <option value="library">Digital Library</option>
            </select>
            <textarea
              required
              rows={3}
              value={annBodyEn}
              onChange={(e) => setAnnBodyEn(e.target.value)}
              placeholder="Message shown in notification bell..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent resize-none"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 text-xs font-bold rounded-lg bg-[#071A36] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
            >
              Publish Notification
            </button>
          </form>

          <div className="lg:col-span-7 rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-5 space-y-3">
            <h2 className="text-sm font-bold">Active Announcements ({announcements.length})</h2>
            {announcements.length === 0 ? (
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] py-6 text-center">No announcements yet.</p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#152B4A]">
                {announcements.map((a) => (
                  <div key={a.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{a.titleEn}</p>
                      <p className="text-[#4A5D7A] dark:text-[#9FB2CC]">{a.bodyEn}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteDoc(doc(db, 'adminAnnouncements', a.id));
                        onDataChanged();
                        void loadAdminData();
                      }}
                      className="p-1.5 text-[#DC2626] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'batches' && (
        <div className="space-y-5">
          {health && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-5 text-xs">
              <div>
                <p className="text-[#4A5D7A] dark:text-[#9FB2CC]">Server Status</p>
                <p className="text-base font-bold text-[#15803D] dark:text-[#4ADE80] capitalize">{health.status}</p>
              </div>
              <div>
                <p className="text-[#4A5D7A] dark:text-[#9FB2CC]">Gemini Live AI</p>
                <p className={`text-base font-bold ${health.geminiConfigured ? 'text-[#15803D] dark:text-[#4ADE80]' : 'text-[#B45309] dark:text-[#FBBF24]'}`}>
                  {health.geminiConfigured ? 'Connected' : 'Key Missing'}
                </p>
              </div>
              <div>
                <p className="text-[#4A5D7A] dark:text-[#9FB2CC]">Cloud PDFs Stored</p>
                <p className="text-base font-bold font-mono">{health.pdfCount}</p>
              </div>
              <div>
                <p className="text-[#4A5D7A] dark:text-[#9FB2CC]">Batch Limits</p>
                <p className="text-base font-bold font-mono">
                  {health.maxUploadBatch} up / {health.maxDownloadBatch} dl
                </p>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-5 space-y-3">
            <h2 className="text-sm font-bold">Recent Upload & Download Batches ({batchLogs.length})</h2>
            {batchLogs.length === 0 ? (
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] py-4">No batch activity recorded yet.</p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#152B4A] text-xs">
                {batchLogs.map((b) => (
                  <div key={b.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <span className={`font-semibold uppercase mr-2 ${b.type === 'upload' ? 'text-[#1646A0] dark:text-[#D4AF37]' : 'text-[#15803D] dark:text-[#4ADE80]'}`}>
                        {b.type}
                      </span>
                      <span className="font-mono">{b.fileCount} file{b.fileCount > 1 ? 's' : ''}</span>
                      <p className="text-[#4A5D7A] dark:text-[#9FB2CC] truncate max-w-lg">
                        {b.fileNames.join(', ')}
                      </p>
                    </div>
                    <span className="text-[#64748B] font-mono tabular-nums">
                      {b.userEmail} · {new Date(b.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
