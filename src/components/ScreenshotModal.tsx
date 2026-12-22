import { useState } from 'react';
import { Camera, Check, Copy, Download, Loader2, Share2, X } from 'lucide-react';
import { downloadDataUrl, type CaptureResult } from '../lib/screenshot';

interface ScreenshotModalProps {
  open: boolean;
  capturing: boolean;
  result: CaptureResult | null;
  error: string | null;
  onCaptureMode: (fullPage: boolean) => void;
  onClose: () => void;
}

export function ScreenshotModal({
  open,
  capturing,
  result,
  error,
  onCaptureMode,
  onClose,
}: ScreenshotModalProps) {
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);

  if (!open) return null;

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': result.blob }),
      ]);
      setCopied(true);
      setShareNote('Copied screenshot image to clipboard.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setShareNote('Clipboard image copy is not supported in this browser — use Download PNG.');
    }
  };

  const handleShare = async () => {
    if (!result) return;
    try {
      const file = new File([result.blob], result.fileName, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'NepalOne Screenshot',
          text: 'Captured from NepalOne — One Platform. Endless Possibilities.',
          files: [file],
        });
        setShareNote('Shared successfully.');
        return;
      }
      downloadDataUrl(result.dataUrl, result.fileName);
      setShareNote('Sharing files is unavailable on this device — screenshot downloaded as PNG.');
    } catch {
      setShareNote('Share cancelled or unavailable.');
    }
  };

  return (
    <div
      data-screenshot-ignore="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="NepalOne Screenshot System"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] dark:border-[#152B4A] pb-3">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-[#1646A0] dark:text-[#D4AF37]" />
            <div>
              <h2 className="text-base font-bold text-[#071A36] dark:text-white">Screenshot System</h2>
              <p className="text-[11px] text-[#4A5D7A] dark:text-[#9FB2CC]">
                Works on every module & page · Tailwind v4 / Android-compatible PNG capture
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close screenshot preview"
            className="p-1.5 rounded-lg hover:bg-[#EAF0F8] dark:hover:bg-[#152B4A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={capturing}
            onClick={() => {
              setShareNote(null);
              onCaptureMode(false);
            }}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] cursor-pointer disabled:opacity-50"
          >
            Capture Visible Area
          </button>
          <button
            type="button"
            disabled={capturing}
            onClick={() => {
              setShareNote(null);
              onCaptureMode(true);
            }}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] cursor-pointer disabled:opacity-50"
          >
            Capture Full Page
          </button>
        </div>

        {capturing && (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-sm text-[#4A5D7A] dark:text-[#9FB2CC]">
            <Loader2 className="w-6 h-6 animate-spin text-[#1646A0] dark:text-[#D4AF37]" />
            <span>Rendering clean screenshot...</span>
          </div>
        )}

        {!capturing && error && (
          <div className="rounded-lg bg-[#FEF2F2] dark:bg-[#3B1218] border border-[#FECACA] dark:border-[#7F1D1D] p-3 text-xs text-[#991B1B] dark:text-[#FCA5A5]">
            Screenshot failed: {error}
          </div>
        )}

        {!capturing && result && (
          <div className="space-y-3">
            <div className="rounded-xl border border-[#D1DAE8] dark:border-[#1E3A63] overflow-hidden bg-[#F6F8FB] dark:bg-[#050E1D] max-h-[50vh] overflow-y-auto">
              <img
                src={result.dataUrl}
                alt="Captured NepalOne screen"
                className="w-full h-auto block"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A5D7A] dark:text-[#9FB2CC]">
              <span className="font-mono tabular-nums">
                {result.width}×{result.height}px · {Math.max(1, Math.round(result.blob.size / 1024))} KB
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadDataUrl(result.dataUrl, result.fileName)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#071A36] dark:bg-[#D4AF37] text-white dark:text-[#071A36] font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PNG</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] font-semibold cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] font-semibold cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {shareNote && (
          <p className="text-xs font-medium text-[#15803D] dark:text-[#4ADE80]">{shareNote}</p>
        )}
      </div>
    </div>
  );
}
