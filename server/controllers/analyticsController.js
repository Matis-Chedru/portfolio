import { getAnalyticsSummary, recordAnalyticsHit } from '../db.js';
import {
  ALLOWED_EVENTS,
  computeDailyVisitorHash,
  extractReferrerHost,
  formatUtcDay,
  isBotUserAgent,
  normalizeCountry,
  normalizePath,
  parseBrowser,
  parseDevice,
} from '../services/analyticsService.js';
import {
  createRateLimiter,
  extractBearerToken,
  getClientIp,
  verifyAuthToken,
} from '../services/authService.js';

const analyticsRateLimiter = createRateLimiter({ windowMs: 60 * 1000, maxAttempts: 60 });

export async function trackHit(req, res, next) {
  try {
    const token = extractBearerToken(req);
    if (token && verifyAuthToken(token)) {
      return res.status(200).json({ ok: true, ignored: 'admin' });
    }

    const ua = String(req.headers['user-agent'] || '');
    if (isBotUserAgent(ua)) {
      return res.status(200).json({ ok: true, ignored: 'bot' });
    }

    const rawEvent = typeof req.body?.eventType === 'string' ? req.body.eventType.trim() : 'pageview';
    const eventType = ALLOWED_EVENTS.has(rawEvent) ? rawEvent : 'pageview';

    const hitPath = normalizePath(req.body?.path);
    if (!hitPath) {
      return res.status(200).json({ ok: true, ignored: 'path' });
    }

    const ip = getClientIp(req);
    if (analyticsRateLimiter.check(ip).limited) {
      return res.status(200).json({ ok: true, ignored: 'rate' });
    }
    analyticsRateLimiter.record(ip);

    const createdAt = Date.now();
    const day = formatUtcDay(createdAt);
    const referrerHost = extractReferrerHost(req.body?.referrer);
    const country = normalizeCountry(req.headers['cf-ipcountry']);
    const device = parseDevice(ua);
    const browser = parseBrowser(ua);
    const visitorHash = computeDailyVisitorHash(ip, ua, day);

    await recordAnalyticsHit({
      createdAt,
      day,
      eventType,
      path: hitPath,
      referrerHost,
      country,
      device,
      browser,
      visitorHash,
    });

    return res.status(201).json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

export function getSummary(req, res) {
  const rawDays = Number(req.query?.days);
  const days = rawDays === 7 || rawDays === 90 ? rawDays : 30;
  return res.json(getAnalyticsSummary(days));
}
