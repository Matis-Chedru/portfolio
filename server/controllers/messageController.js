import { ALLOWED_MESSAGE_STATUSES, EMAIL_REGEX } from '../config/env.js';
import {
  createMessage,
  deleteMessage,
  listMessages,
  updateMessageStatus,
} from '../db.js';
import { createRateLimiter, getClientIp } from '../services/authService.js';
import { invalidateStatusCache } from '../services/telemetryService.js';
import { notifyContactWebhook } from '../services/webhookService.js';
import { parsePositiveIntId, sanitizeText } from '../utils/validation.js';

const contactRateLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxAttempts: 5 });

export async function submitContact(req, res, next) {
  try {
    // Honeypot anti-spam: silent 200 if hidden field is filled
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
}

export function list(_req, res) {
  const messages = listMessages();
  return res.json({ messages });
}

export async function updateStatus(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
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
}

export async function remove(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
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
}
