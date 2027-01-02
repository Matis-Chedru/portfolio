import {
  createPhoto,
  deletePhoto,
  getAllPhotos,
  getPhotoById,
  reorderPhotos,
  updatePhoto,
} from '../db.js';
import {
  detectImageType,
  processAndSaveUploadedImage,
  safeRemoveUploadedSrc,
} from '../services/imageService.js';
import { invalidateStatusCache } from '../services/telemetryService.js';
import { normalizeFormat, parsePositiveIntId, sanitizeText } from '../utils/validation.js';

export function list(_req, res) {
  const photos = getAllPhotos();
  return res.json({ photos });
}

export async function reorder(req, res, next) {
  try {
    const ids = req.body?.ids;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'Liste des identifiants invalide.' });
    }
    const photos = await reorderPhotos(ids);
    return res.json({ photos });
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const title = sanitizeText(req.body?.title, 120);
    if (!title) {
      return res.status(400).json({ error: 'Le titre est obligatoire.' });
    }
    if (!req.file?.buffer) {
      return res.status(400).json({ error: 'Veuillez sélectionner une image.' });
    }

    const detectedType = detectImageType(req.file.buffer);
    if (!detectedType) {
      return res.status(400).json({
        error: "Le fichier envoyé n'est pas une image valide (JPG, PNG, WebP, AVIF ou HEIC).",
      });
    }

    const saved = await processAndSaveUploadedImage(req.file.buffer, detectedType);
    const camera = sanitizeText(req.body?.camera, 180);
    const format = normalizeFormat(req.body?.format);
    const location = sanitizeText(req.body?.location, 120);
    const description = sanitizeText(req.body?.description, 600);

    try {
      const photo = await createPhoto({
        title,
        camera,
        format,
        location,
        description,
        src: saved.src,
        is_uploaded: 1,
        sort_order: 0,
      });
      invalidateStatusCache();
      return res.status(201).json({ photo });
    } catch (dbErr) {
      safeRemoveUploadedSrc(saved.src);
      throw dbErr;
    }
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Identifiant invalide.' });
    }

    const existing = getPhotoById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Photo introuvable.' });
    }

    const title = sanitizeText(req.body?.title, 120);
    if (!title) {
      return res.status(400).json({ error: 'Le titre est obligatoire.' });
    }

    const camera = sanitizeText(req.body?.camera, 180);
    const format = normalizeFormat(req.body?.format);
    const location = sanitizeText(req.body?.location, 120);
    const description = sanitizeText(req.body?.description, 600);

    let nextSrc = existing.src;
    let nextIsUploaded = existing.is_uploaded;
    let newlySavedSrc = null;

    if (req.file?.buffer) {
      const detectedType = detectImageType(req.file.buffer);
      if (!detectedType) {
        return res.status(400).json({
          error: "Le fichier envoyé n'est pas une image valide (JPG, PNG, WebP, AVIF ou HEIC).",
        });
      }
      const saved = await processAndSaveUploadedImage(req.file.buffer, detectedType);
      nextSrc = saved.src;
      nextIsUploaded = 1;
      newlySavedSrc = saved.src;
    }

    try {
      const updated = await updatePhoto(id, {
        title,
        camera,
        format,
        location,
        description,
        src: nextSrc,
        is_uploaded: nextIsUploaded,
      });

      if (newlySavedSrc && existing.is_uploaded === 1) {
        safeRemoveUploadedSrc(existing.src);
      }

      invalidateStatusCache();
      return res.json({ photo: updated });
    } catch (dbErr) {
      if (newlySavedSrc) {
        safeRemoveUploadedSrc(newlySavedSrc);
      }
      throw dbErr;
    }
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

    const existing = getPhotoById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Photo introuvable.' });
    }

    await deletePhoto(id);
    if (existing.is_uploaded === 1) {
      safeRemoveUploadedSrc(existing.src);
    }
    invalidateStatusCache();

    return res.json({ ok: true, deleted: true, id });
  } catch (err) {
    return next(err);
  }
}
