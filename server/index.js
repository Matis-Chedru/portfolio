import { Buffer } from 'node:buffer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import compression from 'compression';
import express from 'express';
import helmet from 'helmet';
import multer from 'multer';
import sharp from 'sharp';
import {
  UPLOADS_DIR,
  createMessage,
  createPhoto,
  deleteMessage,
  deletePhoto,
  getAllPhotos,
  getCounts,
  getDatabaseBuffer,
  getPhotoById,
  getTelemetryHistory,
  initDb,
  listMessages,
  recordTelemetrySample,
  reorderPhotos,
  updateMessageStatus,
  updatePhoto,
} from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function loadLocalEnv() {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadLocalEnv();

const PORT = Number(process.env.PORT) || 3001;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'matis-admin-dev';
const DEFAULT_PASSWORDS = new Set(['matis-admin-dev', 'change-me-on-pi']);
const USING_DEFAULT_PASSWORD = DEFAULT_PASSWORDS.has(ADMIN_PASSWORD);
const ADMIN_SECRET =
  process.env.ADMIN_SECRET ||
  crypto.createHash('sha256').update(`portfolio-auth:${ADMIN_PASSWORD}`).digest('hex');
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const STATUS_CACHE_TTL_MS = 15 * 1000;

const ALLOWED_FORMATS = new Set(['Numérique', 'Argentique', 'Smartphone']);
const ALLOWED_MESSAGE_STATUSES = new Set(['unread', 'read', 'archived']);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const ALLOWED_UPLOAD_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/heic',
  'image/heif',
  'image/heic-sequence',
  'image/heif-sequence',
  'application/octet-stream',
]);
const ALLOWED_UPLOAD_EXTS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.avif',
  '.heic',
  '.heif',
]);
const TYPE_TO_EXT = new Map([
  ['jpeg', '.jpg'],
  ['png', '.png'],
  ['webp', '.webp'],
  ['avif', '.avif'],
  ['heic', '.heic'],
]);

const HEIC_BRANDS = new Set(['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'mif1', 'msf1']);
const AVIF_BRANDS = new Set(['avif', 'avis']);

function createRateLimiter({ windowMs, maxAttempts }) {
  const store = new Map();

  function prune(now) {
    if (store.size < 250) return;
    for (const [key, timestamps] of store.entries()) {
      const fresh = timestamps.filter((ts) => now - ts < windowMs);
      if (fresh.length === 0) {
        store.delete(key);
      } else {
        store.set(key, fresh);
      }
    }
  }

  function getFresh(ip, now) {
    const list = store.get(ip);
    if (!list) return [];
    const fresh = list.filter((ts) => now - ts < windowMs);
    if (fresh.length === 0) {
      store.delete(ip);
    } else if (fresh.length !== list.length) {
      store.set(ip, fresh);
    }
    return fresh;
  }

  return {
    check(ip) {
      const now = Date.now();
      const fresh = getFresh(ip, now);
      if (fresh.length >= maxAttempts) {
        const retryAfterMs = Math.max(1000, windowMs - (now - fresh[0]));
        return {
          limited: true,
          retryAfterSec: Math.ceil(retryAfterMs / 1000),
          remaining: 0,
        };
      }
      return {
        limited: false,
        retryAfterSec: 0,
        remaining: maxAttempts - fresh.length,
      };
    },
    record(ip) {
      const now = Date.now();
      prune(now);
      const fresh = getFresh(ip, now);
      fresh.push(now);
      store.set(ip, fresh);
    },
    reset(ip) {
      store.delete(ip);
    },
  };
}

const loginRateLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxAttempts: 5 });
const contactRateLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxAttempts: 5 });

function getClientIp(req) {
  const cfHeader = req.headers['cf-connecting-ip'];
  const rawCfIp = Array.isArray(cfHeader) ? cfHeader[0] : cfHeader;
  if (typeof rawCfIp === 'string') {
    const firstCfIp = rawCfIp.split(',')[0]?.trim();
    if (firstCfIp) return firstCfIp;
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function sha256Buffer(value) {
  return crypto.createHash('sha256').update(String(value)).digest();
}

function verifyPassword(candidate) {
  if (typeof candidate !== 'string' || !candidate) return false;
  return crypto.timingSafeEqual(sha256Buffer(candidate), sha256Buffer(ADMIN_PASSWORD));
}

function signPayload(payloadB64) {
  return crypto.createHmac('sha256', ADMIN_SECRET).update(payloadB64).digest('base64url');
}

function createAuthToken() {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payloadB64 = Buffer.from(JSON.stringify({ sub: 'admin', exp: expiresAt })).toString(
    'base64url'
  );
  const sig = signPayload(payloadB64);
  return { token: `${payloadB64}.${sig}`, expiresAt };
}

function verifyAuthToken(token) {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return null;

  const expectedSig = signPayload(payloadB64);
  const providedBuf = Buffer.from(providedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (payload?.sub !== 'admin') return null;
    if (typeof payload.exp !== 'number' || payload.exp <= Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

function requireAuth(req, res, next) {
  const token = extractBearerToken(req);
  const payload = verifyAuthToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Authentification requise.' });
  }
  req.auth = payload;
  return next();
}

function sanitizeText(value, maxLength = 300) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function normalizeFormat(value) {
  const clean = sanitizeText(value, 40);
  return ALLOWED_FORMATS.has(clean) ? clean : 'Numérique';
}

function safeUnlinkPath(filePath) {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // Ignore cleanup errors on missing or already removed files
  }
}

function safeRemoveUploadedSrc(src) {
  if (typeof src !== 'string' || !src.startsWith('/uploads/')) return;
  const filename = path.basename(src);
  if (!filename || filename === '.' || filename === '..') return;
  const uploadsRoot = path.resolve(UPLOADS_DIR) + path.sep;
  const fullPath = path.resolve(UPLOADS_DIR, filename);
  if (!fullPath.startsWith(uploadsRoot)) return;
  safeUnlinkPath(fullPath);
}

function detectImageType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }

  // ISOBMFF (AVIF / HEIC / HEIF): ....ftyp<brand>
  if (buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
    const majorBrand = buffer.subarray(8, 12).toString('ascii').toLowerCase();
    if (AVIF_BRANDS.has(majorBrand)) return 'avif';
    if (HEIC_BRANDS.has(majorBrand)) return 'heic';

    // Check compatible brands if major brand is generic (e.g. mif1)
    const boxEnd = Math.min(buffer.length, buffer.readUInt32BE(0) || 32, 64);
    for (let offset = 16; offset + 4 <= boxEnd; offset += 4) {
      const brand = buffer.subarray(offset, offset + 4).toString('ascii').toLowerCase();
      if (AVIF_BRANDS.has(brand)) return 'avif';
      if (HEIC_BRANDS.has(brand)) return 'heic';
    }
  }

  return null;
}

async function processAndSaveUploadedImage(buffer, detectedType) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  const id = crypto.randomUUID();
  const webpFilename = `${id}.webp`;
  const webpPath = path.join(UPLOADS_DIR, webpFilename);

  try {
    const webpBuffer = await sharp(buffer, { failOn: 'none' })
      .rotate()
      .resize({
        width: 2800,
        height: 2800,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 90, effort: 4 })
      .toBuffer();

    fs.writeFileSync(webpPath, webpBuffer);
    return { filename: webpFilename, src: `/uploads/${webpFilename}` };
  } catch (err) {
    safeUnlinkPath(webpPath);
    console.warn(
      `[upload] Sharp n'a pas pu convertir le fichier (${detectedType}), sauvegarde directe :`,
      err?.message || err
    );
    const fallbackExt = TYPE_TO_EXT.get(detectedType) || '.jpg';
    const fallbackFilename = `${id}${fallbackExt}`;
    const fallbackPath = path.join(UPLOADS_DIR, fallbackFilename);
    fs.writeFileSync(fallbackPath, buffer);
    return { filename: fallbackFilename, src: `/uploads/${fallbackFilename}` };
  }
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();
    const extAllowed = ALLOWED_UPLOAD_EXTS.has(ext);
    const mimeAllowed = ALLOWED_UPLOAD_MIMES.has(mime);

    if (!extAllowed || (!mimeAllowed && mime !== '')) {
      const err = new Error('Format non pris en charge. Utilisez JPG, PNG, WebP, AVIF ou HEIC.');
      err.status = 400;
      return cb(err);
    }
    return cb(null, true);
  },
});

function handleSingleUpload(req, res, next) {
  upload.single('image')(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'Fichier trop volumineux (maximum 20 Mo).' });
      }
      return res.status(400).json({ error: `Erreur de téléversement : ${err.message}` });
    }
    return res.status(err.status || 400).json({ error: err.message || 'Image invalide.' });
  });
}

function readCpuTempC() {
  if (process.platform !== 'linux') return null;
  try {
    const raw = fs.readFileSync('/sys/class/thermal/thermal_zone0/temp', 'utf8').trim();
    const milliC = Number(raw);
    if (!Number.isFinite(milliC) || milliC <= 0) return null;
    return Math.round((milliC / 1000) * 10) / 10;
  } catch {
    return null;
  }
}

function detectIsPi(cpuTempC) {
  if (process.platform !== 'linux') return false;
  try {
    const model = fs.readFileSync('/proc/device-tree/model', 'utf8');
    if (model.toLowerCase().includes('raspberry pi')) return true;
  } catch {
    // Device tree model not mounted inside container
  }
  return process.arch === 'arm64' && cpuTempC !== null;
}

let statusCache = {
  expiresAt: 0,
  payload: null,
};

function invalidateStatusCache() {
  statusCache.expiresAt = 0;
  statusCache.payload = null;
}

function findPiPhoto() {
  const photos = getAllPhotos();
  const matched = photos.find((p) => {
    const normTitle = String(p.title || '')
      .toLowerCase()
      .replace(/[_-]+/g, ' ')
      .trim();
    const normSrc = String(p.src || '').toLowerCase();
    return (
      normTitle === 'raspberry pi' ||
      normTitle.includes('raspberry pi') ||
      normSrc.includes('raspberry-pi')
    );
  });
  if (matched) {
    return {
      src: matched.src,
      title: matched.title,
      camera: matched.camera || '',
      description: matched.description || '',
    };
  }
  const hasStaticPi =
    fs.existsSync(path.join(DIST_DIR, 'easter-egg', 'raspberry-pi.webp')) ||
    fs.existsSync(path.join(ROOT_DIR, 'public', 'easter-egg', 'raspberry-pi.webp'));
  if (hasStaticPi) {
    return {
      src: '/easter-egg/raspberry-pi.webp',
      title: 'Raspberry Pi en production',
      camera: 'Boîtier Labists ventilé',
      description: '',
    };
  }
  return null;
}

function getStatusPayload() {
  const now = Date.now();
  if (statusCache.payload && now < statusCache.expiresAt) {
    return statusCache.payload;
  }

  const cpuTempC = readCpuTempC();
  const totalBytes = os.totalmem();
  const freeBytes = os.freemem();
  const { photoCount, unreadMessages } = getCounts();

  const payload = {
    ok: true,
    uptimeSec: Math.floor(os.uptime()),
    cpuTempC,
    memoryUsedMb: Math.round((totalBytes - freeBytes) / (1024 * 1024)),
    memoryTotalMb: Math.round(totalBytes / (1024 * 1024)),
    photoCount,
    unreadMessages,
    gitSha: process.env.GIT_SHA || 'dev',
    nodeVersion: process.version,
    platform: process.platform,
    isPi: detectIsPi(cpuTempC),
    history: getTelemetryHistory(now - 24 * 60 * 60 * 1000),
    piPhoto: findPiPhoto(),
  };

  statusCache = {
    expiresAt: now + STATUS_CACHE_TTL_MS,
    payload,
  };

  return payload;
}

async function sampleTelemetry() {
  try {
    const cpuTempC = readCpuTempC();
    const totalBytes = os.totalmem();
    const freeBytes = os.freemem();
    await recordTelemetrySample({
      cpuTempC,
      memoryUsedMb: Math.round((totalBytes - freeBytes) / (1024 * 1024)),
      memoryTotalMb: Math.round(totalBytes / (1024 * 1024)),
      uptimeSec: Math.floor(os.uptime()),
    });
    invalidateStatusCache();
  } catch (err) {
    console.warn('[telemetry] Échantillon ignoré :', err?.message || err);
  }
}

function notifyContactWebhook(entry) {
  const webhookUrl = (process.env.CONTACT_WEBHOOK_URL || '').trim();
  if (!webhookUrl) return;
  if (!webhookUrl.startsWith('https://') && !webhookUrl.startsWith('http://')) return;

  const summary = [
    `Nouveau message sur le portfolio`,
    `De : ${entry.name} (${entry.email})${entry.company ? ` - ${entry.company}` : ''}`,
    `Sujet : ${entry.subject}`,
    `Message : ${entry.message.slice(0, 1200)}`,
  ].join('\n');

  fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      content: summary,
      name: entry.name,
      email: entry.email,
      company: entry.company,
      subject: entry.subject,
      message: entry.message,
      createdAt: entry.created_at,
    }),
    signal: AbortSignal.timeout(5000),
  }).catch((err) => {
    console.warn('[contact] Notification webhook ignorée :', err?.message || err);
  });
}

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(compression());
app.use(
  helmet({
    crossOriginEmbedderPolicy: false,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'https://static.cloudflareinsights.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: [
          "'self'",
          'data:',
          'blob:',
          'https://tile.openstreetmap.org',
          'https://*.tile.openstreetmap.org',
          'https://server.arcgisonline.com',
          'https://*.basemaps.cartocdn.com',
        ],
        connectSrc: [
          "'self'",
          'https://cloudflareinsights.com',
          'https://tile.openstreetmap.org',
          'https://*.tile.openstreetmap.org',
          'https://server.arcgisonline.com',
          'https://*.basemaps.cartocdn.com',
        ],
        workerSrc: ["'self'", 'blob:'],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        upgradeInsecureRequests: null,
      },
    },
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/status', (_req, res) => {
  res.json(getStatusPayload());
});

app.post('/api/auth/login', (req, res) => {
  const ip = getClientIp(req);
  const limitState = loginRateLimiter.check(ip);
  if (limitState.limited) {
    res.set('Retry-After', String(limitState.retryAfterSec));
    const minutes = Math.max(1, Math.ceil(limitState.retryAfterSec / 60));
    return res.status(429).json({
      error: `Trop de tentatives de connexion. Réessaie dans ${minutes} minute(s).`,
      retryAfterSec: limitState.retryAfterSec,
    });
  }

  const password = req.body?.password;
  if (!verifyPassword(password)) {
    loginRateLimiter.record(ip);
    return res.status(401).json({ error: 'Mot de passe incorrect.' });
  }

  loginRateLimiter.reset(ip);
  const { token, expiresAt } = createAuthToken();
  return res.json({ token, expiresAt, usingDefaultPassword: USING_DEFAULT_PASSWORD });
});

app.get('/api/auth/me', (req, res) => {
  const token = extractBearerToken(req);
  const payload = verifyAuthToken(token);
  if (!payload) {
    return res.status(401).json({ authenticated: false });
  }
  return res.json({
    authenticated: true,
    expiresAt: payload.exp,
    usingDefaultPassword: USING_DEFAULT_PASSWORD,
  });
});

app.get('/api/photos', (_req, res) => {
  const photos = getAllPhotos();
  return res.json({ photos });
});

app.patch('/api/photos/reorder', requireAuth, async (req, res, next) => {
  try {
    const ids = req.body?.ids;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'Liste des identifiants invalide.' });
    }
    const photos = await reorderPhotos(ids);
    return res.json({ photos });
  } catch (err) {
    return next(err);
  }
});

app.post('/api/photos', requireAuth, handleSingleUpload, async (req, res, next) => {
  try {
    const title = sanitizeText(req.body?.title, 120);
    if (!title) {
      return res.status(400).json({ error: 'Le titre est obligatoire.' });
    }
    if (!req.file?.buffer) {
      return res.status(400).json({ error: 'Veuillez sélectionner une image.' });
    }

    const detectedType = detectImageType(req.file.buffer);
    if (!detectedType) {
      return res.status(400).json({
        error: "Le fichier envoyé n'est pas une image valide (JPG, PNG, WebP, AVIF ou HEIC).",
      });
    }

    const saved = await processAndSaveUploadedImage(req.file.buffer, detectedType);
    const camera = sanitizeText(req.body?.camera, 180);
    const format = normalizeFormat(req.body?.format);
    const location = sanitizeText(req.body?.location, 120);
    const description = sanitizeText(req.body?.description, 600);

    try {
      const photo = await createPhoto({
        title,
        camera,
        format,
        location,
        description,
        src: saved.src,
        is_uploaded: 1,
        sort_order: 0,
      });
      invalidateStatusCache();
      return res.status(201).json({ photo });
    } catch (dbErr) {
      safeRemoveUploadedSrc(saved.src);
      throw dbErr;
    }
  } catch (err) {
    return next(err);
  }
});

app.put('/api/photos/:id', requireAuth, handleSingleUpload, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Identifiant invalide.' });
    }

    const existing = getPhotoById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Photo introuvable.' });
    }

    const title = sanitizeText(req.body?.title, 120);
    if (!title) {
      return res.status(400).json({ error: 'Le titre est obligatoire.' });
    }

    const camera = sanitizeText(req.body?.camera, 180);
    const format = normalizeFormat(req.body?.format);
    const location = sanitizeText(req.body?.location, 120);
    const description = sanitizeText(req.body?.description, 600);

    let nextSrc = existing.src;
    let nextIsUploaded = existing.is_uploaded;
    let newlySavedSrc = null;

    if (req.file?.buffer) {
      const detectedType = detectImageType(req.file.buffer);
      if (!detectedType) {
        return res.status(400).json({
          error: "Le fichier envoyé n'est pas une image valide (JPG, PNG, WebP, AVIF ou HEIC).",
        });
      }
      const saved = await processAndSaveUploadedImage(req.file.buffer, detectedType);
      nextSrc = saved.src;
      nextIsUploaded = 1;
      newlySavedSrc = saved.src;
    }

    try {
      const updated = await updatePhoto(id, {
        title,
        camera,
        format,
        location,
        description,
        src: nextSrc,
        is_uploaded: nextIsUploaded,
      });

      if (newlySavedSrc && existing.is_uploaded === 1) {
        safeRemoveUploadedSrc(existing.src);
      }

      invalidateStatusCache();
      return res.json({ photo: updated });
    } catch (dbErr) {
      if (newlySavedSrc) {
        safeRemoveUploadedSrc(newlySavedSrc);
      }
      throw dbErr;
    }
  } catch (err) {
    return next(err);
  }
});

app.delete('/api/photos/:id', requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Identifiant invalide.' });
    }

    const existing = getPhotoById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Photo introuvable.' });
    }

    await deletePhoto(id);
    if (existing.is_uploaded === 1) {
      safeRemoveUploadedSrc(existing.src);
    }
    invalidateStatusCache();

    return res.json({ ok: true, deleted: true, id });
  } catch (err) {
    return next(err);
  }
});

app.post('/api/contact', async (req, res, next) => {
  try {
    // Honeypot anti-spam : réponse 200 silencieuse si le champ caché est rempli
    const honeypot = sanitizeText(req.body?.website, 200);
    if (honeypot) {
      return res.status(200).json({ ok: true, id: null });
    }

    const ip = getClientIp(req);
    const limitState = contactRateLimiter.check(ip);
    if (limitState.limited) {
      res.set('Retry-After', String(limitState.retryAfterSec));
      const minutes = Math.max(1, Math.ceil(limitState.retryAfterSec / 60));
      return res.status(429).json({
        error: `Trop de messages envoyés. Réessaie dans ${minutes} minute(s).`,
        retryAfterSec: limitState.retryAfterSec,
      });
    }

    const name = sanitizeText(req.body?.name, 120);
    const email = sanitizeText(req.body?.email, 200);
    const company = sanitizeText(req.body?.company, 120);
    const subject = sanitizeText(req.body?.subject, 180);
    const message = sanitizeText(req.body?.message, 4000);

    if (!name) {
      return res.status(400).json({ error: 'Le nom est obligatoire.' });
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Adresse email invalide.' });
    }
    if (!subject) {
      return res.status(400).json({ error: 'Le sujet est obligatoire.' });
    }
    if (!message || message.length < 5) {
      return res.status(400).json({ error: 'Le message est trop court (5 caractères minimum).' });
    }

    contactRateLimiter.record(ip);
    const created = await createMessage({ name, email, company, subject, message });
    invalidateStatusCache();
    notifyContactWebhook(created);

    return res.status(201).json({ ok: true, id: created.id });
  } catch (err) {
    return next(err);
  }
});

app.get('/api/messages', requireAuth, (_req, res) => {
  const messages = listMessages();
  return res.json({ messages });
});

app.patch('/api/messages/:id', requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Identifiant invalide.' });
    }

    const status = sanitizeText(req.body?.status, 30);
    if (!ALLOWED_MESSAGE_STATUSES.has(status)) {
      return res.status(400).json({ error: 'Statut invalide (unread, read ou archived).' });
    }

    const updated = await updateMessageStatus(id, status);
    if (!updated) {
      return res.status(404).json({ error: 'Message introuvable.' });
    }

    invalidateStatusCache();
    return res.json({ message: updated });
  } catch (err) {
    return next(err);
  }
});

app.delete('/api/messages/:id', requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Identifiant invalide.' });
    }

    const removed = await deleteMessage(id);
    if (!removed) {
      return res.status(404).json({ error: 'Message introuvable.' });
    }

    invalidateStatusCache();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

app.get('/api/admin/backup', requireAuth, (_req, res, next) => {
  try {
    const buffer = getDatabaseBuffer();
    const now = new Date();
    const dateStr = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-${String(
      now.getUTCDate()
    ).padStart(2, '0')}`;
    res.setHeader('Content-Type', 'application/x-sqlite3');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="portfolio-backup-${dateStr}.sqlite"`
    );
    res.setHeader('Cache-Control', 'no-store');
    return res.send(buffer);
  } catch (err) {
    return next(err);
  }
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Route introuvable.' });
});

app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    maxAge: '7d',
    fallthrough: false,
  })
);

if (fs.existsSync(DIST_DIR)) {
  const assetsDir = path.join(DIST_DIR, 'assets');
  if (fs.existsSync(assetsDir)) {
    app.use(
      '/assets',
      express.static(assetsDir, {
        maxAge: '365d',
        immutable: true,
        fallthrough: true,
      })
    );
  }

  const photosDir = path.join(DIST_DIR, 'photos');
  if (fs.existsSync(photosDir)) {
    app.use(
      '/photos',
      express.static(photosDir, {
        maxAge: '7d',
        fallthrough: true,
      })
    );
  }

  const projectsDir = path.join(DIST_DIR, 'projects');
  if (fs.existsSync(projectsDir)) {
    app.use(
      '/projects',
      express.static(projectsDir, {
        maxAge: '7d',
        fallthrough: true,
      })
    );
  }

  const easterEggDir = path.join(DIST_DIR, 'easter-egg');
  if (fs.existsSync(easterEggDir)) {
    app.use(
      '/easter-egg',
      express.static(easterEggDir, {
        maxAge: '7d',
        fallthrough: true,
      })
    );
  }

  app.use(
    express.static(DIST_DIR, {
      setHeaders: (res, filePath) => {
        if (path.basename(filePath) === 'index.html') {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    })
  );

  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    if (/\.(xml|gz|txt|json|ico|png|jpe?g|webp|svg|woff2?|css|js|map)$/i.test(req.path)) {
      return res.status(404).type('text/plain').send('Not Found');
    }
    res.setHeader('Cache-Control', 'no-cache');
    return res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err?.status === 404) {
    return res.status(404).json({ error: 'Ressource introuvable.' });
  }
  console.error('[server]', err);
  return res.status(500).json({ error: 'Erreur interne du serveur.' });
});

async function start() {
  await initDb();
  await sampleTelemetry();
  setInterval(() => {
    sampleTelemetry();
  }, 10 * 60 * 1000).unref();
  if (process.env.NODE_ENV === 'production' && USING_DEFAULT_PASSWORD) {
    console.warn(
      '[portfolio] ATTENTION : ADMIN_PASSWORD utilise une valeur par défaut. Configure un mot de passe fort dans .env !'
    );
  }
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[portfolio] Serveur API & galerie actif sur http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[portfolio] Échec au démarrage :', err);
  process.exit(1);
});
