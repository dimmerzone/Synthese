import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import dotenv from 'dotenv';
import {
  UPLOADS_DIR,
  createLead,
  deleteLead,
  exportFullBackup,
  getAnalyticsSummary,
  getDatabaseEngineName,
  getSiteState,
  importFullBackup,
  listLeads,
  logAnalyticsEvent,
  resetSiteState,
  saveSiteState,
  updateLead
} from './server/db';
import {
  claimInitialAdminPassword,
  extractBearerToken,
  getEnvPasscode,
  isAdminConfigured,
  issueAdminToken,
  requireAdmin,
  updateClaimedPassword,
  verifyAdminPassword,
  verifyAdminToken
} from './server/auth';
import {
  buildRobotsTxt,
  buildSitemapXml,
  injectSeoAndAnalyticsHtml
} from './server/seo';

dotenv.config();

const app = express();
app.set('trust proxy', 1);
const rawPort = process.env.PORT;
const PORT: number | string = rawPort && isNaN(Number(rawPort)) ? rawPort : Number(rawPort) || 3000;

// Allow larger JSON bodies for base64 image/video uploads (up to 35MB)
app.use(express.json({ limit: '35mb' }));

// Serve uploaded media safely with range-request support for self-hosted video playback
app.use(
  '/uploads',
  (_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Accept-Ranges', 'bytes');
    next();
  },
  express.static(UPLOADS_DIR, { maxAge: '7d', acceptRanges: true })
);

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'online',
    database: getDatabaseEngineName(),
    node: process.version,
    timestamp: new Date().toISOString()
  });
});

// Public Site Content & Portfolio Read
app.get('/api/site', (_req: Request, res: Response) => {
  try {
    const state = getSiteState();
    res.json(state);
  } catch (err: any) {
    console.error('Error loading site state:', err);
    res.status(500).json({ error: 'Failed to load site configuration' });
  }
});

// Unified Public Lead / Brief Submission Handler
function handleLeadSubmit(req: Request, res: Response) {
  try {
    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const contactValue =
      typeof body.contactValue === 'string'
        ? body.contactValue.trim()
        : typeof body.contact === 'string'
        ? body.contact.trim()
        : '';

    if (!name || !contactValue) {
      return res.status(400).json({ error: 'Name and at least one contact method are required' });
    }

    const created = createLead({
      source: body.source,
      name,
      company: body.company,
      contactType: body.contactType,
      contactValue,
      additionalContacts: body.additionalContacts,
      service: body.service,
      budget: body.budget,
      timeline: body.timeline,
      details: body.details,
      attachedFileNames: body.attachedFileNames,
      locale: body.locale
    });

    logAnalyticsEvent(
      'brief_submitted',
      `${created.source}: ${created.service} (${created.name})`,
      created.budget || ''
    );

    res.status(201).json({ success: true, lead: created });
  } catch (err: any) {
    console.error('Error saving lead:', err);
    res.status(500).json({ error: 'Failed to save inquiry' });
  }
}

app.post('/api/leads', handleLeadSubmit);
app.post('/api/brief', handleLeadSubmit);

// Public Analytics Event Logging
app.post('/api/analytics', (req: Request, res: Response) => {
  try {
    const { type, label, details } = req.body || {};
    if (typeof type !== 'string' || !type.trim()) {
      return res.status(400).json({ error: 'Event type is required' });
    }
    const event = logAnalyticsEvent(type, typeof label === 'string' ? label : '', typeof details === 'string' ? details : '');
    res.status(201).json({ success: true, event });
  } catch (err: any) {
    console.error('Error logging analytics event:', err);
    res.status(500).json({ error: 'Failed to record event' });
  }
});

// ==================== ADMIN AUTH ENDPOINTS ====================

app.get('/api/admin/status', (req: Request, res: Response) => {
  const token = extractBearerToken(req);
  res.json({
    configured: isAdminConfigured(),
    usingEnvPasscode: getEnvPasscode().length > 0,
    authenticated: verifyAdminToken(token)
  });
});

app.post('/api/admin/claim', (req: Request, res: Response) => {
  const { password } = req.body || {};
  const result = claimInitialAdminPassword(typeof password === 'string' ? password : '');
  if (!result.ok) {
    return res.status(400).json({ error: result.error });
  }
  const token = issueAdminToken();
  logAnalyticsEvent('admin_setup', 'Initial admin passcode claimed');
  res.status(201).json({ success: true, token });
});

app.post('/api/admin/login', (req: Request, res: Response) => {
  if (!isAdminConfigured()) {
    return res.status(400).json({ error: 'Admin password is not configured yet' });
  }
  const { password } = req.body || {};
  if (!verifyAdminPassword(typeof password === 'string' ? password : '')) {
    return res.status(401).json({ error: 'Неверный пароль администратора' });
  }
  const token = issueAdminToken();
  res.json({ success: true, token });
});

app.post('/api/admin/password', requireAdmin, (req: Request, res: Response) => {
  const { newPassword } = req.body || {};
  const result = updateClaimedPassword(typeof newPassword === 'string' ? newPassword : '');
  if (!result.ok) {
    return res.status(400).json({ error: result.error });
  }
  res.json({ success: true });
});

// ==================== PROTECTED ADMIN CMS & CRM ENDPOINTS ====================

app.get('/api/admin/site', requireAdmin, (_req: Request, res: Response) => {
  res.json(getSiteState());
});

app.put('/api/admin/site', requireAdmin, (req: Request, res: Response) => {
  try {
    const saved = saveSiteState(req.body || {});
    logAnalyticsEvent('cms_update', 'Updated site configuration via Admin');
    res.json({ success: true, state: saved });
  } catch (err: any) {
    console.error('Error updating site state:', err);
    res.status(500).json({ error: 'Failed to save site configuration' });
  }
});

app.post('/api/admin/site/reset', requireAdmin, (_req: Request, res: Response) => {
  try {
    const reset = resetSiteState();
    logAnalyticsEvent('cms_reset', 'Reset site content to factory defaults');
    res.json({ success: true, state: reset });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to reset site configuration' });
  }
});

const ALLOWED_MEDIA_MIMES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov'
};

const VIDEO_EXTS = new Set(['.mp4', '.webm', '.mov']);
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const MAX_MEDIA_FILE_BYTES = 5 * 1024 * 1024 * 1024; // 5 GB per file
const UPLOAD_CHUNK_TMP_DIR = path.resolve(process.cwd(), 'data', 'upload_chunks');
fs.mkdirSync(UPLOAD_CHUNK_TMP_DIR, { recursive: true });

const UUID_REGEX = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

interface ChunkUploadSession {
  uploadId: string;
  ext: string;
  fileName: string;
  totalBytes: number;
  receivedBytes: number;
  createdAt: number;
}

const activeChunkUploads = new Map<string, ChunkUploadSession>();

function resolveSafeMediaExt(mimeType: string, rawName: string): string | null {
  const cleanMime = mimeType.split(';')[0].trim().toLowerCase();
  if (ALLOWED_MEDIA_MIMES[cleanMime]) {
    return ALLOWED_MEDIA_MIMES[cleanMime];
  }
  if (cleanMime === 'application/octet-stream' || cleanMime === '') {
    try {
      const candidateExt = path.extname(decodeURIComponent(rawName)).toLowerCase();
      if (VIDEO_EXTS.has(candidateExt) || IMAGE_EXTS.has(candidateExt)) {
        return candidateExt === '.jpeg' ? '.jpg' : candidateExt;
      }
    } catch {
      return null;
    }
  }
  return null;
}

function buildSafeUploadFilename(rawName: string | undefined, ext: string): string {
  const decoded = (() => {
    try {
      return decodeURIComponent(rawName || '');
    } catch {
      return rawName || '';
    }
  })();
  const base = path.basename(decoded, path.extname(decoded));
  const slug = base
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  const shortId = crypto.randomUUID().slice(0, 8);
  return slug ? `${slug}-${shortId}${ext}` : `${crypto.randomUUID()}${ext}`;
}

async function moveFileSafely(srcPath: string, destPath: string) {
  try {
    await fs.promises.rename(srcPath, destPath);
  } catch (err: any) {
    if (err?.code === 'EXDEV') {
      await fs.promises.copyFile(srcPath, destPath);
      await fs.promises.unlink(srcPath);
    } else {
      throw err;
    }
  }
}

app.post('/api/admin/upload', requireAdmin, (req: Request, res: Response) => {
  try {
    const { mimeType, dataBase64, fileName: rawName } = req.body || {};
    if (typeof mimeType !== 'string' || typeof dataBase64 !== 'string') {
      return res.status(400).json({ error: 'Invalid upload payload' });
    }

    const ext = resolveSafeMediaExt(mimeType, typeof rawName === 'string' ? rawName : '');
    if (!ext) {
      return res.status(400).json({
        error: 'Unsupported file type. Allowed: JPG, PNG, WEBP, GIF, MP4, WEBM, MOV'
      });
    }

    const cleanBase64 = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.length === 0 || buffer.length > 25 * 1024 * 1024) {
      return res.status(400).json({ error: 'File must be between 1 byte and 25 MB' });
    }

    const fileName = buildSafeUploadFilename(typeof rawName === 'string' ? rawName : undefined, ext);
    const resolvedPath = path.resolve(UPLOADS_DIR, fileName);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      return res.status(400).json({ error: 'Invalid file destination' });
    }

    fs.writeFileSync(resolvedPath, buffer);
    const url = `/uploads/${fileName}`;
    logAnalyticsEvent('media_upload', `Uploaded media file (${ext})`);
    res.status(201).json({ success: true, url, fileName, sizeBytes: buffer.length });
  } catch (err: any) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Failed to process media upload' });
  }
});

// ==================== CHUNKED UPLOAD (UP TO 5 GB, ZERO RAM BLOAT) ====================

app.post('/api/admin/upload-init', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { fileName, mimeType, totalBytes } = req.body || {};
    const size = Number(totalBytes);
    if (!Number.isFinite(size) || size <= 0 || size > MAX_MEDIA_FILE_BYTES) {
      return res.status(400).json({ error: 'Размер файла должен быть от 1 байта до 5 ГБ' });
    }

    const safeOriginalName = typeof fileName === 'string' ? fileName : 'media';
    const ext = resolveSafeMediaExt(typeof mimeType === 'string' ? mimeType : '', safeOriginalName);
    if (!ext) {
      return res.status(400).json({
        error: 'Неподдерживаемый тип файла. Разрешены: JPG, PNG, WEBP, GIF, MP4, WEBM, MOV'
      });
    }

    const uploadId = crypto.randomUUID();
    const partPath = path.resolve(UPLOAD_CHUNK_TMP_DIR, `${uploadId}.part`);
    if (!partPath.startsWith(UPLOAD_CHUNK_TMP_DIR + path.sep)) {
      return res.status(400).json({ error: 'Invalid staging destination' });
    }

    await fs.promises.writeFile(partPath, Buffer.alloc(0));
    activeChunkUploads.set(uploadId, {
      uploadId,
      ext,
      fileName: safeOriginalName,
      totalBytes: size,
      receivedBytes: 0,
      createdAt: Date.now()
    });

    res.status(201).json({
      uploadId,
      chunkSize: 8 * 1024 * 1024,
      maxFileBytes: MAX_MEDIA_FILE_BYTES
    });
  } catch (err: any) {
    console.error('Upload init error:', err);
    res.status(500).json({ error: 'Failed to initialize upload session' });
  }
});

app.post(
  '/api/admin/upload-chunk/:uploadId',
  requireAdmin,
  express.raw({ type: '*/*', limit: '18mb' }),
  async (req: Request, res: Response) => {
    try {
      const uploadId = String(req.params.uploadId || '');
      if (!UUID_REGEX.test(uploadId)) {
        return res.status(400).json({ error: 'Invalid upload ID' });
      }
      const session = activeChunkUploads.get(uploadId);
      if (!session) {
        return res.status(404).json({ error: 'Upload session expired or not found' });
      }

      const chunk = req.body;
      if (!Buffer.isBuffer(chunk) || chunk.length === 0) {
        return res.status(400).json({ error: 'Empty chunk payload' });
      }

      if (session.receivedBytes + chunk.length > MAX_MEDIA_FILE_BYTES) {
        return res.status(413).json({ error: 'File exceeds maximum allowed 5 GB limit' });
      }

      const partPath = path.resolve(UPLOAD_CHUNK_TMP_DIR, `${uploadId}.part`);
      if (!partPath.startsWith(UPLOAD_CHUNK_TMP_DIR + path.sep)) {
        return res.status(400).json({ error: 'Invalid chunk path' });
      }

      await fs.promises.appendFile(partPath, chunk);
      session.receivedBytes += chunk.length;
      res.json({ success: true, receivedBytes: session.receivedBytes });
    } catch (err: any) {
      console.error('Upload chunk error:', err);
      res.status(500).json({ error: 'Failed to write chunk to server disk' });
    }
  }
);

app.post('/api/admin/upload-complete/:uploadId', requireAdmin, async (req: Request, res: Response) => {
  try {
    const uploadId = String(req.params.uploadId || '');
    if (!UUID_REGEX.test(uploadId)) {
      return res.status(400).json({ error: 'Invalid upload ID' });
    }
    const session = activeChunkUploads.get(uploadId);
    if (!session) {
      return res.status(404).json({ error: 'Upload session not found' });
    }

    const partPath = path.resolve(UPLOAD_CHUNK_TMP_DIR, `${uploadId}.part`);
    if (!partPath.startsWith(UPLOAD_CHUNK_TMP_DIR + path.sep) || !fs.existsSync(partPath)) {
      activeChunkUploads.delete(uploadId);
      return res.status(404).json({ error: 'Uploaded data missing' });
    }

    const stat = await fs.promises.stat(partPath);
    if (stat.size === 0 || stat.size > MAX_MEDIA_FILE_BYTES) {
      await fs.promises.unlink(partPath).catch(() => {});
      activeChunkUploads.delete(uploadId);
      return res.status(400).json({ error: 'Invalid final file size' });
    }

    const fileName = buildSafeUploadFilename(session.fileName, session.ext);
    const resolvedPath = path.resolve(UPLOADS_DIR, fileName);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      return res.status(400).json({ error: 'Invalid file destination' });
    }

    await moveFileSafely(partPath, resolvedPath);
    activeChunkUploads.delete(uploadId);

    const url = `/uploads/${fileName}`;
    logAnalyticsEvent('media_upload', `Uploaded ${fileName} (${(stat.size / (1024 * 1024)).toFixed(1)} MB)`);
    res.status(201).json({ success: true, url, fileName, sizeBytes: stat.size });
  } catch (err: any) {
    console.error('Upload complete error:', err);
    res.status(500).json({ error: 'Failed to finalize uploaded file' });
  }
});

app.delete('/api/admin/upload-chunk/:uploadId', requireAdmin, async (req: Request, res: Response) => {
  const uploadId = String(req.params.uploadId || '');
  if (UUID_REGEX.test(uploadId)) {
    activeChunkUploads.delete(uploadId);
    const partPath = path.resolve(UPLOAD_CHUNK_TMP_DIR, `${uploadId}.part`);
    if (partPath.startsWith(UPLOAD_CHUNK_TMP_DIR + path.sep)) {
      await fs.promises.unlink(partPath).catch(() => {});
    }
  }
  res.json({ success: true });
});

// Direct binary disk-streaming upload (no RAM buffering, supports up to 5 GB)
app.post('/api/admin/upload-stream', requireAdmin, (req: Request, res: Response) => {
  const rawMimeHeader = String(req.headers['x-upload-mime'] || req.headers['content-type'] || '');
  const rawName = String(req.headers['x-upload-name'] || '');

  const ext = resolveSafeMediaExt(rawMimeHeader, rawName);
  if (!ext) {
    return res.status(400).json({
      error: 'Unsupported file type. Allowed: JPG, PNG, WEBP, GIF, MP4, WEBM, MOV'
    });
  }

  const fileName = buildSafeUploadFilename(rawName, ext);
  const tmpPath = path.resolve(UPLOAD_CHUNK_TMP_DIR, `${crypto.randomUUID()}.stream`);
  const resolvedPath = path.resolve(UPLOADS_DIR, fileName);

  if (
    !tmpPath.startsWith(UPLOAD_CHUNK_TMP_DIR + path.sep) ||
    !resolvedPath.startsWith(UPLOADS_DIR + path.sep)
  ) {
    return res.status(400).json({ error: 'Invalid file destination' });
  }

  const writeStream = fs.createWriteStream(tmpPath);
  let totalBytes = 0;
  let aborted = false;

  const cleanupTmp = () => {
    writeStream.destroy();
    fs.promises.unlink(tmpPath).catch(() => {});
  };

  req.on('data', (chunk: Buffer) => {
    if (aborted) return;
    totalBytes += chunk.length;
    if (totalBytes > MAX_MEDIA_FILE_BYTES) {
      aborted = true;
      cleanupTmp();
      if (!res.headersSent) {
        res.status(413).json({ error: 'File exceeds maximum 5 GB limit' });
      }
      req.destroy();
      return;
    }
    const ok = writeStream.write(chunk);
    if (!ok) {
      req.pause();
      writeStream.once('drain', () => req.resume());
    }
  });

  req.on('end', () => {
    if (aborted) return;
    writeStream.end(async () => {
      try {
        if (totalBytes === 0) {
          await fs.promises.unlink(tmpPath).catch(() => {});
          return res.status(400).json({ error: 'Empty upload stream' });
        }
        await moveFileSafely(tmpPath, resolvedPath);
        const url = `/uploads/${fileName}`;
        logAnalyticsEvent(
          'media_upload',
          `Uploaded ${fileName} (${(totalBytes / (1024 * 1024)).toFixed(1)} MB)`
        );
        if (!res.headersSent) {
          res.status(201).json({ success: true, url, fileName, sizeBytes: totalBytes });
        }
      } catch (err) {
        console.error('Stream finalize error:', err);
        cleanupTmp();
        if (!res.headersSent) {
          res.status(500).json({ error: 'Failed to finalize stream upload' });
        }
      }
    });
  });

  req.on('error', () => {
    if (!aborted) {
      aborted = true;
      cleanupTmp();
    }
  });
});

// List self-hosted media files stored on the server
app.get('/api/admin/media', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const entries = await fs.promises.readdir(UPLOADS_DIR, { withFileTypes: true });
    const files: {
      fileName: string;
      url: string;
      sizeBytes: number;
      modifiedAt: string;
      kind: 'image' | 'video';
    }[] = [];
    let totalBytes = 0;

    for (const entry of entries) {
      if (!entry.isFile() || entry.name.startsWith('.')) continue;
      const ext = path.extname(entry.name).toLowerCase();
      const isVideo = VIDEO_EXTS.has(ext);
      const isImage = IMAGE_EXTS.has(ext);
      if (!isVideo && !isImage) continue;

      const resolvedPath = path.resolve(UPLOADS_DIR, entry.name);
      if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) continue;
      const stat = await fs.promises.stat(resolvedPath);
      totalBytes += stat.size;
      files.push({
        fileName: entry.name,
        url: `/uploads/${entry.name}`,
        sizeBytes: stat.size,
        modifiedAt: stat.mtime.toISOString(),
        kind: isVideo ? 'video' : 'image'
      });
    }

    files.sort((a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime());
    res.json({ files, totalBytes, maxFileBytes: MAX_MEDIA_FILE_BYTES });
  } catch (err: any) {
    console.error('List media error:', err);
    res.status(500).json({ error: 'Failed to read server media directory' });
  }
});

// Delete a self-hosted media file from the server
app.delete('/api/admin/media/:fileName', requireAdmin, async (req: Request, res: Response) => {
  try {
    const safeName = path.basename(String(req.params.fileName || ''));
    if (!safeName || safeName.startsWith('.')) {
      return res.status(400).json({ error: 'Invalid file name' });
    }

    const resolvedPath = path.resolve(UPLOADS_DIR, safeName);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      return res.status(400).json({ error: 'Invalid file path' });
    }

    if (!fs.existsSync(resolvedPath)) {
      return res.status(404).json({ error: 'File not found on server' });
    }

    await fs.promises.unlink(resolvedPath);
    logAnalyticsEvent('media_delete', `Deleted server media: ${safeName}`);
    res.json({ success: true });
  } catch (err: any) {
    console.error('Delete media error:', err);
    res.status(500).json({ error: 'Failed to delete server media file' });
  }
});

app.get('/api/admin/leads', requireAdmin, (_req: Request, res: Response) => {
  try {
    const leads = listLeads();
    const analytics = getAnalyticsSummary();
    res.json({ leads, backups: analytics.backups });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to load leads' });
  }
});

app.patch('/api/admin/leads/:id', requireAdmin, (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, notes } = req.body || {};
  const ok = updateLead(id, { status, notes });
  if (!ok) {
    return res.status(404).json({ error: 'Lead not found' });
  }
  res.json({ success: true });
});

app.delete('/api/admin/leads/:id', requireAdmin, (req: Request, res: Response) => {
  const { id } = req.params;
  const ok = deleteLead(id);
  if (!ok) {
    return res.status(404).json({ error: 'Lead not found' });
  }
  res.json({ success: true });
});

app.get('/api/admin/analytics', requireAdmin, (_req: Request, res: Response) => {
  try {
    res.json(getAnalyticsSummary());
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to load analytics' });
  }
});

app.get('/api/admin/backup/export', requireAdmin, (_req: Request, res: Response) => {
  try {
    const payload = exportFullBackup();
    res.setHeader('Content-Disposition', `attachment; filename=synthese-backup-${Date.now()}.json`);
    res.setHeader('Content-Type', 'application/json');
    res.json(payload);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to export backup' });
  }
});

app.post('/api/admin/backup/import', requireAdmin, (req: Request, res: Response) => {
  try {
    const body = req.body;
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'Invalid backup payload' });
    }
    const result = importFullBackup(body);
    res.json({ success: true, ...result, state: getSiteState() });
  } catch (err: any) {
    console.error('Import backup error:', err);
    res.status(500).json({ error: 'Failed to restore backup' });
  }
});

// ==================== TECHNICAL SEO ENDPOINTS (ROBOTS & SITEMAP) ====================

app.get('/robots.txt', (req: Request, res: Response) => {
  try {
    const state = getSiteState();
    res.type('text/plain; charset=utf-8').send(buildRobotsTxt(req, state));
  } catch {
    res.type('text/plain; charset=utf-8').send('User-agent: *\nAllow: /\nDisallow: /admin\n');
  }
});

app.get('/sitemap.xml', (req: Request, res: Response) => {
  try {
    const state = getSiteState();
    res.type('application/xml; charset=utf-8').send(buildSitemapXml(req, state));
  } catch (err) {
    console.error('Sitemap error:', err);
    res.status(500).type('text/plain').send('Failed to generate sitemap');
  }
});

// ==================== VITE MIDDLEWARE / PRODUCTION SPA ====================

async function startServer() {
  const entryScript = process.argv[1] || '';
  const isCompiledBundle = entryScript.endsWith('.cjs') || entryScript.endsWith('.js');
  const useDevVite = process.env.NODE_ENV !== 'production' && !isCompiledBundle;

  if (useDevVite) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom'
    });
    app.use(vite.middlewares);

    app.use('*', async (req: Request, res: Response, next) => {
      const url = req.originalUrl;
      if (url.startsWith('/api') || url.startsWith('/uploads')) {
        return next();
      }
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        let template = fs.readFileSync(indexPath, 'utf-8');
        template = injectSeoAndAnalyticsHtml(template, req, getSiteState());
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(template);
      } catch (e) {
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, { index: false }));
    app.get('*', (req: Request, res: Response) => {
      try {
        const distIndex = path.join(distPath, 'index.html');
        let template = fs.readFileSync(distIndex, 'utf-8');
        template = injectSeoAndAnalyticsHtml(template, req, getSiteState());
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(template);
      } catch (err) {
        console.error('SSR SEO template error:', err);
        res.sendFile(path.join(distPath, 'index.html'));
      }
    });
  }

  const onListen = () => {
    console.log(`SYNTHESE Studio server running on ${PORT} (${getDatabaseEngineName()})`);
  };

  if (typeof PORT === 'string' || process.env.PASSENGER_APP_ENV || process.env.PASSENGER_BASE_URI) {
    app.listen(PORT, onListen);
  } else {
    app.listen(PORT, '0.0.0.0', onListen);
  }
}

startServer();
