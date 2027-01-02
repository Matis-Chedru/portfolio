import express from 'express';
import * as analyticsController from '../controllers/analyticsController.js';
import * as authController from '../controllers/authController.js';
import * as leaderboardController from '../controllers/leaderboardController.js';
import * as messageController from '../controllers/messageController.js';
import * as photoController from '../controllers/photoController.js';
import * as systemController from '../controllers/systemController.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { handleSingleUpload } from '../middlewares/uploadMiddleware.js';

export function createApiRouter() {
  const router = express.Router();

  router.get('/health', systemController.health);
  router.get('/status', systemController.status);

  router.post('/auth/login', authController.login);
  router.get('/auth/me', authController.me);

  router.get('/photos', photoController.list);
  router.patch('/photos/reorder', requireAuth, photoController.reorder);
  router.post('/photos', requireAuth, handleSingleUpload, photoController.create);
  router.put('/photos/:id', requireAuth, handleSingleUpload, photoController.update);
  router.delete('/photos/:id', requireAuth, photoController.remove);

  router.post('/contact', messageController.submitContact);
  router.get('/messages', requireAuth, messageController.list);
  router.patch('/messages/:id', requireAuth, messageController.updateStatus);
  router.delete('/messages/:id', requireAuth, messageController.remove);

  router.get('/admin/backup', requireAuth, systemController.downloadBackup);

  router.post('/analytics/hit', analyticsController.trackHit);
  router.get('/analytics/summary', requireAuth, analyticsController.getSummary);

  router.get('/leaderboard/:game', leaderboardController.getPublicLeaderboard);
  router.post('/leaderboard/:game/score', leaderboardController.submitScore);
  router.get('/admin/leaderboard', requireAuth, leaderboardController.listAdminLeaderboard);
  router.delete('/admin/leaderboard/players/:id', requireAuth, leaderboardController.deleteAdminPlayer);

  router.use((_req, res) => {
    res.status(404).json({ error: 'Route introuvable.' });
  });

  return router;
}
