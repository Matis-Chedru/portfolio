import path from 'node:path';
import multer from 'multer';
import { ALLOWED_UPLOAD_EXTS, ALLOWED_UPLOAD_MIMES } from '../config/env.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();
    const extAllowed = ALLOWED_UPLOAD_EXTS.has(ext);
    const mimeAllowed = ALLOWED_UPLOAD_MIMES.has(mime);

    if (!extAllowed || (!mimeAllowed && mime !== '')) {
      const err = new Error('Format non pris en charge. Utilisez JPG, PNG, WebP, AVIF ou HEIC.');
      err.status = 400;
      return cb(err);
    }
    return cb(null, true);
  },
});

export function handleSingleUpload(req, res, next) {
  upload.single('image')(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'Fichier trop volumineux (maximum 20 Mo).' });
      }
      return res.status(400).json({ error: `Erreur de téléversement : ${err.message}` });
    }
    return res.status(err.status || 400).json({ error: err.message || 'Image invalide.' });
  });
}
