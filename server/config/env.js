import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ROOT_DIR = path.resolve(__dirname, '..', '..');
export const DIST_DIR = path.join(ROOT_DIR, 'dist');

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

export const PORT = Number(process.env.PORT) || 3001;
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'matis-admin-dev';
const DEFAULT_PASSWORDS = new Set(['matis-admin-dev', 'change-me-on-pi']);
export const USING_DEFAULT_PASSWORD = DEFAULT_PASSWORDS.has(ADMIN_PASSWORD);
export const ADMIN_SECRET =
  process.env.ADMIN_SECRET ||
  crypto.createHash('sha256').update(`portfolio-auth:${ADMIN_PASSWORD}`).digest('hex');

export const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
export const STATUS_CACHE_TTL_MS = 15 * 1000;

export const ALLOWED_FORMATS = new Set(['Numérique', 'Argentique', 'Smartphone']);
export const ALLOWED_MESSAGE_STATUSES = new Set(['unread', 'read', 'archived']);
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const ALLOWED_UPLOAD_MIMES = new Set([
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
export const ALLOWED_UPLOAD_EXTS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.avif',
  '.heic',
  '.heif',
]);
export const TYPE_TO_EXT = new Map([
  ['jpeg', '.jpg'],
  ['png', '.png'],
  ['webp', '.webp'],
  ['avif', '.avif'],
  ['heic', '.heic'],
]);

export const HEIC_BRANDS = new Set(['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'mif1', 'msf1']);
export const AVIF_BRANDS = new Set(['avif', 'avis']);
