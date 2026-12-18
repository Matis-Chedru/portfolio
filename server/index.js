import { Buffer } from 'node:buffer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import express from 'express';
import multer from 'multer';
import {
  UPLOADS_DIR,
  createPhoto,
  deletePhoto,
  getAllPhotos,
  getPhotoById,
  initDb,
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
const ADMIN_SECRET =
  process.env.ADMIN_SECRET ||
  crypto.createHash('sha256').update(`portfolio-auth:${ADMIN_PASSWORD}`).digest('hex');
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

const ALLOWED_FORMATS = new Set(['Numérique', 'Argentique', 'Smartphone']);
const MIME_TO_EXT = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/avif', '.avif'],
]);
const ALLOWED_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);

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
  const fullPath = path.resolve(UPLOADS_DIR, filename);
  if (!fullPath.startsWith(path.resolve(UPLOADS_DIR))) return;
  safeUnlinkPath(fullPath);
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = MIME_TO_EXT.get(file.mimetype) || '.jpg';
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!MIME_TO_EXT.has(file.mimetype) || !ALLOWED_EXTS.has(ext)) {
      const err = new Error('Format non pris en charge. Utilisez JPG, PNG, WebP ou AVIF.');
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
        return res.status(400).json({ error: 'Fichier trop volumineux (maximum 15 Mo).' });
      }
      return res.status(400).json({ error: `Erreur de téléversement : ${err.message}` });
    }
    return res.status(err.status || 400).json({ error: err.message || 'Image invalide.' });
  });
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/auth/login', (req, res) => {
  const password = req.body?.password;
  if (!verifyPassword(password)) {
    return res.status(401).json({ error: 'Mot de passe incorrect.' });
  }
  const { token, expiresAt } = createAuthToken();
  return res.json({ token, expiresAt });
});

app.get('/api/auth/me', (req, res) => {
  const token = extractBearerToken(req);
  const payload = verifyAuthToken(token);
  if (!payload) {
    return res.status(401).json({ authenticated: false });
  }
  return res.json({ authenticated: true, expiresAt: payload.exp });
});

app.get('/api/photos', (_req, res) => {
  const photos = getAllPhotos();
  return res.json({ photos });
});

app.post('/api/photos', requireAuth, handleSingleUpload, (req, res) => {
  const title = sanitizeText(req.body?.title, 120);
  if (!title) {
    safeUnlinkPath(req.file?.path);
    return res.status(400).json({ error: 'Le titre est obligatoire.' });
  }
  if (!req.file) {
    return res.status(400).json({ error: 'Veuillez sélectionner une image.' });
  }

  const camera = sanitizeText(req.body?.camera, 180);
  const format = normalizeFormat(req.body?.format);
  const location = sanitizeText(req.body?.location, 120);
  const description = sanitizeText(req.body?.description, 600);
  const src = `/uploads/${req.file.filename}`;

  const photo = createPhoto({
    title,
    camera,
    format,
    location,
    description,
    src,
    is_uploaded: 1,
    sort_order: 0,
  });

  return res.status(201).json({ photo });
});

app.put('/api/photos/:id', requireAuth, handleSingleUpload, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    safeUnlinkPath(req.file?.path);
    return res.status(400).json({ error: 'Identifiant invalide.' });
  }

  const existing = getPhotoById(id);
  if (!existing) {
    safeUnlinkPath(req.file?.path);
    return res.status(404).json({ error: 'Photo introuvable.' });
  }

  const title = sanitizeText(req.body?.title, 120);
  if (!title) {
    safeUnlinkPath(req.file?.path);
    return res.status(400).json({ error: 'Le titre est obligatoire.' });
  }

  const camera = sanitizeText(req.body?.camera, 180);
  const format = normalizeFormat(req.body?.format);
  const location = sanitizeText(req.body?.location, 120);
  const description = sanitizeText(req.body?.description, 600);

  let nextSrc = existing.src;
  let nextIsUploaded = existing.is_uploaded;

  if (req.file) {
    nextSrc = `/uploads/${req.file.filename}`;
    nextIsUploaded = 1;
  }

  const updated = updatePhoto(id, {
    title,
    camera,
    format,
    location,
    description,
    src: nextSrc,
    is_uploaded: nextIsUploaded,
  });

  if (req.file && existing.is_uploaded === 1) {
    safeRemoveUploadedSrc(existing.src);
  }

  return res.json({ photo: updated });
});

app.delete('/api/photos/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Identifiant invalide.' });
  }

  const existing = getPhotoById(id);
  if (!existing) {
    return res.status(404).json({ error: 'Photo introuvable.' });
  }

  deletePhoto(id);
  if (existing.is_uploaded === 1) {
    safeRemoveUploadedSrc(existing.src);
  }

  return res.json({ deleted: true, id });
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
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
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
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[portfolio] Serveur API & galerie actif sur http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[portfolio] Échec au démarrage :', err);
  process.exit(1);
});
