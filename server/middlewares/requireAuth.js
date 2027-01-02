import { extractBearerToken, verifyAuthToken } from '../services/authService.js';

export function requireAuth(req, res, next) {
  const token = extractBearerToken(req);
  const payload = verifyAuthToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Authentification requise.' });
  }
  req.auth = payload;
  return next();
}
