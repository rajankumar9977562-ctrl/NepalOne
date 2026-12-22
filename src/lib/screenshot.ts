import { toPng } from 'html-to-image';

export interface CaptureResult {
  dataUrl: string;
  blob: Blob;
  fileName: string;
  capturedAt: number;
  width: number;
  height: number;
}

/**
 * Reliable Tailwind v4-safe screenshot capture using html-to-image (SVG foreignObject).
 * Avoids html2canvas crashes on oklch()/color-mix() colors and handles cross-origin fonts safely.
 */
export async function captureElementScreenshot(
  target: HTMLElement,
  label: string,
  fullPage = false
): Promise<CaptureResult> {
  const isDark = document.documentElement.classList.contains('dark');
  const bg = isDark ? '#050E1D' : '#F6F8FB';
  const safeLabel = label.replace(/[^a-zA-Z0-9_-]+/g, '-').toLowerCase() || 'screen';
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const fileName = `nepalone-${safeLabel}-${stamp}.png`;

  const filter = (node: HTMLElement | Node): boolean => {
    if (!(node instanceof HTMLElement)) return true;
    if (node.dataset?.screenshotIgnore === 'true') return false;
    return true;
  };

  const width = Math.max(target.scrollWidth, target.clientWidth, 320);
  const height = fullPage
    ? Math.min(Math.max(target.scrollHeight, target.clientHeight, 480), 4200)
    : Math.max(Math.min(window.innerHeight, target.scrollHeight), 480);

  let dataUrl: string;
  try {
    dataUrl = await toPng(target, {
      cacheBust: false,
      pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      backgroundColor: bg,
      width,
      height,
      filter,
      skipFonts: false,
      style: {
        transform: 'none',
      },
    });
  } catch {
    // Fallback retry skipping external webfonts (prevents CORS SecurityError in strict browsers/Android WebView)
    dataUrl = await toPng(target, {
      cacheBust: false,
      pixelRatio: 1.5,
      backgroundColor: bg,
      width,
      height,
      filter,
      skipFonts: true,
      style: {
        transform: 'none',
      },
    });
  }

  const res = await fetch(dataUrl);
  const blob = await res.blob();

  return {
    dataUrl,
    blob,
    fileName,
    capturedAt: Date.now(),
    width,
    height,
  };
}

export function downloadDataUrl(dataUrl: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
