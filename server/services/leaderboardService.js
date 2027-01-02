import crypto from 'node:crypto';
import { ADMIN_SECRET } from '../config/env.js';
import { IUT_LOCATION_MAP } from '../data/iutLocations.js';

export const ALLOWED_GAMES = new Set(['iut-guessr', 'blackjack']);

const RESERVED_PSEUDO_KEYS = new Set([
  'matis',
  'matischedru',
  'chedru',
  'admin',
  'administrateur',
  'root',
  'owner',
  'system',
  'moderateur',
  'mod',
]);

const PSEUDO_ALLOWED_RE = /^[\p{L}\p{N}_\- ]{2,16}$/u;

export function normalizePseudo(raw) {
  if (typeof raw !== 'string') return null;
  const pseudo = raw.trim().replace(/\s+/g, ' ');
  if (!PSEUDO_ALLOWED_RE.test(pseudo)) return null;
  const pseudoKey = pseudo
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  if (pseudoKey.length < 2) return null;
  return { pseudo, pseudoKey };
}

export function isReservedPseudo(pseudoKey) {
  if (!pseudoKey) return true;
  if (RESERVED_PSEUDO_KEYS.has(pseudoKey)) return true;
  if (pseudoKey.includes('matischedru')) return true;
  if (pseudoKey.startsWith('admin')) return true;
  return false;
}

export function hashSecret(value) {
  return crypto.createHmac('sha256', ADMIN_SECRET).update(String(value)).digest('hex');
}

export function generatePlayerToken() {
  return crypto.randomBytes(24).toString('base64url');
}

export function normalizePin(raw) {
  if (raw === undefined || raw === null || raw === '') return '';
  const cleaned = String(raw).trim();
  if (!cleaned) return '';
  return /^\d{4}$/.test(cleaned) ? cleaned : null;
}

export function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const p1 = (lat1 * Math.PI) / 180;
  const p2 = (lat2 * Math.PI) / 180;
  const dp = ((lat2 - lat1) * Math.PI) / 180;
  const dl = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dp / 2) * Math.sin(dp / 2) +
    Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) * Math.sin(dl / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function scoreIutGuessrRounds(rounds) {
  if (!Array.isArray(rounds) || rounds.length < 1 || rounds.length > 5) {
    return null;
  }

  const seenIds = new Set();
  let totalScore = 0;
  let distSum = 0;
  let distCount = 0;

  for (const round of rounds) {
    const locationId = Number(round?.locationId);
    if (!Number.isInteger(locationId) || seenIds.has(locationId)) return null;
    const target = IUT_LOCATION_MAP.get(locationId);
    if (!target) return null;
    seenIds.add(locationId);

    const guessLat = round?.guessLat;
    const guessLng = round?.guessLng;
    const hasCoords =
      typeof guessLat === 'number' &&
      typeof guessLng === 'number' &&
      Number.isFinite(guessLat) &&
      Number.isFinite(guessLng) &&
      guessLat >= -90 &&
      guessLat <= 90 &&
      guessLng >= -180 &&
      guessLng <= 180;

    if (!hasCoords) continue;

    const dist = haversineMeters(guessLat, guessLng, target.lat, target.lng);
    distSum += dist;
    distCount += 1;

    if (dist <= 5) {
      totalScore += 5000;
    } else if (dist <= 300) {
      totalScore += Math.max(0, Math.round(5000 * (1 - dist / 300)));
    }
  }

  return {
    totalScore,
    roundsCount: rounds.length,
    avgDistance: distCount > 0 ? Math.round(distSum / distCount) : null,
  };
}

export function validateBlackjackScore(rawScore, rawHands) {
  const score = Number(rawScore);
  const handsPlayed = Number(rawHands);
  if (!Number.isInteger(score) || score <= 100 || score > 100000) return null;
  if (!Number.isInteger(handsPlayed) || handsPlayed < 1 || handsPlayed > 10000) return null;
  return { score, handsPlayed };
}
