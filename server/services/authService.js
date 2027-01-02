import { Buffer } from 'node:buffer';
import crypto from 'node:crypto';
import { ADMIN_PASSWORD, ADMIN_SECRET, TOKEN_TTL_MS } from '../config/env.js';

export function createRateLimiter({ windowMs, maxAttempts }) {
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

export function getClientIp(req) {
  const cfHeader = req.headers?.['cf-connecting-ip'];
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

export function verifyPassword(candidate) {
  if (typeof candidate !== 'string' || !candidate) return false;
  return crypto.timingSafeEqual(sha256Buffer(candidate), sha256Buffer(ADMIN_PASSWORD));
}

function signPayload(payloadB64) {
  return crypto.createHmac('sha256', ADMIN_SECRET).update(payloadB64).digest('base64url');
}

export function createAuthToken() {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payloadB64 = Buffer.from(JSON.stringify({ sub: 'admin', exp: expiresAt })).toString(
    'base64url'
  );
  const sig = signPayload(payloadB64);
  return { token: `${payloadB64}.${sig}`, expiresAt };
}

export function verifyAuthToken(token) {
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

export function extractBearerToken(req) {
  const header = req.headers?.authorization;
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}
