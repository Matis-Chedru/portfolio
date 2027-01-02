import { getDatabaseBuffer } from '../db.js';
import { getStatusPayload } from '../services/telemetryService.js';

export function health(_req, res) {
  res.json({ ok: true });
}

export function status(_req, res) {
  res.json(getStatusPayload());
}

export function downloadBackup(_req, res, next) {
  try {
    const buffer = getDatabaseBuffer();
    const now = new Date();
    const dateStr = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-${String(
      now.getUTCDate()
    ).padStart(2, '0')}`;
    res.setHeader('Content-Type', 'application/x-sqlite3');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="portfolio-backup-${dateStr}.sqlite"`
    );
    res.setHeader('Cache-Control', 'no-store');
    return res.send(buffer);
  } catch (err) {
    return next(err);
  }
}
