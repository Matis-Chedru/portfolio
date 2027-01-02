import exifr from 'exifr';

export const FORMAT_OPTIONS = ['Numérique', 'Argentique', 'Smartphone'];
export const FILTER_FORMATS = ['Tous', ...FORMAT_OPTIONS];
export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

const SMARTPHONE_RE =
  /iphone|samsung|pixel|xiaomi|oneplus|huawei|oppo|realme|redmi|poco|galaxy|sm-/i;

export function cleanFilenameTitle(filename) {
  const base = String(filename || '')
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!base) return 'Nouvelle photo';
  return base.charAt(0).toUpperCase() + base.slice(1);
}

export function formatCameraLabel(make, model) {
  const cleanMake = String(make || '').trim();
  let cleanModel = String(model || '').trim();
  if (cleanModel.startsWith('NIKON ')) {
    cleanModel = `Nikon ${cleanModel.slice(6)}`;
  }
  if (!cleanModel) return cleanMake;
  if (!cleanMake) return cleanModel;
  const firstWord = cleanMake.split(/\s+/)[0].toLowerCase();
  if (
    cleanModel.toLowerCase().includes(firstWord) ||
    cleanModel.toLowerCase().startsWith('iphone')
  ) {
    return cleanModel;
  }
  return `${cleanMake} ${cleanModel}`;
}

export async function extractPhotoMetadata(file) {
  const fallbackTitle = cleanFilenameTitle(file.name);
  try {
    const exif = await exifr.parse(file);
    if (!exif || typeof exif !== 'object') {
      return { title: fallbackTitle, camera: '', format: 'Numérique', hasExif: false };
    }

    const parts = [];
    const device = formatCameraLabel(exif.Make, exif.Model);
    if (device) parts.push(device);

    if (Number.isFinite(exif.FocalLength) && exif.FocalLength > 0) {
      parts.push(`${Number(exif.FocalLength.toFixed(1))}mm`);
    }
    if (Number.isFinite(exif.FNumber) && exif.FNumber > 0) {
      parts.push(`f/${Number(exif.FNumber.toFixed(1))}`);
    }
    if (Number.isFinite(exif.ExposureTime) && exif.ExposureTime > 0) {
      if (exif.ExposureTime < 1) {
        parts.push(`1/${Math.round(1 / exif.ExposureTime)}s`);
      } else {
        parts.push(`${Number(exif.ExposureTime.toFixed(1))}s`);
      }
    }
    if (Number.isFinite(exif.ISO) && exif.ISO > 0) {
      parts.push(`ISO ${Math.round(exif.ISO)}`);
    }

    const deviceProbe = `${exif.Make || ''} ${exif.Model || ''}`;
    const detectedFormat = SMARTPHONE_RE.test(deviceProbe) ? 'Smartphone' : 'Numérique';

    return {
      title: fallbackTitle,
      camera: parts.join(' · '),
      format: detectedFormat,
      hasExif: parts.length > 0,
    };
  } catch {
    return { title: fallbackTitle, camera: '', format: 'Numérique', hasExif: false };
  }
}

export async function preparePhotoFiles(fileList, { singleOnly = false } = {}) {
  const picked = Array.from(fileList || []);
  if (picked.length === 0) {
    return { items: [], previewUrls: [], error: '' };
  }

  const oversized = picked.filter((f) => f.size > MAX_UPLOAD_BYTES);
  const valid = picked.filter((f) => f.size <= MAX_UPLOAD_BYTES);

  if (valid.length === 0) {
    return {
      items: [],
      previewUrls: [],
      error: 'Chaque image doit faire moins de 20 Mo.',
    };
  }

  const filesToProcess = singleOnly ? [valid[0]] : valid;
  const previewUrls = [];
  const stamp = Date.now();

  const items = await Promise.all(
    filesToProcess.map(async (file, idx) => {
      const previewUrl = URL.createObjectURL(file);
      previewUrls.push(previewUrl);
      const meta = await extractPhotoMetadata(file);
      return {
        key: `${file.name}-${file.size}-${idx}-${stamp}`,
        file,
        previewUrl,
        title: meta.title,
        camera: meta.camera,
        format: meta.format,
        hasExif: meta.hasExif,
        status: 'pending',
        error: '',
      };
    })
  );

  const error =
    oversized.length > 0
      ? `${oversized.length} fichier(s) ignoré(s) car supérieur(s) à 20 Mo.`
      : '';

  return { items, previewUrls, error };
}
