// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err?.status === 404) {
    return res.status(404).json({ error: 'Ressource introuvable.' });
  }
  console.error('[server]', err);
  return res.status(500).json({ error: 'Erreur interne du serveur.' });
}
