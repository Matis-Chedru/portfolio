import { Buffer } from 'node:buffer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { AVIF_BRANDS, HEIC_BRANDS, TYPE_TO_EXT } from '../config/env.js';
import { UPLOADS_DIR } from '../db.js';

export function safeUnlinkPath(filePath) {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // Ignore cleanup errors on missing or already removed files
  }
}

export function safeRemoveUploadedSrc(src) {
  if (typeof src !== 'string' || !src.startsWith('/uploads/')) return;
  const filename = path.basename(src);
  if (!filename || filename === '.' || filename === '..') return;
  const uploadsRoot = path.resolve(UPLOADS_DIR) + path.sep;
  const fullPath = path.resolve(UPLOADS_DIR, filename);
  if (!fullPath.startsWith(uploadsRoot)) return;
  safeUnlinkPath(fullPath);
}

export function detectImageType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }

  // ISOBMFF (AVIF / HEIC / HEIF): ....ftyp<brand>
  if (buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
    const majorBrand = buffer.subarray(8, 12).toString('ascii').toLowerCase();
    if (AVIF_BRANDS.has(majorBrand)) return 'avif';
    if (HEIC_BRANDS.has(majorBrand)) return 'heic';

    const boxEnd = Math.min(buffer.length, buffer.readUInt32BE(0) || 32, 64);
    for (let offset = 16; offset + 4 <= boxEnd; offset += 4) {
      const brand = buffer.subarray(offset, offset + 4).toString('ascii').toLowerCase();
      if (AVIF_BRANDS.has(brand)) return 'avif';
      if (HEIC_BRANDS.has(brand)) return 'heic';
    }
  }

  return null;
}

export async function processAndSaveUploadedImage(buffer, detectedType) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  const id = crypto.randomUUID();
  const webpFilename = `${id}.webp`;
  const webpPath = path.join(UPLOADS_DIR, webpFilename);

  try {
    const webpBuffer = await sharp(buffer, { failOn: 'none' })
      .rotate()
      .resize({
        width: 2800,
        height: 2800,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 90, effort: 4 })
      .toBuffer();

    fs.writeFileSync(webpPath, webpBuffer);
    return { filename: webpFilename, src: `/uploads/${webpFilename}` };
  } catch (err) {
    safeUnlinkPath(webpPath);
    console.warn(
      `[upload] Sharp n'a pas pu convertir le fichier (${detectedType}), sauvegarde directe :`,
      err?.message || err
    );
    const fallbackExt = TYPE_TO_EXT.get(detectedType) || '.jpg';
    const fallbackFilename = `${id}${fallbackExt}`;
    const fallbackPath = path.join(UPLOADS_DIR, fallbackFilename);
    fs.writeFileSync(fallbackPath, buffer);
    return { filename: fallbackFilename, src: `/uploads/${fallbackFilename}` };
  }
}
