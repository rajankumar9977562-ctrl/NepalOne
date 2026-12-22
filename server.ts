import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { ZipArchive } from 'archiver';
import multer from 'multer';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'rajankumar9977562@gmail.com').trim().toLowerCase();

const MAX_UPLOAD_BATCH = 5;
const MAX_DOWNLOAD_BATCH = 2;
const MAX_PDF_BYTES = 15 * 1024 * 1024; // 15 MB per file

const PDF_DIR = path.resolve(process.cwd(), 'storage', 'pdfs');
const PDF_INDEX_FILE = path.join(PDF_DIR, 'index.json');
const BATCH_LOG_FILE = path.join(PDF_DIR, 'batches.json');

fs.mkdirSync(PDF_DIR, { recursive: true });

interface StoredPdfMeta {
  id: string;
  title: string;
  moduleId: string;
  category: string;
  description: string;
  fileName: string;
  storedFileName: string;
  sizeBytes: number;
  batchId: string;
  uploadedBy: string;
  uploaderEmail: string;
  downloadCount: number;
  createdAt: string;
}

interface StoredBatchLog {
  id: string;
  userId: string;
  userEmail: string;
  type: 'upload' | 'download';
  fileCount: number;
  fileNames: string[];
  createdAt: string;
}

interface AuthUserContext {
  uid: string;
  email: string;
  emailVerified: boolean;
  phoneNumber: string;
  isAdmin: boolean;
}

type AuthedRequest = Request & { user?: AuthUserContext };

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath: string, data: unknown): void {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function loadPdfIndex(): StoredPdfMeta[] {
  const data = readJsonFile<StoredPdfMeta[]>(PDF_INDEX_FILE, []);
  return Array.isArray(data) ? data : [];
}

function savePdfIndex(items: StoredPdfMeta[]): void {
  writeJsonFile(PDF_INDEX_FILE, items);
}

function appendBatchLog(entry: StoredBatchLog): void {
  const logs = readJsonFile<StoredBatchLog[]>(BATCH_LOG_FILE, []);
  const next = [entry, ...(Array.isArray(logs) ? logs : [])].slice(0, 200);
  writeJsonFile(BATCH_LOG_FILE, next);
}

function resolveSafePdfPath(storedFileName: string): string | null {
  if (!/^[a-zA-Z0-9_\-]+\.pdf$/.test(storedFileName)) return null;
  const resolved = path.resolve(PDF_DIR, storedFileName);
  if (!resolved.startsWith(PDF_DIR + path.sep)) return null;
  return resolved;
}

function sanitizeDownloadFileName(raw: string): string {
  const base = path.basename(raw || 'document.pdf').replace(/[^a-zA-Z0-9._\- ]+/g, '_').trim();
  const ensured = base.toLowerCase().endsWith('.pdf') ? base : `${base}.pdf`;
  return ensured.slice(0, 120) || 'document.pdf';
}

function isPdfMagicValid(buf: Buffer): boolean {
  return buf.length >= 5 && buf.subarray(0, 5).toString('ascii') === '%PDF-';
}

const VALID_MODULE_IDS = new Set([
  'loksewa',
  'banking',
  'shikshak',
  'nepal_police',
  'apf',
  'nepal_army',
  'gk_iq',
  'library',
]);

// Firebase Admin initialized with projectId ONLY (no IAM required for verifyIdToken)
let fbProjectId = '';
try {
  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  const fbConfig = JSON.parse(fs.readFileSync(configPath, 'utf8')) as { projectId?: string };
  fbProjectId = fbConfig.projectId || '';
} catch {
  console.warn('firebase-applet-config.json not found; token verification unavailable.');
}

const fbApp = fbProjectId
  ? getApps().length
    ? getApp()
    : initializeApp({ projectId: fbProjectId })
  : null;
const fbAuth = fbApp ? getAuth(fbApp) : null;

async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): Promise<void> {
  if (!fbAuth) {
    res.status(503).json({ error: 'Authentication service is not configured on the server.' });
    return;
  }
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Please sign in to perform this action.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!token) {
    res.status(401).json({ error: 'Missing authentication token.' });
    return;
  }
  try {
    const decoded = await fbAuth.verifyIdToken(token);
    const email = (decoded.email || '').toLowerCase();
    const emailVerified = Boolean(decoded.email_verified);
    req.user = {
      uid: decoded.uid,
      email,
      emailVerified,
      phoneNumber: decoded.phone_number || '',
      isAdmin: Boolean(emailVerified && email === ADMIN_EMAIL),
    };
    next();
  } catch {
    res.status(401).json({ error: 'Session expired or invalid token. Please sign in again.' });
  }
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.user?.isAdmin) {
    res.status(403).json({
      error: `Admin access required. Sign in with the verified admin account (${ADMIN_EMAIL}).`,
    });
    return;
  }
  next();
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PDF_BYTES,
    files: MAX_UPLOAD_BATCH + 2, // allow detecting > 5 explicitly to return clear 400 error
  },
});

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '1mb' }));

  // Health Check
  app.get('/api/health', (_req, res) => {
    const key = (process.env.GEMINI_API_KEY || '').trim();
    const pdfs = loadPdfIndex();
    res.json({
      status: 'ok',
      geminiConfigured: Boolean(key && key !== 'MY_GEMINI_API_KEY'),
      pdfCount: pdfs.length,
      maxUploadBatch: MAX_UPLOAD_BATCH,
      maxDownloadBatch: MAX_DOWNLOAD_BATCH,
      authConfigured: Boolean(fbAuth),
    });
  });

  // Verify Firebase Token
  app.post('/api/auth/verify', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: req.user });
  });

  // List uploaded PDFs (public catalog metadata)
  app.get('/api/pdfs', (req, res) => {
    const moduleFilter = typeof req.query.moduleId === 'string' ? req.query.moduleId.trim() : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const all = loadPdfIndex();
    const filtered = all
      .filter((doc) => {
        const modOk = !moduleFilter || moduleFilter === 'all' || doc.moduleId === moduleFilter;
        const qOk =
          !q ||
          doc.title.toLowerCase().includes(q) ||
          doc.category.toLowerCase().includes(q) ||
          doc.description.toLowerCase().includes(q) ||
          doc.fileName.toLowerCase().includes(q);
        return modOk && qOk;
      })
      .map(({ storedFileName: _ignored, ...pub }) => pub);
    res.json({ documents: filtered });
  });

  // Admin: Batch upload up to 5 PDFs
  app.post(
    '/api/pdfs/upload-batch',
    requireAuth,
    requireAdmin,
    (req: AuthedRequest, res: Response, next: NextFunction) => {
      upload.array('pdfs', MAX_UPLOAD_BATCH + 2)(req, res, (err: unknown) => {
        if (err) {
          const msg = err instanceof Error ? err.message : 'Invalid file upload.';
          res.status(400).json({ error: msg });
          return;
        }
        next();
      });
    },
    (req: AuthedRequest, res: Response) => {
      const files = (req.files as Express.Multer.File[]) || [];
      if (files.length === 0) {
        res.status(400).json({ error: 'Select at least 1 PDF file to upload.' });
        return;
      }
      if (files.length > MAX_UPLOAD_BATCH) {
        res.status(400).json({
          error: `Batch limit exceeded: Admin can upload a maximum of ${MAX_UPLOAD_BATCH} PDFs per batch.`,
        });
        return;
      }

      const rawModule = typeof req.body?.moduleId === 'string' ? req.body.moduleId.trim() : 'loksewa';
      const moduleId = VALID_MODULE_IDS.has(rawModule) ? rawModule : 'loksewa';
      const category = (typeof req.body?.category === 'string' ? req.body.category.trim() : 'Study Note').slice(0, 60) || 'Study Note';
      const description = (typeof req.body?.description === 'string' ? req.body.description.trim() : '').slice(0, 400);
      const customTitles = (() => {
        if (typeof req.body?.titles === 'string') {
          try {
            const parsed = JSON.parse(req.body.titles);
            return Array.isArray(parsed) ? parsed.map(String) : [];
          } catch {
            return [];
          }
        }
        return [];
      })();

      for (const file of files) {
        const extOk = file.originalname.toLowerCase().endsWith('.pdf');
        if (!extOk || !isPdfMagicValid(file.buffer)) {
          res.status(400).json({
            error: `"${file.originalname}" is not a valid PDF file. Only genuine PDF documents are allowed.`,
          });
          return;
        }
      }

      const batchId = `batch_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
      const existing = loadPdfIndex();
      const created: StoredPdfMeta[] = [];

      files.forEach((file, idx) => {
        const id = `pdf_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
        const storedFileName = `${id}.pdf`;
        const fullPath = resolveSafePdfPath(storedFileName);
        if (!fullPath) return;
        fs.writeFileSync(fullPath, file.buffer);
        const rawTitle = (customTitles[idx] || file.originalname.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ')).trim();
        created.push({
          id,
          title: rawTitle.slice(0, 160) || file.originalname,
          moduleId,
          category,
          description,
          fileName: sanitizeDownloadFileName(file.originalname),
          storedFileName,
          sizeBytes: file.size,
          batchId,
          uploadedBy: req.user!.uid,
          uploaderEmail: req.user!.email,
          downloadCount: 0,
          createdAt: new Date().toISOString(),
        });
      });

      savePdfIndex([...created, ...existing]);
      appendBatchLog({
        id: batchId,
        userId: req.user!.uid,
        userEmail: req.user!.email,
        type: 'upload',
        fileCount: created.length,
        fileNames: created.map((c) => c.fileName),
        createdAt: new Date().toISOString(),
      });

      res.status(201).json({
        batchId,
        uploadedCount: created.length,
        documents: created.map(({ storedFileName: _ignored, ...pub }) => pub),
      });
    }
  );

  // Preview single PDF inline
  app.get('/api/pdfs/:id/preview', (req, res) => {
    const id = req.params.id || '';
    if (!/^[a-zA-Z0-9_\-]+$/.test(id)) {
      res.status(400).json({ error: 'Invalid document ID.' });
      return;
    }
    const doc = loadPdfIndex().find((d) => d.id === id);
    if (!doc) {
      res.status(404).json({ error: 'PDF document not found.' });
      return;
    }
    const fullPath = resolveSafePdfPath(doc.storedFileName);
    if (!fullPath || !fs.existsSync(fullPath)) {
      res.status(404).json({ error: 'Stored PDF file missing on server.' });
      return;
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${sanitizeDownloadFileName(doc.fileName)}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    fs.createReadStream(fullPath).pipe(res);
  });

  // Download single PDF (Android-compatible attachment header)
  app.get('/api/pdfs/:id/download', (req, res) => {
    const id = req.params.id || '';
    if (!/^[a-zA-Z0-9_\-]+$/.test(id)) {
      res.status(400).json({ error: 'Invalid document ID.' });
      return;
    }
    const list = loadPdfIndex();
    const doc = list.find((d) => d.id === id);
    if (!doc) {
      res.status(404).json({ error: 'PDF document not found.' });
      return;
    }
    const fullPath = resolveSafePdfPath(doc.storedFileName);
    if (!fullPath || !fs.existsSync(fullPath)) {
      res.status(404).json({ error: 'Stored PDF file missing on server.' });
      return;
    }
    doc.downloadCount += 1;
    savePdfIndex(list);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${sanitizeDownloadFileName(doc.fileName)}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    fs.createReadStream(fullPath).pipe(res);
  });

  // Authenticated User: Batch download up to 2 PDFs (streams PDF or ZIP)
  app.post('/api/pdfs/download-batch', requireAuth, (req: AuthedRequest, res: Response) => {
    const rawIds = Array.isArray(req.body?.ids) ? req.body.ids.map(String) : [];
    const uniqueIds = Array.from(new Set(rawIds.filter((id: string) => /^[a-zA-Z0-9_\-]+$/.test(id))));
    if (uniqueIds.length === 0) {
      res.status(400).json({ error: 'Select 1 or 2 PDFs to download.' });
      return;
    }
    if (uniqueIds.length > MAX_DOWNLOAD_BATCH) {
      res.status(400).json({
        error: `Batch limit exceeded: Users can download a maximum of ${MAX_DOWNLOAD_BATCH} PDFs per batch.`,
      });
      return;
    }

    const list = loadPdfIndex();
    const selected = uniqueIds
      .map((id) => list.find((d) => d.id === id))
      .filter((d): d is StoredPdfMeta => Boolean(d));

    if (selected.length !== uniqueIds.length) {
      res.status(404).json({ error: 'One or more selected PDFs could not be found.' });
      return;
    }

    const validPaths: Array<{ doc: StoredPdfMeta; fullPath: string }> = [];
    for (const doc of selected) {
      const fullPath = resolveSafePdfPath(doc.storedFileName);
      if (!fullPath || !fs.existsSync(fullPath)) {
        res.status(404).json({ error: `File missing for "${doc.title}".` });
        return;
      }
      validPaths.push({ doc, fullPath });
    }

    // Increment counts and record batch audit log
    validPaths.forEach(({ doc }) => {
      doc.downloadCount += 1;
    });
    savePdfIndex(list);
    appendBatchLog({
      id: `dl_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      userId: req.user!.uid,
      userEmail: req.user!.email || req.user!.phoneNumber || 'user',
      type: 'download',
      fileCount: validPaths.length,
      fileNames: validPaths.map(({ doc }) => doc.fileName),
      createdAt: new Date().toISOString(),
    });

    if (validPaths.length === 1) {
      const { doc, fullPath } = validPaths[0];
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${sanitizeDownloadFileName(doc.fileName)}"`);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      fs.createReadStream(fullPath).pipe(res);
      return;
    }

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="nepalone-pdfs-${Date.now()}.zip"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const archive = new ZipArchive({ zlib: { level: 6 } });
    archive.on('error', () => {
      if (!res.headersSent) res.status(500).json({ error: 'Failed to bundle PDFs.' });
    });
    archive.pipe(res);
    validPaths.forEach(({ doc, fullPath }, idx) => {
      archive.file(fullPath, { name: `${idx + 1}_${sanitizeDownloadFileName(doc.fileName)}` });
    });
    void archive.finalize();
  });

  // Admin: Delete uploaded PDF
  app.delete('/api/pdfs/:id', requireAuth, requireAdmin, (req: AuthedRequest, res: Response) => {
    const id = req.params.id || '';
    if (!/^[a-zA-Z0-9_\-]+$/.test(id)) {
      res.status(400).json({ error: 'Invalid document ID.' });
      return;
    }
    const list = loadPdfIndex();
    const target = list.find((d) => d.id === id);
    if (!target) {
      res.status(404).json({ error: 'PDF document not found.' });
      return;
    }
    const fullPath = resolveSafePdfPath(target.storedFileName);
    if (fullPath && fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
    savePdfIndex(list.filter((d) => d.id !== id));
    res.json({ deleted: true, id });
  });

  // Admin: Batch activity logs
  app.get('/api/admin/batches', requireAuth, requireAdmin, (_req, res) => {
    const logs = readJsonFile<StoredBatchLog[]>(BATCH_LOG_FILE, []);
    res.json({ batches: Array.isArray(logs) ? logs : [] });
  });

  // Real Server-Side Gemini AI Study Assistant (Interactions API)
  app.post('/api/ai/chat', async (req, res) => {
    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    const lang = req.body?.lang === 'ne' ? 'ne' : 'en';
    const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim().slice(0, 60) : 'general';
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];

    if (!prompt) {
      res.status(400).json({ error: 'Please enter a study question.' });
      return;
    }
    if (prompt.length > 2000) {
      res.status(400).json({ error: 'Question is too long (maximum 2,000 characters).' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'MISSING_KEY',
        error: 'Live AI backend is waiting for GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const systemInstruction = `You are NepalOne's expert bilingual study tutor for Nepali competitive exams: Loksewa Sewa (Kharidar, Nasu, Section Officer), Banking Sewa (NRB, RBB, NBL, ADBL), Shikshak Sewa (TSC), Nepal Police, Armed Police Force (APF), Nepal Army, GK, and IQ.
Respond clearly in ${lang === 'ne' ? 'Nepali (Devanagari script) with brief English technical terms where helpful' : 'English (with key Nepali terms where helpful)'}.
Active focus topic: ${topic}.
Give concise, accurate, structured study explanations, step-by-step solutions for IQ/math problems, and realistic study plan guidance. Never invent fake vacancy dates or unverified government URLs.`;

    try {
      const conversationInput: Array<{
        type: 'user_input' | 'model_output';
        content: Array<{ type: 'text'; text: string }>;
      }> = [];

      for (const h of history) {
        if (!h || typeof h.content !== 'string' || !h.content.trim()) continue;
        conversationInput.push({
          type: h.role === 'assistant' ? 'model_output' : 'user_input',
          content: [{ type: 'text', text: h.content.slice(0, 1500) }],
        });
      }
      conversationInput.push({
        type: 'user_input',
        content: [{ type: 'text', text: prompt }],
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: conversationInput,
        system_instruction: systemInstruction,
        store: false,
      });

      const reply = (interaction.output_text || '').trim();
      if (!reply) {
        res.status(502).json({ error: 'The AI assistant returned an empty response. Please retry.' });
        return;
      }

      res.json({
        reply,
        model: 'gemini-helium',
        isLiveAi: true,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Gemini API request failed.';
      console.error('AI chat error:', message);
      res.status(502).json({
        code: 'API_ERROR',
        error: message,
      });
    }
  });

  // Frontend mounting (Vite middleware in dev, dist/ static in prod)
  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NepalOne server running at http://0.0.0.0:${PORT}`);
  });
}

void startServer();
