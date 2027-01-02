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

  db.run(`
    CREATE TABLE IF NOT EXISTS analytics_hits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at INTEGER NOT NULL,
      day TEXT NOT NULL,
      event_type TEXT NOT NULL DEFAULT 'pageview',
      path TEXT NOT NULL,
      referrer_host TEXT DEFAULT 'direct',
      country TEXT DEFAULT 'XX',
      device TEXT DEFAULT 'desktop',
      browser TEXT DEFAULT 'Autre',
      visitor_hash TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE INDEX IF NOT EXISTS idx_analytics_day
    ON analytics_hits (day, event_type)
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS leaderboard_players (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pseudo TEXT NOT NULL,
      pseudo_key TEXT NOT NULL UNIQUE,
      token_hash TEXT NOT NULL,
      pin_hash TEXT DEFAULT '',
      is_verified INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS leaderboard_scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      game TEXT NOT NULL,
      player_id INTEGER NOT NULL,
      score INTEGER NOT NULL,
      meta_json TEXT DEFAULT '{}',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE INDEX IF NOT EXISTS idx_leaderboard_game_score
    ON leaderboard_scores (game, score DESC)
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

export function recordAnalyticsHit({
  createdAt,
  day,
  eventType = 'pageview',
  path: hitPath,
  referrerHost = 'direct',
  country = 'XX',
  device = 'desktop',
  browser = 'Autre',
  visitorHash,
}) {
  return withWriteLock(() => {
    const cutoff = Number(createdAt) - 90 * 24 * 60 * 60 * 1000;
    const insertStmt = db.prepare(`
      INSERT INTO analytics_hits (created_at, day, event_type, path, referrer_host, country, device, browser, visitor_hash)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    try {
      insertStmt.run([
        Number(createdAt),
        String(day),
        String(eventType),
        String(hitPath),
        String(referrerHost || 'direct'),
        String(country || 'XX'),
        String(device || 'desktop'),
        String(browser || 'Autre'),
        String(visitorHash),
      ]);
    } finally {
      insertStmt.free();
    }

    const pruneStmt = db.prepare('DELETE FROM analytics_hits WHERE created_at < ?');
    try {
      pruneStmt.run([cutoff]);
    } finally {
      pruneStmt.free();
    }

    persistDatabase({ skipBackup: true });
    return true;
  });
}

export function getAnalyticsSummary(rawDays = 30) {
  const days = Math.min(90, Math.max(7, Number(rawDays) || 30));
  const now = new Date();
  const dayKeys = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    dayKeys.push(formatDateStamp(d));
  }
  const startDay = dayKeys[0];

  const totalsRow = queryOne(
    `
      SELECT
        SUM(CASE WHEN event_type = 'pageview' THEN 1 ELSE 0 END) AS pageviews,
        COUNT(DISTINCT CASE WHEN event_type = 'pageview' THEN visitor_hash END) AS unique_visitors,
        SUM(CASE WHEN event_type != 'pageview' THEN 1 ELSE 0 END) AS events,
        SUM(CASE WHEN event_type = 'pageview' AND device IN ('mobile', 'tablet') THEN 1 ELSE 0 END) AS mobile_views
      FROM analytics_hits
      WHERE day >= ?
    `,
    [startDay]
  );

  const pageviews = Number(totalsRow?.pageviews || 0);
  const uniqueVisitors = Number(totalsRow?.unique_visitors || 0);
  const eventsCount = Number(totalsRow?.events || 0);
  const mobileViews = Number(totalsRow?.mobile_views || 0);
  const mobileShare = pageviews > 0 ? Math.round((mobileViews / pageviews) * 100) : 0;

  const dailyRows = queryAll(
    `
      SELECT
        day,
        COUNT(*) AS pageviews,
        COUNT(DISTINCT visitor_hash) AS visitors
      FROM analytics_hits
      WHERE day >= ? AND event_type = 'pageview'
      GROUP BY day
      ORDER BY day ASC
    `,
    [startDay]
  );
  const dailyMap = new Map(dailyRows.map((r) => [String(r.day), r]));
  const daily = dayKeys.map((day) => {
    const match = dailyMap.get(day);
    return {
      day,
      pageviews: Number(match?.pageviews || 0),
      visitors: Number(match?.visitors || 0),
    };
  });

  const topPages = queryAll(
    `
      SELECT
        path,
        COUNT(*) AS views,
        COUNT(DISTINCT visitor_hash) AS visitors
      FROM analytics_hits
      WHERE day >= ? AND event_type = 'pageview'
      GROUP BY path
      ORDER BY views DESC, path ASC
      LIMIT 10
    `,
    [startDay],
    (row) => ({
      path: String(row.path),
      views: Number(row.views || 0),
      visitors: Number(row.visitors || 0),
    })
  );

  const topReferrers = queryAll(
    `
      SELECT referrer_host, COUNT(*) AS views
      FROM analytics_hits
      WHERE day >= ? AND event_type = 'pageview'
      GROUP BY referrer_host
      ORDER BY views DESC, referrer_host ASC
      LIMIT 8
    `,
    [startDay],
    (row) => ({
      referrer: String(row.referrer_host || 'direct'),
      views: Number(row.views || 0),
    })
  );

  const countries = queryAll(
    `
      SELECT country, COUNT(*) AS views
      FROM analytics_hits
      WHERE day >= ? AND event_type = 'pageview'
      GROUP BY country
      ORDER BY views DESC, country ASC
      LIMIT 8
    `,
    [startDay],
    (row) => ({
      country: String(row.country || 'XX'),
      views: Number(row.views || 0),
    })
  );

  const devices = queryAll(
    `
      SELECT device, COUNT(*) AS views
      FROM analytics_hits
      WHERE day >= ? AND event_type = 'pageview'
      GROUP BY device
      ORDER BY views DESC
    `,
    [startDay],
    (row) => ({
      device: String(row.device || 'desktop'),
      views: Number(row.views || 0),
    })
  );

  const browsers = queryAll(
    `
      SELECT browser, COUNT(*) AS views
      FROM analytics_hits
      WHERE day >= ? AND event_type = 'pageview'
      GROUP BY browser
      ORDER BY views DESC
    `,
    [startDay],
    (row) => ({
      browser: String(row.browser || 'Autre'),
      views: Number(row.views || 0),
    })
  );

  const events = queryAll(
    `
      SELECT event_type, COUNT(*) AS count
      FROM analytics_hits
      WHERE day >= ? AND event_type != 'pageview'
      GROUP BY event_type
      ORDER BY count DESC
    `,
    [startDay],
    (row) => ({
      eventType: String(row.event_type),
      count: Number(row.count || 0),
    })
  );

  const recent = queryAll(
    `
      SELECT created_at, event_type, path, referrer_host, country, device, browser
      FROM analytics_hits
      ORDER BY created_at DESC, id DESC
      LIMIT 15
    `,
    [],
    (row) => ({
      created_at: Number(row.created_at),
      event_type: String(row.event_type),
      path: String(row.path),
      referrer_host: String(row.referrer_host || 'direct'),
      country: String(row.country || 'XX'),
      device: String(row.device || 'desktop'),
      browser: String(row.browser || 'Autre'),
    })
  );

  return {
    days,
    totals: {
      pageviews,
      uniqueVisitors,
      events: eventsCount,
      mobileShare,
    },
    daily,
    topPages,
    topReferrers,
    countries,
    devices,
    browsers,
    events,
    recent,
  };
}

function mapPlayerRow(row) {
  return {
    id: Number(row.id),
    pseudo: String(row.pseudo ?? ''),
    pseudo_key: String(row.pseudo_key ?? ''),
    token_hash: String(row.token_hash ?? ''),
    pin_hash: String(row.pin_hash ?? ''),
    is_verified: Number(row.is_verified ?? 0),
    created_at: String(row.created_at ?? ''),
    updated_at: String(row.updated_at ?? ''),
  };
}

export function findPlayerByPseudoKey(pseudoKey) {
  return queryOne(
    'SELECT id, pseudo, pseudo_key, token_hash, pin_hash, is_verified, created_at, updated_at FROM leaderboard_players WHERE pseudo_key = ?',
    [String(pseudoKey)],
    mapPlayerRow
  );
}

export function findPlayerById(id) {
  return queryOne(
    'SELECT id, pseudo, pseudo_key, token_hash, pin_hash, is_verified, created_at, updated_at FROM leaderboard_players WHERE id = ?',
    [Number(id)],
    mapPlayerRow
  );
}

export function createLeaderboardPlayer({
  pseudo,
  pseudoKey,
  tokenHash,
  pinHash = '',
  isVerified = 0,
}) {
  return withWriteLock(() => {
    const stmt = db.prepare(`
      INSERT INTO leaderboard_players (pseudo, pseudo_key, token_hash, pin_hash, is_verified)
      VALUES (?, ?, ?, ?, ?)
    `);
    try {
      stmt.run([pseudo, pseudoKey, tokenHash, pinHash, isVerified ? 1 : 0]);
    } finally {
      stmt.free();
    }

    const insertedId = getLastInsertId();
    persistDatabase();
    return findPlayerById(insertedId);
  });
}

export function updatePlayerTokenHash(id, tokenHash) {
  return withWriteLock(() => {
    const stmt = db.prepare(`
      UPDATE leaderboard_players
      SET token_hash = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    try {
      stmt.run([String(tokenHash), Number(id)]);
    } finally {
      stmt.free();
    }

    persistDatabase();
    return findPlayerById(id);
  });
}

export function recordLeaderboardScore({ game, playerId, score, metaJson = '{}' }) {
  return withWriteLock(() => {
    const stmt = db.prepare(`
      INSERT INTO leaderboard_scores (game, player_id, score, meta_json)
      VALUES (?, ?, ?, ?)
    `);
    try {
      stmt.run([String(game), Number(playerId), Number(score), String(metaJson)]);
    } finally {
      stmt.free();
    }

    const insertedId = getLastInsertId();
    persistDatabase();
    return insertedId;
  });
}

export function getLeaderboard(game, limit = 15) {
  return queryAll(
    `
      SELECT
        p.id AS player_id,
        p.pseudo,
        p.is_verified,
        MAX(s.score) AS score,
        COUNT(s.id) AS games_played,
        MAX(s.created_at) AS updated_at
      FROM leaderboard_scores s
      INNER JOIN leaderboard_players p ON p.id = s.player_id
      WHERE s.game = ?
      GROUP BY p.id, p.pseudo, p.is_verified
      ORDER BY score DESC, updated_at ASC
      LIMIT ?
    `,
    [String(game), Number(limit)],
    (row) => ({
      player_id: Number(row.player_id),
      pseudo: String(row.pseudo),
      is_verified: Boolean(Number(row.is_verified)),
      score: Number(row.score),
      games_played: Number(row.games_played),
      updated_at: String(row.updated_at || ''),
    })
  );
}

export function listLeaderboardPlayers() {
  return queryAll(
    `
      SELECT
        p.id,
        p.pseudo,
        p.is_verified,
        p.created_at,
        MAX(CASE WHEN s.game = 'iut-guessr' THEN s.score END) AS iut_guessr_best,
        MAX(CASE WHEN s.game = 'blackjack' THEN s.score END) AS blackjack_best,
        COUNT(s.id) AS total_games
      FROM leaderboard_players p
      LEFT JOIN leaderboard_scores s ON s.player_id = p.id
      GROUP BY p.id, p.pseudo, p.is_verified, p.created_at
      ORDER BY p.is_verified DESC, p.created_at DESC
    `,
    [],
    (row) => ({
      id: Number(row.id),
      pseudo: String(row.pseudo),
      is_verified: Boolean(Number(row.is_verified)),
      created_at: String(row.created_at || ''),
      iut_guessr_best:
        row.iut_guessr_best === null || row.iut_guessr_best === undefined
          ? null
          : Number(row.iut_guessr_best),
      blackjack_best:
        row.blackjack_best === null || row.blackjack_best === undefined
          ? null
          : Number(row.blackjack_best),
      total_games: Number(row.total_games || 0),
    })
  );
}

export function deleteLeaderboardPlayer(playerId) {
  return withWriteLock(() => {
    const existing = findPlayerById(playerId);
    if (!existing) return false;

    db.run('BEGIN TRANSACTION');
    try {
      const scoreStmt = db.prepare('DELETE FROM leaderboard_scores WHERE player_id = ?');
      try {
        scoreStmt.run([Number(playerId)]);
      } finally {
        scoreStmt.free();
      }

      const playerStmt = db.prepare('DELETE FROM leaderboard_players WHERE id = ?');
      try {
        playerStmt.run([Number(playerId)]);
      } finally {
        playerStmt.free();
      }

      db.run('COMMIT');
    } catch (err) {
      db.run('ROLLBACK');
      throw err;
    }

    persistDatabase();
    return true;
  });
}
