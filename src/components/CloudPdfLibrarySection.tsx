import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  Download,
  Eye,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  Share2,
  Square,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import type { AppLang, CloudPdfDoc, StudyPlanModuleId } from '../types/app';

const MAX_DOWNLOAD_BATCH = 2;

const moduleLabels: Record<'all' | StudyPlanModuleId, string> = {
  all: 'All Modules',
  loksewa: 'Loksewa Sewa',
  banking: 'Banking Sewa',
  shikshak: 'Shikshak Sewa',
  nepal_police: 'Nepal Police',
  apf: 'APF Nepal',
  nepal_army: 'Nepal Army',
  gk_iq: 'GK & IQ',
  library: 'Library',
};

const formatSize = (bytes: number): string => {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

interface CloudPdfLibrarySectionProps {
  lang: AppLang;
  authUser: User | null;
  onOpenAuth: () => void;
  refreshSignal?: number;
}

export function CloudPdfLibrarySection({
  lang,
  authUser,
  onOpenAuth,
  refreshSignal = 0,
}: CloudPdfLibrarySectionProps) {
  const isNe = lang === 'ne';
  const [docs, setDocs] = useState<CloudPdfDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [moduleFilter, setModuleFilter] = useState<'all' | StudyPlanModuleId>('all');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [downloading, setDownloading] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<CloudPdfDoc | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);

  const loadPdfs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/pdfs');
      if (!res.ok) throw new Error('Unable to fetch cloud PDFs.');
      const data = (await res.json()) as { documents?: CloudPdfDoc[] };
      setDocs(Array.isArray(data.documents) ? data.documents : []);
    } catch (err) {
      setStatusMsg({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to load PDFs.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPdfs();
  }, [loadPdfs, refreshSignal]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return docs.filter((d) => {
      const modOk = moduleFilter === 'all' || d.moduleId === moduleFilter;
      const qOk =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.fileName.toLowerCase().includes(q);
      return modOk && qOk;
    });
  }, [docs, moduleFilter, search]);

  const toggleSelect = (id: string) => {
    setStatusMsg(null);
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_DOWNLOAD_BATCH) {
        setStatusMsg({
          kind: 'error',
          text: `Download batch limit: Users can select up to ${MAX_DOWNLOAD_BATCH} PDFs per batch.`,
        });
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleBatchDownload = async () => {
    if (selectedIds.length === 0) {
      setStatusMsg({ kind: 'error', text: 'Select 1 or 2 PDFs to download.' });
      return;
    }
    if (!authUser) {
      setStatusMsg({ kind: 'error', text: 'Please sign in to use batch PDF downloads.' });
      onOpenAuth();
      return;
    }
    setDownloading(true);
    setStatusMsg(null);
    try {
      const token = await authUser.getIdToken();
      const res = await fetch('/api/pdfs/download-batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ids: selectedIds }),
      });
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || 'Batch download failed.');
      }

      const blob = await res.blob();
      const cd = res.headers.get('Content-Disposition') || '';
      const match = cd.match(/filename="([^"]+)"/i);
      const fallbackName =
        selectedIds.length === 1
          ? docs.find((d) => d.id === selectedIds[0])?.fileName || 'nepalone-document.pdf'
          : `nepalone-pdfs-${Date.now()}.zip`;
      const downloadName = match?.[1] || fallbackName;

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = downloadName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      // Record download batch in Firestore (best-effort audit sync)
      try {
        const fileNames = selectedIds
          .map((id) => docs.find((d) => d.id === id)?.fileName)
          .filter((x): x is string => Boolean(x));
        if (fileNames.length === selectedIds.length) {
          await addDoc(collection(db, 'batchLogs'), {
            userId: authUser.uid,
            userEmail: authUser.email || authUser.phoneNumber || 'user',
            type: 'download',
            fileCount: fileNames.length,
            fileNames,
            createdAt: serverTimestamp(),
          });
        }
      } catch {
        // Non-fatal if Firestore rules/quota differ; server batch log is already saved
      }

      setStatusMsg({
        kind: 'success',
        text: `Downloaded ${selectedIds.length} PDF${selectedIds.length > 1 ? 's (bundled as ZIP)' : ''}: ${downloadName}`,
      });
      setSelectedIds([]);
      void loadPdfs();
    } catch (err) {
      setStatusMsg({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Download failed.',
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async (doc: CloudPdfDoc) => {
    const shareUrl = `${window.location.origin}/api/pdfs/${doc.id}/preview`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: doc.title,
          text: `${doc.title} — NepalOne Study PDF`,
          url: shareUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setStatusMsg({ kind: 'success', text: `Link copied for "${doc.title}".` });
    } catch {
      setStatusMsg({ kind: 'error', text: 'Share cancelled or clipboard blocked.' });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#D1DAE8] dark:border-[#1E3A63] pb-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#1646A0] dark:text-[#D4AF37]">
            {isNe ? 'क्लाउड PDF भण्डार · प्रति ब्याच अधिकतम २ डाउनलोड' : 'Cloud PDF Library · Max 2 PDFs per Download Batch'}
          </p>
          <h2 className="text-xl font-bold text-[#071A36] dark:text-white">
            {isNe ? 'व्यवस्थापकद्वारा अपलोड गरिएका अध्ययन PDF हरू' : 'Published Study PDFs'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono tabular-nums text-[#4A5D7A] dark:text-[#9FB2CC]">
            Selected: {selectedIds.length} / {MAX_DOWNLOAD_BATCH}
          </span>
          <button
            type="button"
            disabled={downloading || selectedIds.length === 0}
            onClick={handleBatchDownload}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer disabled:opacity-50"
          >
            {downloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            <span>Download Batch ({selectedIds.length})</span>
          </button>
          <button
            type="button"
            onClick={() => void loadPdfs()}
            aria-label="Refresh cloud PDFs"
            className="p-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F]">
          {(Object.keys(moduleLabels) as Array<'all' | StudyPlanModuleId>).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setModuleFilter(m)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                moduleFilter === m
                  ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                  : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
              }`}
            >
              {moduleLabels[m]}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search study PDFs..."
            className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34]"
          />
        </div>
      </div>

      {statusMsg && (
        <div
          className={`flex items-start gap-2 rounded-lg p-3 text-xs border ${
            statusMsg.kind === 'error'
              ? 'bg-[#FEF2F2] dark:bg-[#3B1218] border-[#FECACA] dark:border-[#7F1D1D] text-[#991B1B] dark:text-[#FCA5A5]'
              : 'bg-[#F0FDF4] dark:bg-[#0D2B1B] border-[#BBF7D0] dark:border-[#166534] text-[#166534] dark:text-[#86EFAC]'
          }`}
        >
          {statusMsg.kind === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#4A5D7A] dark:text-[#9FB2CC]">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Loading published PDFs...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#B7C6DC] dark:border-[#294875] bg-white dark:bg-[#0A1B34] p-8 text-center space-y-1.5">
          <FileText className="w-7 h-7 mx-auto text-[#64748B]" />
          <p className="text-sm font-semibold text-[#071A36] dark:text-white">
            No cloud PDFs published yet
          </p>
          <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
            Admins can upload up to 5 PDFs per batch from the Admin Dashboard. You can also open your own files under My Local PDFs.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((doc) => {
            const checked = selectedIds.includes(doc.id);
            return (
              <article
                key={doc.id}
                className={`rounded-xl border p-4 bg-white dark:bg-[#0A1B34] space-y-3 transition-colors ${
                  checked
                    ? 'border-[#1646A0] dark:border-[#D4AF37]'
                    : 'border-[#D1DAE8] dark:border-[#1E3A63]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => toggleSelect(doc.id)}
                    className="flex items-start gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                  >
                    {checked ? (
                      <CheckSquare className="w-5 h-5 text-[#1646A0] dark:text-[#D4AF37] shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-5 h-5 text-[#64748B] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#071A36] dark:text-white truncate">
                        {doc.title}
                      </h3>
                      <p className="text-[11px] text-[#4A5D7A] dark:text-[#9FB2CC] truncate">
                        {moduleLabels[doc.moduleId] || doc.moduleId} · {doc.category} · {formatSize(doc.sizeBytes)}
                      </p>
                    </div>
                  </button>
                  <span className="text-[11px] font-mono text-[#64748B] shrink-0 tabular-nums">
                    {doc.downloadCount} dl
                  </span>
                </div>

                {doc.description && (
                  <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] line-clamp-2">{doc.description}</p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E2E8F0] dark:border-[#152B4A]">
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(doc)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>
                  <a
                    href={`/api/pdfs/${doc.id}/download`}
                    download={doc.fileName}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md bg-[#071A36] dark:bg-[#D4AF37] text-white dark:text-[#071A36]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Save PDF</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleShare(doc)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      {previewDoc && (
        <div
          data-screenshot-ignore="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
        >
          <div className="w-full max-w-4xl rounded-2xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-4 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#071A36] dark:text-white truncate">
                  {previewDoc.title}
                </h3>
                <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] truncate">
                  {previewDoc.fileName} · {formatSize(previewDoc.sizeBytes)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`/api/pdfs/${previewDoc.id}/download`}
                  download={previewDoc.fileName}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36]"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 rounded-lg hover:bg-[#EAF0F8] dark:hover:bg-[#152B4A] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <iframe
              title={previewDoc.title}
              src={`/api/pdfs/${previewDoc.id}/preview`}
              className="w-full h-[68vh] rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
}
