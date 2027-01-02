import crypto from 'node:crypto';
import { ADMIN_SECRET } from '../config/env.js';

export const ALLOWED_EVENTS = new Set([
  'pageview',
  'cv_print',
  'outbound_github',
  'outbound_linkedin',
  'game_start_iut_guessr',
  'game_start_blackjack',
]);

const BOT_UA_RE =
  /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|curl|wget|python-requests|httpclient|uptime|monitor|pingdom|facebookexternalhit|linkedinbot|discordbot|whatsapp|slackbot|ahrefs|semrush|bingpreview/i;

export function isBotUserAgent(ua) {
  if (!ua || typeof ua !== 'string') return false;
  return BOT_UA_RE.test(ua);
}

export function parseDevice(ua) {
  if (!ua || typeof ua !== 'string') return 'desktop';
  if (/ipad|tablet|playbook|silk/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))) {
    return 'tablet';
  }
  if (/mobi|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) {
    return 'mobile';
  }
  return 'desktop';
}

export function parseBrowser(ua) {
  if (!ua || typeof ua !== 'string') return 'Autre';
  if (/edg\//i.test(ua)) return 'Edge';
  if (/opr\/|opera/i.test(ua)) return 'Opera';
  if (/firefox|fxios/i.test(ua)) return 'Firefox';
  if (/chrome|crios/i.test(ua)) return 'Chrome';
  if (/safari/i.test(ua)) return 'Safari';
  return 'Autre';
}

export function normalizePath(rawPath) {
  if (typeof rawPath !== 'string') return null;
  const cleaned = rawPath.split('?')[0].split('#')[0].trim();
  if (!cleaned || !cleaned.startsWith('/')) return null;
  const trimmed = cleaned.length > 1 ? cleaned.replace(/\/+$/, '') : '/';
  if (trimmed.startsWith('/admin') || trimmed.startsWith('/api')) return null;
  return trimmed.slice(0, 120);
}

export function extractReferrerHost(rawReferrer) {
  if (!rawReferrer || typeof rawReferrer !== 'string') return 'direct';
  try {
    const parsed = new URL(rawReferrer);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    if (
      !host ||
      host === 'matis-chedru.fr' ||
      host === 'localhost' ||
      host === '127.0.0.1'
    ) {
      return 'direct';
    }
    return host.slice(0, 80);
  } catch {
    return 'direct';
  }
}

export function normalizeCountry(rawCountry) {
  if (typeof rawCountry !== 'string') return 'XX';
  const code = rawCountry.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) ? code : 'XX';
}

export function formatUtcDay(ms = Date.now()) {
  const date = new Date(ms);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function computeDailyVisitorHash(ip, ua, dayStr) {
  return crypto
    .createHmac('sha256', ADMIN_SECRET)
    .update(`${dayStr}|${String(ip || '')}|${String(ua || '')}`)
    .digest('hex')
    .slice(0, 16);
}
