import fs from 'node:fs';
import path from 'node:path';
import compression from 'compression';
import express from 'express';
import helmet from 'helmet';
import { DIST_DIR } from './config/env.js';
import { UPLOADS_DIR } from './db.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { createApiRouter } from './routes/apiRouter.js';

const STATIC_EXT_RE = /\.(xml|gz|txt|json|ico|png|jpe?g|webp|svg|woff2?|css|js|map)$/i;

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(compression());
  app.use(
    helmet({
      crossOriginEmbedderPolicy: false,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", 'https://static.cloudflareinsights.com'],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: [
            "'self'",
            'data:',
            'blob:',
            'https://tile.openstreetmap.org',
            'https://*.tile.openstreetmap.org',
            'https://server.arcgisonline.com',
            'https://*.basemaps.cartocdn.com',
          ],
          connectSrc: [
            "'self'",
            'https://cloudflareinsights.com',
            'https://tile.openstreetmap.org',
            'https://*.tile.openstreetmap.org',
            'https://server.arcgisonline.com',
            'https://*.basemaps.cartocdn.com',
          ],
          workerSrc: ["'self'", 'blob:'],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          upgradeInsecureRequests: null,
        },
      },
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.use('/api', createApiRouter());

  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      maxAge: '7d',
      fallthrough: false,
    })
  );

  if (fs.existsSync(DIST_DIR)) {
    const staticMounts = [
      { route: '/assets', dir: 'assets', options: { maxAge: '365d', immutable: true, fallthrough: true } },
      { route: '/photos', dir: 'photos', options: { maxAge: '7d', fallthrough: true } },
      { route: '/projects', dir: 'projects', options: { maxAge: '7d', fallthrough: true } },
      { route: '/easter-egg', dir: 'easter-egg', options: { maxAge: '7d', fallthrough: true } },
      { route: '/images', dir: 'images', options: { maxAge: '30d', fallthrough: true } },
    ];

    for (const mount of staticMounts) {
      const fullDir = path.join(DIST_DIR, mount.dir);
      if (fs.existsSync(fullDir)) {
        app.use(mount.route, express.static(fullDir, mount.options));
      }
    }

    app.use(
      express.static(DIST_DIR, {
        setHeaders: (res, filePath) => {
          if (path.basename(filePath) === 'index.html') {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );

    app.use((req, res, next) => {
      if (req.method !== 'GET') return next();
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
      if (STATIC_EXT_RE.test(req.path)) {
        return res.status(404).type('text/plain').send('Not Found');
      }
      res.setHeader('Cache-Control', 'no-cache');
      return res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.use(errorHandler);

  return app;
}
