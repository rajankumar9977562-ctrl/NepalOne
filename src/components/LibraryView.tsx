import { useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Heart,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type { AppLang } from '../types/app';

export interface LibraryDocRecord {
  id: string;
  title: string;
  authorOrSource: string;
  category: string;
  fileName: string;
  fileSizeBytes: number;
  totalPages: number;
  lastPage: number;
  isSaved: boolean;
  isFavorite: boolean;
  bookmarkedPages: number[];
  lastOpenedAt: number | null;
  addedAt: number;
}

type LibraryFilterTab = 'all' | 'recent' | 'favorites' | 'continue';

interface LibraryViewProps {
  lang: AppLang;
  documents: LibraryDocRecord[];
  initialDocId?: string | null;
  onAddDocument: (doc: LibraryDocRecord, file: File) => void;
  onAttachFile: (docId: string, file: File) => void;
  onUpdateDocument: (docId: string, updater: (doc: LibraryDocRecord) => LibraryDocRecord) => void;
  onDeleteDocument: (docId: string) => void;
  blobUrls: Record<string, string>;
}

const calcProgress = (lastPage: number, totalPages: number): number => {
  if (totalPages <= 0) return 0;
  const clamped = Math.min(Math.max(lastPage, 1), totalPages);
  return Math.min(100, Math.max(0, Math.round((clamped / totalPages) * 100)));
};

const formatSize = (bytes: number): string => {
  if (bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const categoryOptions = ['Loksewa Sewa', 'Banking Sewa', 'Shikshak Sewa (TSC)', 'Security Services', 'GK & IQ Reference'];

export function LibraryView({
  lang,
  documents,
  initialDocId = null,
  onAddDocument,
  onAttachFile,
  onUpdateDocument,
  onDeleteDocument,
  blobUrls,
}: LibraryViewProps) {
  const [filterTab, setFilterTab] = useState<LibraryFilterTab>('all');
  const [docSearch, setDocSearch] = useState('');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(initialDocId);
  const [readerOpen, setReaderOpen] = useState(false);
  const [sourceInput, setSourceInput] = useState('Personal Study Copy');
  const [categoryInput, setCategoryInput] = useState(categoryOptions[0]);
  const [totalPagesInput, setTotalPagesInput] = useState('10');
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const reattachInputRef = useRef<HTMLInputElement | null>(null);

  const selectedDoc = useMemo(
    () => documents.find((d) => d.id === selectedDocId) || null,
    [documents, selectedDocId]
  );

  const filteredDocs = useMemo(() => {
    const q = docSearch.trim().toLowerCase();
    return documents
      .filter((doc) => {
        const matchesTab =
          filterTab === 'recent'
            ? doc.lastOpenedAt !== null
            : filterTab === 'favorites'
              ? doc.isFavorite
              : filterTab === 'continue'
                ? doc.lastOpenedAt !== null && doc.lastPage < doc.totalPages
                : doc.isSaved;
        const matchesSearch =
          !q ||
          doc.title.toLowerCase().includes(q) ||
          doc.authorOrSource.toLowerCase().includes(q) ||
          doc.category.toLowerCase().includes(q) ||
          doc.fileName.toLowerCase().includes(q);
        return matchesTab && matchesSearch;
      })
      .sort((a, b) => {
        if (filterTab === 'recent' || filterTab === 'continue') {
          return (b.lastOpenedAt || 0) - (a.lastOpenedAt || 0);
        }
        return b.addedAt - a.addedAt;
      });
  }, [documents, filterTab, docSearch]);

  const handlePdfSelected = (file: File | undefined) => {
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setUploadNotice('Please select a valid PDF document (.pdf).');
      return;
    }
    const parsedPages = Math.max(1, parseInt(totalPagesInput, 10) || 1);
    const id = `doc_${Date.now()}`;
    const cleanTitle = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ');
    const newDoc: LibraryDocRecord = {
      id,
      title: cleanTitle || file.name,
      authorOrSource: sourceInput.trim() || 'Personal Study Copy',
      category: categoryInput,
      fileName: file.name,
      fileSizeBytes: file.size,
      totalPages: parsedPages,
      lastPage: 1,
      isSaved: true,
      isFavorite: false,
      bookmarkedPages: [],
      lastOpenedAt: Date.now(),
      addedAt: Date.now(),
    };
    onAddDocument(newDoc, file);
    setSelectedDocId(id);
    setReaderOpen(true);
    setUploadNotice(`Added "${file.name}". Reading progress is saved locally.`);
  };

  const handleOpenReader = (doc: LibraryDocRecord) => {
    setSelectedDocId(doc.id);
    setReaderOpen(true);
    onUpdateDocument(doc.id, (prev) => ({ ...prev, lastOpenedAt: Date.now() }));
  };

  const toggleBookmarkPage = (doc: LibraryDocRecord, page: number) => {
    onUpdateDocument(doc.id, (prev) => {
      const exists = prev.bookmarkedPages.includes(page);
      const next = exists
        ? prev.bookmarkedPages.filter((p) => p !== page)
        : [...prev.bookmarkedPages, page].sort((a, b) => a - b);
      return { ...prev, bookmarkedPages: next };
    });
  };

  const setLastPage = (doc: LibraryDocRecord, page: number) => {
    const clamped = Math.min(Math.max(1, page), Math.max(1, doc.totalPages));
    onUpdateDocument(doc.id, (prev) => ({
      ...prev,
      lastPage: clamped,
      lastOpenedAt: Date.now(),
    }));
  };

  const activeBlobUrl = selectedDoc ? blobUrls[selectedDoc.id] : undefined;

  return (
    <div className="space-y-8">
      {/* Header & Honest Notice */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#D1DAE8] dark:border-[#1E3A63] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#1646A0] dark:text-[#D4AF37]">
            {lang === 'ne' ? 'डिजिटल पुस्तकालय · स्थानीय PDF मात्र' : 'Digital Library · Permitted Local PDFs Only'}
          </p>
          <h1 className={`text-3xl font-bold tracking-tight text-[#071A36] dark:text-white ${lang === 'ne' ? 'font-ne' : ''}`}>
            {lang === 'ne' ? 'PDF पुस्तकालय र पाठक' : 'PDF Library & Reader'}
          </h1>
          <p className="text-sm text-[#4A5D7A] dark:text-[#9FB2CC] max-w-2xl">
            Add your own permitted PDFs to read, bookmark pages, and track progress. On Android, files are accessed through Storage Access Framework (OpenDocument). No copyrighted books are bundled or invented.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#071A36] hover:bg-[#0D264C] dark:bg-[#D4AF37] dark:hover:bg-[#E2C35D] text-white dark:text-[#071A36] text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
        >
          <Upload className="w-4 h-4" />
          <span>Add Local PDF</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => {
            handlePdfSelected(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </section>

      {/* Upload Metadata Controls */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white dark:bg-[#0A1B34] border border-[#D1DAE8] dark:border-[#1E3A63] rounded-xl p-4">
        <label className="space-y-1 text-xs">
          <span className="text-[#4A5D7A] dark:text-[#9FB2CC] font-medium">Source / Author label for next upload</span>
          <input
            type="text"
            value={sourceInput}
            onChange={(e) => setSourceInput(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent text-sm text-[#071A36] dark:text-white"
            placeholder="e.g., Personal Notes"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="text-[#4A5D7A] dark:text-[#9FB2CC] font-medium">Category</span>
          <select
            value={categoryInput}
            onChange={(e) => setCategoryInput(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#071A36] text-sm text-[#071A36] dark:text-white"
          >
            {categoryOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-xs">
          <span className="text-[#4A5D7A] dark:text-[#9FB2CC] font-medium">Total Pages (editable in details)</span>
          <input
            type="number"
            min={1}
            value={totalPagesInput}
            onChange={(e) => setTotalPagesInput(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent text-sm tabular-nums text-[#071A36] dark:text-white"
          />
        </label>
        {uploadNotice && (
          <p className="md:col-span-3 text-xs text-[#15803D] dark:text-[#4ADE80]">{uploadNotice}</p>
        )}
      </section>

      {/* Filter Bar & Document Search */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F] w-fit">
          {(
            [
              ['all', 'All Saved'],
              ['recent', 'Recently Opened'],
              ['favorites', 'Favorites'],
              ['continue', 'Continue Reading'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilterTab(id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                filterTab === id
                  ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                  : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#4A5D7A] dark:text-[#9FB2CC] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={docSearch}
            onChange={(e) => setDocSearch(e.target.value)}
            placeholder="Search library documents..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34]"
          />
        </div>
      </section>

      {/* Library Grid + Details / Reader Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 space-y-3">
          {filteredDocs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#B7C6DC] dark:border-[#294875] bg-white dark:bg-[#0A1B34] p-8 text-center space-y-2">
              <FileText className="w-7 h-7 mx-auto text-[#4A5D7A] dark:text-[#9FB2CC]" />
              <p className="text-sm font-semibold text-[#071A36] dark:text-white">
                {documents.length === 0
                  ? 'No PDF documents added yet'
                  : 'No documents match this view'}
              </p>
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] leading-relaxed">
                {documents.length === 0
                  ? 'Select a permitted local PDF file above to start reading, bookmark pages, and track progress. NepalOne does not distribute copyrighted or unavailable PDFs.'
                  : 'Try switching tabs or clearing your document search query.'}
              </p>
            </div>
          ) : (
            filteredDocs.map((doc) => {
              const pct = calcProgress(doc.lastPage, doc.totalPages);
              const active = selectedDocId === doc.id;
              return (
                <article
                  key={doc.id}
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`rounded-xl border p-4 cursor-pointer transition-colors bg-white dark:bg-[#0A1B34] space-y-3 ${
                    active
                      ? 'border-[#1646A0] dark:border-[#D4AF37]'
                      : 'border-[#D1DAE8] dark:border-[#1E3A63] hover:border-[#8AA2C7]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#071A36] dark:text-white truncate">
                        {doc.title}
                      </h3>
                      <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] truncate mt-0.5">
                        {doc.authorOrSource} · {doc.category} · {formatSize(doc.fileSizeBytes)}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={doc.isFavorite ? 'Remove favorite' : 'Mark favorite'}
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdateDocument(doc.id, (prev) => ({ ...prev, isFavorite: !prev.isFavorite }));
                      }}
                      className="p-1.5 rounded-md hover:bg-[#EAF0F8] dark:hover:bg-[#152B4A] cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          doc.isFavorite
                            ? 'fill-[#D4AF37] text-[#D4AF37]'
                            : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <div className="h-1.5 rounded-full bg-[#EAF0F8] dark:bg-[#152B4A] overflow-hidden">
                      <div
                        className="h-full bg-[#1646A0] dark:bg-[#D4AF37] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#4A5D7A] dark:text-[#9FB2CC] tabular-nums">
                      <span>
                        Page {doc.lastPage} / {doc.totalPages} · {pct}%
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenReader(doc);
                        }}
                        className="font-semibold text-[#1646A0] dark:text-[#D4AF37] hover:underline cursor-pointer"
                      >
                        {doc.lastPage > 1 ? 'Continue' : 'Open PDF'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>

        {/* Right Panel: Book Details & Embedded PDF Reader */}
        <section className="lg:col-span-7">
          {!selectedDoc ? (
            <div className="rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-8 space-y-2 text-center">
              <BookOpen className="w-7 h-7 mx-auto text-[#1646A0] dark:text-[#D4AF37]" />
              <h2 className="text-base font-semibold text-[#071A36] dark:text-white">
                Book Details & PDF Reader
              </h2>
              <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                Select a document from your library or add a local PDF to inspect details, adjust total pages, bookmark pages, and read.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-5 space-y-5">
              {/* Top Details */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#152B4A] pb-4">
                <div className="space-y-1">
                  <p className="text-xs text-[#1646A0] dark:text-[#D4AF37] font-medium">
                    {selectedDoc.category} · {selectedDoc.isSaved ? 'Saved' : 'Unsaved'}
                  </p>
                  <h2 className="text-xl font-bold text-[#071A36] dark:text-white">{selectedDoc.title}</h2>
                  <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                    {selectedDoc.authorOrSource} · {selectedDoc.fileName} · {formatSize(selectedDoc.fileSizeBytes)}
                  </p>
                  {selectedDoc.lastOpenedAt && (
                    <p className="inline-flex items-center gap-1 text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Last opened {new Date(selectedDoc.lastOpenedAt).toLocaleString()}</span>
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDocument(selectedDoc.id, (prev) => ({ ...prev, isSaved: !prev.isSaved }))
                    }
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
                  >
                    {selectedDoc.isSaved ? 'Saved' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDocument(selectedDoc.id, (prev) => ({
                        ...prev,
                        isFavorite: !prev.isFavorite,
                      }))
                    }
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
                  >
                    {selectedDoc.isFavorite ? 'Favorited' : 'Favorite'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteDocument(selectedDoc.id);
                      setSelectedDocId(null);
                      setReaderOpen(false);
                    }}
                    aria-label="Remove document"
                    className="p-1.5 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] text-[#B91C1C] dark:text-[#F87171] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Page Navigation & Bookmark Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLastPage(selectedDoc, selectedDoc.lastPage - 1)}
                    className="p-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <label className="text-xs flex items-center gap-1.5 tabular-nums">
                    <span className="text-[#4A5D7A] dark:text-[#9FB2CC]">Page</span>
                    <input
                      type="number"
                      min={1}
                      max={selectedDoc.totalPages}
                      value={selectedDoc.lastPage}
                      onChange={(e) => setLastPage(selectedDoc, parseInt(e.target.value, 10) || 1)}
                      className="w-16 px-2 py-1 rounded border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent text-center font-mono"
                    />
                    <span className="text-[#4A5D7A] dark:text-[#9FB2CC]">of</span>
                    <input
                      type="number"
                      min={1}
                      value={selectedDoc.totalPages}
                      onChange={(e) => {
                        const total = Math.max(1, parseInt(e.target.value, 10) || 1);
                        onUpdateDocument(selectedDoc.id, (prev) => ({
                          ...prev,
                          totalPages: total,
                          lastPage: Math.min(prev.lastPage, total),
                        }));
                      }}
                      className="w-16 px-2 py-1 rounded border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent text-center font-mono"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setLastPage(selectedDoc, selectedDoc.lastPage + 1)}
                    className="p-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center sm:justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => toggleBookmarkPage(selectedDoc, selectedDoc.lastPage)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer"
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${
                        selectedDoc.bookmarkedPages.includes(selectedDoc.lastPage)
                          ? 'fill-[#D4AF37] text-[#D4AF37]'
                          : ''
                      }`}
                    />
                    <span>
                      {selectedDoc.bookmarkedPages.includes(selectedDoc.lastPage)
                        ? 'Page Bookmarked'
                        : 'Bookmark Page'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReaderOpen((v) => !v)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
                  >
                    {readerOpen ? 'Hide Reader' : 'Open Reader'}
                  </button>
                </div>
              </div>

              {/* Progress summary */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="text-[#4A5D7A] dark:text-[#9FB2CC]">Reading progress</span>
                  <span className="font-semibold text-[#071A36] dark:text-white">
                    {calcProgress(selectedDoc.lastPage, selectedDoc.totalPages)}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#EAF0F8] dark:bg-[#152B4A] overflow-hidden">
                  <div
                    className="h-full bg-[#1646A0] dark:bg-[#D4AF37]"
                    style={{ width: `${calcProgress(selectedDoc.lastPage, selectedDoc.totalPages)}%` }}
                  />
                </div>
              </div>

              {/* Bookmarked pages */}
              {selectedDoc.bookmarkedPages.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#4A5D7A] dark:text-[#9FB2CC]">Bookmarked pages:</span>
                  {selectedDoc.bookmarkedPages.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setLastPage(selectedDoc, p)}
                      className="font-mono tabular-nums text-[#1646A0] dark:text-[#D4AF37] hover:underline cursor-pointer"
                    >
                      p.{p}
                    </button>
                  ))}
                </div>
              )}

              {/* Embedded PDF Viewer */}
              {readerOpen && (
                <div className="space-y-2 pt-2 border-t border-[#E2E8F0] dark:border-[#152B4A]">
                  {activeBlobUrl ? (
                    <iframe
                      title={selectedDoc.title}
                      src={`${activeBlobUrl}#page=${selectedDoc.lastPage}`}
                      className="w-full h-[500px] rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white"
                    />
                  ) : (
                    <div className="rounded-lg border border-dashed border-[#B7C6DC] dark:border-[#294875] p-6 text-center space-y-3">
                      <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] leading-relaxed">
                        Your reading progress (Page {selectedDoc.lastPage} of {selectedDoc.totalPages}) and bookmarks are saved. Browsers clear temporary local file access after reloading, so re-select <span className="font-mono">{selectedDoc.fileName}</span> to view it again. On Android, SAF keeps persistable read permission automatically.
                      </p>
                      <button
                        type="button"
                        onClick={() => reattachInputRef.current?.click()}
                        className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#071A36] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer"
                      >
                        Re-select PDF File
                      </button>
                      <input
                        ref={reattachInputRef}
                        type="file"
                        accept="application/pdf"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) onAttachFile(selectedDoc.id, file);
                          e.target.value = '';
                        }}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
