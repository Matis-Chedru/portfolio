import process from 'node:process';
import { createApp } from './app.js';
import { PORT, USING_DEFAULT_PASSWORD } from './config/env.js';
import { initDb } from './db.js';
import { sampleTelemetry } from './services/telemetryService.js';

async function start() {
  await initDb();
  await sampleTelemetry();
  setInterval(() => {
    sampleTelemetry();
  }, 10 * 60 * 1000).unref();

  if (process.env.NODE_ENV === 'production' && USING_DEFAULT_PASSWORD) {
    console.warn(
      '[portfolio] ATTENTION : ADMIN_PASSWORD utilise une valeur par défaut. Configure un mot de passe fort dans .env !'
    );
  }

  const app = createApp();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[portfolio] Serveur API & galerie actif sur http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[portfolio] Échec au démarrage :', err);
  process.exit(1);
});
