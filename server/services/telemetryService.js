import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { DIST_DIR, ROOT_DIR, STATUS_CACHE_TTL_MS } from '../config/env.js';
import { getAllPhotos, getCounts, getTelemetryHistory, recordTelemetrySample } from '../db.js';

let statusCache = {
  expiresAt: 0,
  payload: null,
};

export function readCpuTempC() {
  if (process.platform !== 'linux') return null;
  try {
    const raw = fs.readFileSync('/sys/class/thermal/thermal_zone0/temp', 'utf8').trim();
    const milliC = Number(raw);
    if (!Number.isFinite(milliC) || milliC <= 0) return null;
    return Math.round((milliC / 1000) * 10) / 10;
  } catch {
    return null;
  }
}

export function detectIsPi(cpuTempC) {
  if (process.platform !== 'linux') return false;
  try {
    const model = fs.readFileSync('/proc/device-tree/model', 'utf8');
    if (model.toLowerCase().includes('raspberry pi')) return true;
  } catch {
    // Device tree model not mounted inside container
  }
  return process.arch === 'arm64' && cpuTempC !== null;
}

export function invalidateStatusCache() {
  statusCache.expiresAt = 0;
  statusCache.payload = null;
}

export function findPiPhoto() {
  const photos = getAllPhotos();
  const matched = photos.find((p) => {
    const normTitle = String(p.title || '')
      .toLowerCase()
      .replace(/[_-]+/g, ' ')
      .trim();
    const normSrc = String(p.src || '').toLowerCase();
    return (
      normTitle === 'raspberry pi' ||
      normTitle.includes('raspberry pi') ||
      normSrc.includes('raspberry-pi')
    );
  });
  if (matched) {
    return {
      src: matched.src,
      title: matched.title,
      camera: matched.camera || '',
      description: matched.description || '',
    };
  }
  const hasStaticPi =
    fs.existsSync(path.join(DIST_DIR, 'easter-egg', 'raspberry-pi.webp')) ||
    fs.existsSync(path.join(ROOT_DIR, 'public', 'easter-egg', 'raspberry-pi.webp'));
  if (hasStaticPi) {
    return {
      src: '/easter-egg/raspberry-pi.webp',
      title: 'Raspberry Pi en production',
      camera: 'Boîtier Labists ventilé',
      description: '',
    };
  }
  return null;
}

export function getStatusPayload() {
  const now = Date.now();
  if (statusCache.payload && now < statusCache.expiresAt) {
    return statusCache.payload;
  }

  const cpuTempC = readCpuTempC();
  const totalBytes = os.totalmem();
  const freeBytes = os.freemem();
  const { photoCount, unreadMessages } = getCounts();

  const payload = {
    ok: true,
    uptimeSec: Math.floor(os.uptime()),
    cpuTempC,
    memoryUsedMb: Math.round((totalBytes - freeBytes) / (1024 * 1024)),
    memoryTotalMb: Math.round(totalBytes / (1024 * 1024)),
    photoCount,
    unreadMessages,
    gitSha: process.env.GIT_SHA || 'dev',
    nodeVersion: process.version,
    platform: process.platform,
    isPi: detectIsPi(cpuTempC),
    history: getTelemetryHistory(now - 24 * 60 * 60 * 1000),
    piPhoto: findPiPhoto(),
  };

  statusCache = {
    expiresAt: now + STATUS_CACHE_TTL_MS,
    payload,
  };

  return payload;
}

export async function sampleTelemetry() {
  try {
    const cpuTempC = readCpuTempC();
    const totalBytes = os.totalmem();
    const freeBytes = os.freemem();
    await recordTelemetrySample({
      cpuTempC,
      memoryUsedMb: Math.round((totalBytes - freeBytes) / (1024 * 1024)),
      memoryTotalMb: Math.round(totalBytes / (1024 * 1024)),
      uptimeSec: Math.floor(os.uptime()),
    });
    invalidateStatusCache();
  } catch (err) {
    console.warn('[telemetry] Échantillon ignoré :', err?.message || err);
  }
}
