import { USING_DEFAULT_PASSWORD } from '../config/env.js';
import {
  createAuthToken,
  createRateLimiter,
  extractBearerToken,
  getClientIp,
  verifyAuthToken,
  verifyPassword,
} from '../services/authService.js';

const loginRateLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxAttempts: 5 });

export function login(req, res) {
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
}

export function me(req, res) {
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
}
