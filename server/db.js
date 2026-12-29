import { Buffer } from 'node:buffer';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import initSqlJs from 'sql.js';
import { seedPhotos } from './seedPhotos.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

export const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT_DIR, 'data'));
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
export const BACKUPS_DIR = path.join(DATA_DIR, 'backups');
export const DB_PATH = path.join(DATA_DIR, 'portfolio.sqlite');

const MAX_DAILY_BACKUPS = 7;
const BACKUP_FILE_RE = /^portfolio-backup-\d{4}-\d{2}-\d{2}\.sqlite$/;

let db = null;
let writeQueue = Promise.resolve();

function withWriteLock(task) {
  const run = writeQueue.then(task, task);
  writeQueue = run.catch(() => {});
  return run;
}

function ensureDirectories() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  fs.mkdirSync(BACKUPS_DIR, { recursive: true });
}

function formatDateStamp(date = new Date()) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function writeFileAtomic(targetPath, data) {
  const tmpPath = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, data);
  try {
    fs.renameSync(tmpPath, targetPath);
  } catch {
    fs.writeFileSync(targetPath, data);
    if (fs.existsSync(tmpPath)) {
      fs.unlinkSync(tmpPath);
    }
  }
}

function maintainDailyBackup(data) {
  try {
    fs.mkdirSync(BACKUPS_DIR, { recursive: true });
    const backupName = `portfolio-backup-${formatDateStamp()}.sqlite`;
    const backupPath = path.join(BACKUPS_DIR, backupName);
    writeFileAtomic(backupPath, data);

    const files = fs
      .readdirSync(BACKUPS_DIR)
      .filter((name) => BACKUP_FILE_RE.test(name))
      .sort()
      .reverse();

    for (const stale of files.slice(MAX_DAILY_BACKUPS)) {
      const stalePath = path.join(BACKUPS_DIR, stale);
      try {
        fs.unlinkSync(stalePath);
      } catch {
        // Ignore cleanup errors on already removed backup files
      }
    }
  } catch (err) {
    console.warn('[db] Impossible de mettre à jour la sauvegarde quotidienne :', err?.message || err);
  }
}

function persistDatabase({ skipBackup = false } = {}) {
  if (!db) return;
  ensureDirectories();
  const data = Buffer.from(db.export());
  writeFileAtomic(DB_PATH, data);
  if (skipBackup) {
    const todayBackup = path.join(BACKUPS_DIR, `portfolio-backup-${formatDateStamp()}.sqlite`);
    if (!fs.existsSync(todayBackup)) {
      maintainDailyBackup(data);
    }
    return;
  }
  maintainDailyBackup(data);
}

function mapPhotoRow(row) {
  return {
    id: Number(row.id),
    title: String(row.title ?? ''),
    camera: String(row.camera ?? ''),
    format: String(row.format ?? 'Numérique'),
    location: String(row.location ?? ''),
    description: String(row.description ?? ''),
    src: String(row.src ?? ''),
    is_uploaded: Number(row.is_uploaded ?? 0),
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at ?? ''),
  };
}

function mapMessageRow(row) {
  return {
    id: Number(row.id),
    name: String(row.name ?? ''),
    email: String(row.email ?? ''),
    company: String(row.company ?? ''),
    subject: String(row.subject ?? ''),
    message: String(row.message ?? ''),
    status: String(row.status ?? 'unread'),
    created_at: String(row.created_at ?? ''),
  };
}

function queryAll(sql, params = [], mapper = (row) => row) {
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) {
      rows.push(mapper(stmt.getAsObject()));
    }
    return rows;
  } finally {
    stmt.free();
  }
}

function queryOne(sql, params = [], mapper = (row) => row) {
  const rows = queryAll(sql, params, mapper);
  return rows[0] ?? null;
}

function getLastInsertId() {
  const stmt = db.prepare('SELECT last_insert_rowid() AS id');
  try {
    if (stmt.step()) {
      return Number(stmt.getAsObject().id);
    }
    return null;
  } finally {
    stmt.free();
  }
}

export async function initDb() {
  if (db) return db;

  ensureDirectories();
  const SQL = await initSqlJs();

  const dbExisted = fs.existsSync(DB_PATH);
  if (dbExisted) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(new Uint8Array(fileBuffer));
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      camera TEXT DEFAULT '',
      format TEXT DEFAULT 'Numérique',
      location TEXT DEFAULT '',
      description TEXT DEFAULT '',
      src TEXT NOT NULL,
      is_uploaded INTEGER DEFAULT 0,
      sort_order INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      company TEXT DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT DEFAULT 'unread',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS telemetry_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recorded_at INTEGER NOT NULL,
      cpu_temp_c REAL,
      memory_used_mb INTEGER,
      memory_total_mb INTEGER,
      uptime_sec INTEGER
    )
  `);

  db.run(`
    CREATE INDEX IF NOT EXISTS idx_telemetry_recorded_at
    ON telemetry_history (recorded_at)
  `);

  let needsPersist = !dbExisted;

  const countRow = queryOne('SELECT COUNT(*) AS count FROM photos');
  const count = Number(countRow?.count || 0);

  if (count === 0) {
    db.run('BEGIN TRANSACTION');
    const insertStmt = db.prepare(`
      INSERT INTO photos (title, camera, format, location, description, src, is_uploaded, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?)
    `);
    try {
      for (const item of seedPhotos) {
        insertStmt.run([
          item.title,
          item.camera ?? '',
          item.format ?? 'Numérique',
          item.location ?? '',
          item.description ?? '',
          item.src,
          item.sort_order ?? 0,
        ]);
      }
      db.run('COMMIT');
    } catch (err) {
      db.run('ROLLBACK');
      throw err;
    } finally {
      insertStmt.free();
    }
    needsPersist = true;
  } else {
    const updateLocStmt = db.prepare(`
      UPDATE photos
      SET location = ?
      WHERE src = ? AND is_uploaded = 0 AND (location IS NULL OR location = '')
    `);
    let enriched = 0;
    try {
      for (const item of seedPhotos) {
        if (!item.location) continue;
        updateLocStmt.run([item.location, item.src]);
        enriched += db.getRowsModified();
      }
    } finally {
      updateLocStmt.free();
    }
    if (enriched > 0) {
      needsPersist = true;
    }
  }

  if (needsPersist) {
    persistDatabase();
  } else {
    const todayBackup = path.join(BACKUPS_DIR, `portfolio-backup-${formatDateStamp()}.sqlite`);
    if (!fs.existsSync(todayBackup)) {
      maintainDailyBackup(Buffer.from(db.export()));
    }
  }

  return db;
}

export function getAllPhotos() {
  return queryAll(
    'SELECT id, title, camera, format, location, description, src, is_uploaded, sort_order, created_at FROM photos ORDER BY sort_order ASC, id DESC',
    [],
    mapPhotoRow
  );
}

export function getPhotoById(id) {
  return queryOne(
    'SELECT id, title, camera, format, location, description, src, is_uploaded, sort_order, created_at FROM photos WHERE id = ?',
    [Number(id)],
    mapPhotoRow
  );
}

export function createPhoto({
  title,
  camera = '',
  format = 'Numérique',
  location = '',
  description = '',
  src,
  is_uploaded = 1,
  sort_order = 0,
}) {
  return withWriteLock(() => {
    const stmt = db.prepare(`
      INSERT INTO photos (title, camera, format, location, description, src, is_uploaded, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    try {
      stmt.run([
        title,
        camera,
        format,
        location,
        description,
        src,
        is_uploaded ? 1 : 0,
        Number(sort_order) || 0,
      ]);
    } finally {
      stmt.free();
    }

    const insertedId = getLastInsertId();
    persistDatabase();
    return getPhotoById(insertedId);
  });
}

export function updatePhoto(
  id,
  { title, camera, format, location, description, src, is_uploaded }
) {
  return withWriteLock(() => {
    const stmt = db.prepare(`
      UPDATE photos
      SET title = ?, camera = ?, format = ?, location = ?, description = ?, src = ?, is_uploaded = ?
      WHERE id = ?
    `);
    try {
      stmt.run([
        title,
        camera,
        format,
        location,
        description,
        src,
        is_uploaded ? 1 : 0,
        Number(id),
      ]);
    } finally {
      stmt.free();
    }

    persistDatabase();
    return getPhotoById(id);
  });
}

export function deletePhoto(id) {
  return withWriteLock(() => {
    const stmt = db.prepare('DELETE FROM photos WHERE id = ?');
    try {
      stmt.run([Number(id)]);
    } finally {
      stmt.free();
    }

    persistDatabase();
    return true;
  });
}

export function reorderPhotos(ids) {
  return withWriteLock(() => {
    const existingPhotos = getAllPhotos();
    const existingIds = new Set(existingPhotos.map((p) => p.id));

    const orderedIds = [];
    const seen = new Set();
    for (const rawId of ids) {
      const id = Number(rawId);
      if (Number.isInteger(id) && existingIds.has(id) && !seen.has(id)) {
        orderedIds.push(id);
        seen.add(id);
      }
    }
    for (const photo of existingPhotos) {
      if (!seen.has(photo.id)) {
        orderedIds.push(photo.id);
      }
    }

    db.run('BEGIN TRANSACTION');
    const stmt = db.prepare('UPDATE photos SET sort_order = ? WHERE id = ?');
    try {
      orderedIds.forEach((id, index) => {
        stmt.run([index + 1, id]);
      });
      db.run('COMMIT');
    } catch (err) {
      db.run('ROLLBACK');
      throw err;
    } finally {
      stmt.free();
    }

    persistDatabase();
    return getAllPhotos();
  });
}

export function listMessages() {
  return queryAll(
    'SELECT id, name, email, company, subject, message, status, created_at FROM messages ORDER BY created_at DESC, id DESC',
    [],
    mapMessageRow
  );
}

export function getMessageById(id) {
  return queryOne(
    'SELECT id, name, email, company, subject, message, status, created_at FROM messages WHERE id = ?',
    [Number(id)],
    mapMessageRow
  );
}

export function createMessage({ name, email, company = '', subject, message }) {
  return withWriteLock(() => {
    const stmt = db.prepare(`
      INSERT INTO messages (name, email, company, subject, message, status)
      VALUES (?, ?, ?, ?, ?, 'unread')
    `);
    try {
      stmt.run([name, email, company, subject, message]);
    } finally {
      stmt.free();
    }

    const insertedId = getLastInsertId();
    persistDatabase();
    return getMessageById(insertedId);
  });
}

export function updateMessageStatus(id, status) {
  return withWriteLock(() => {
    const existing = getMessageById(id);
    if (!existing) return null;

    const stmt = db.prepare('UPDATE messages SET status = ? WHERE id = ?');
    try {
      stmt.run([status, Number(id)]);
    } finally {
      stmt.free();
    }

    persistDatabase();
    return getMessageById(id);
  });
}

export function deleteMessage(id) {
  return withWriteLock(() => {
    const existing = getMessageById(id);
    if (!existing) return false;

    const stmt = db.prepare('DELETE FROM messages WHERE id = ?');
    try {
      stmt.run([Number(id)]);
    } finally {
      stmt.free();
    }

    persistDatabase();
    return true;
  });
}

export function getCounts() {
  const photoRow = queryOne('SELECT COUNT(*) AS count FROM photos');
  const unreadRow = queryOne("SELECT COUNT(*) AS count FROM messages WHERE status = 'unread'");
  return {
    photoCount: Number(photoRow?.count || 0),
    unreadMessages: Number(unreadRow?.count || 0),
  };
}

export function getDatabaseBuffer() {
  if (!db) {
    throw new Error('Base de données non initialisée.');
  }
  return Buffer.from(db.export());
}

export function recordTelemetrySample({
  cpuTempC = null,
  memoryUsedMb = null,
  memoryTotalMb = null,
  uptimeSec = null,
}) {
  return withWriteLock(() => {
    const now = Date.now();
    const cutoff = now - 24 * 60 * 60 * 1000;

    const insertStmt = db.prepare(`
      INSERT INTO telemetry_history (recorded_at, cpu_temp_c, memory_used_mb, memory_total_mb, uptime_sec)
      VALUES (?, ?, ?, ?, ?)
    `);
    try {
      insertStmt.run([
        now,
        cpuTempC === null ? null : Number(cpuTempC),
        memoryUsedMb === null ? null : Number(memoryUsedMb),
        memoryTotalMb === null ? null : Number(memoryTotalMb),
        uptimeSec === null ? null : Number(uptimeSec),
      ]);
    } finally {
      insertStmt.free();
    }

    const pruneStmt = db.prepare('DELETE FROM telemetry_history WHERE recorded_at < ?');
    try {
      pruneStmt.run([cutoff]);
    } finally {
      pruneStmt.free();
    }

    persistDatabase({ skipBackup: true });
    return now;
  });
}

export function getTelemetryHistory(sinceMs = Date.now() - 24 * 60 * 60 * 1000) {
  return queryAll(
    `
      SELECT recorded_at, cpu_temp_c, memory_used_mb, memory_total_mb
      FROM telemetry_history
      WHERE recorded_at >= ?
      ORDER BY recorded_at ASC
      LIMIT 200
    `,
    [Number(sinceMs)],
    (row) => ({
      t: Number(row.recorded_at),
      cpuTempC: row.cpu_temp_c === null || row.cpu_temp_c === undefined ? null : Number(row.cpu_temp_c),
      memoryUsedMb: row.memory_used_mb === null || row.memory_used_mb === undefined ? null : Number(row.memory_used_mb),
      memoryTotalMb: row.memory_total_mb === null || row.memory_total_mb === undefined ? null : Number(row.memory_total_mb),
    })
  );
}
