import { ALLOWED_FORMATS } from '../config/env.js';

export function sanitizeText(value, maxLength = 300) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function normalizeFormat(value) {
  const clean = sanitizeText(value, 40);
  return ALLOWED_FORMATS.has(clean) ? clean : 'Numérique';
}

export function parsePositiveIntId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}
