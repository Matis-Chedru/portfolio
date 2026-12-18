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
export const DB_PATH = path.join(DATA_DIR, 'portfolio.sqlite');

let db = null;

function ensureDirectories() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function persistDatabase() {
  if (!db) return;
  ensureDirectories();
  const data = Buffer.from(db.export());
  const tmpPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, data);
  try {
    fs.renameSync(tmpPath, DB_PATH);
  } catch {
    fs.writeFileSync(DB_PATH, data);
    if (fs.existsSync(tmpPath)) {
      fs.unlinkSync(tmpPath);
    }
  }
}

function mapRow(row) {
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

function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) {
      rows.push(mapRow(stmt.getAsObject()));
    }
    return rows;
  } finally {
    stmt.free();
  }
}

function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows[0] ?? null;
}

export async function initDb() {
  if (db) return db;

  ensureDirectories();
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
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

  const countStmt = db.prepare('SELECT COUNT(*) AS count FROM photos');
  let count = 0;
  try {
    if (countStmt.step()) {
      count = Number(countStmt.getAsObject().count || 0);
    }
  } finally {
    countStmt.free();
  }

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
    persistDatabase();
  } else if (!fs.existsSync(DB_PATH)) {
    persistDatabase();
  }

  return db;
}

export function getAllPhotos() {
  return queryAll(
    'SELECT id, title, camera, format, location, description, src, is_uploaded, sort_order, created_at FROM photos ORDER BY sort_order ASC, id DESC'
  );
}

export function getPhotoById(id) {
  return queryOne(
    'SELECT id, title, camera, format, location, description, src, is_uploaded, sort_order, created_at FROM photos WHERE id = ?',
    [Number(id)]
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

  const idStmt = db.prepare('SELECT last_insert_rowid() AS id');
  let insertedId = null;
  try {
    if (idStmt.step()) {
      insertedId = Number(idStmt.getAsObject().id);
    }
  } finally {
    idStmt.free();
  }

  persistDatabase();
  return getPhotoById(insertedId);
}

export function updatePhoto(
  id,
  { title, camera, format, location, description, src, is_uploaded }
) {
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
}

export function deletePhoto(id) {
  const stmt = db.prepare('DELETE FROM photos WHERE id = ?');
  try {
    stmt.run([Number(id)]);
  } finally {
    stmt.free();
  }

  persistDatabase();
  return true;
}
