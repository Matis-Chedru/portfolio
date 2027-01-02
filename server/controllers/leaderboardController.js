import {
  createLeaderboardPlayer,
  deleteLeaderboardPlayer,
  findPlayerByPseudoKey,
  getLeaderboard,
  listLeaderboardPlayers,
  recordLeaderboardScore,
  updatePlayerTokenHash,
} from '../db.js';
import {
  createRateLimiter,
  extractBearerToken,
  getClientIp,
  verifyAuthToken,
} from '../services/authService.js';
import {
  ALLOWED_GAMES,
  generatePlayerToken,
  hashSecret,
  isReservedPseudo,
  normalizePin,
  normalizePseudo,
  scoreIutGuessrRounds,
  validateBlackjackScore,
} from '../services/leaderboardService.js';
import { parsePositiveIntId } from '../utils/validation.js';

const scoreRateLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxAttempts: 25 });

export function getPublicLeaderboard(req, res) {
  const game = String(req.params.game || '');
  if (!ALLOWED_GAMES.has(game)) {
    return res.status(404).json({ error: 'Jeu introuvable.' });
  }
  return res.json({ game, entries: getLeaderboard(game, 15) });
}

export async function submitScore(req, res, next) {
  try {
    const game = String(req.params.game || '');
    if (!ALLOWED_GAMES.has(game)) {
      return res.status(404).json({ error: 'Jeu introuvable.' });
    }

    const ip = getClientIp(req);
    const limitState = scoreRateLimiter.check(ip);
    if (limitState.limited) {
      res.set('Retry-After', String(limitState.retryAfterSec));
      return res.status(429).json({
        error: 'Trop de scores envoyés récemment. Réessayez dans quelques minutes.',
      });
    }

    const normalized = normalizePseudo(req.body?.pseudo);
    if (!normalized) {
      return res.status(400).json({
        error: 'Pseudo invalide (2 à 16 caractères : lettres, chiffres, espace, - ou _).',
      });
    }
    const { pseudo, pseudoKey } = normalized;

    const pin = normalizePin(req.body?.pin);
    if (pin === null) {
      return res.status(400).json({
        error: 'Le code PIN optionnel doit contenir exactement 4 chiffres.',
      });
    }

    const isAdmin = Boolean(verifyAuthToken(extractBearerToken(req)));
    if (isReservedPseudo(pseudoKey) && !isAdmin) {
      return res.status(403).json({
        error: 'Ce pseudo est réservé au créateur du site. Choisissez un autre pseudo.',
      });
    }

    let score = 0;
    let meta = {};

    if (game === 'iut-guessr') {
      const scored = scoreIutGuessrRounds(req.body?.rounds);
      if (!scored) {
        return res.status(400).json({ error: 'Données de partie IUT Guessr invalides.' });
      }
      score = scored.totalScore;
      meta = { roundsCount: scored.roundsCount, avgDistance: scored.avgDistance };
    } else {
      const validated = validateBlackjackScore(req.body?.score, req.body?.handsPlayed);
      if (!validated) {
        return res.status(400).json({ error: 'Score Blackjack invalide.' });
      }
      score = validated.score;
      meta = { handsPlayed: validated.handsPlayed };
    }

    const incomingToken =
      typeof req.body?.playerToken === 'string' ? req.body.playerToken.trim() : '';

    let player = findPlayerByPseudoKey(pseudoKey);
    let returnedToken = incomingToken;

    if (player) {
      const tokenMatches = incomingToken && hashSecret(incomingToken) === player.token_hash;
      const adminOwnsVerified = isAdmin && player.is_verified === 1;
      const pinMatches = pin && player.pin_hash && hashSecret(pin) === player.pin_hash;

      if (tokenMatches || adminOwnsVerified) {
        returnedToken = incomingToken || generatePlayerToken();
        if (!tokenMatches && adminOwnsVerified) {
          player = await updatePlayerTokenHash(player.id, hashSecret(returnedToken));
        }
      } else if (pinMatches) {
        returnedToken = generatePlayerToken();
        player = await updatePlayerTokenHash(player.id, hashSecret(returnedToken));
      } else {
        return res.status(409).json({
          error: player.pin_hash
            ? 'Ce pseudo est déjà pris. Entrez son code PIN à 4 chiffres ou choisissez un autre pseudo.'
            : 'Ce pseudo est déjà utilisé sur un autre appareil. Choisissez un autre pseudo.',
          hasPin: Boolean(player.pin_hash),
        });
      }
    } else {
      returnedToken = generatePlayerToken();
      player = await createLeaderboardPlayer({
        pseudo,
        pseudoKey,
        tokenHash: hashSecret(returnedToken),
        pinHash: pin ? hashSecret(pin) : '',
        isVerified: isAdmin ? 1 : 0,
      });
    }

    scoreRateLimiter.record(ip);
    await recordLeaderboardScore({
      game,
      playerId: player.id,
      score,
      metaJson: JSON.stringify(meta),
    });

    return res.status(201).json({
      ok: true,
      score,
      playerToken: returnedToken,
      pseudo: player.pseudo,
      isVerified: Boolean(player.is_verified),
      entries: getLeaderboard(game, 15),
    });
  } catch (err) {
    return next(err);
  }
}

export function listAdminLeaderboard(_req, res) {
  return res.json({ players: listLeaderboardPlayers() });
}

export async function deleteAdminPlayer(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Identifiant invalide.' });
    }
    const deleted = await deleteLeaderboardPlayer(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Joueur introuvable.' });
    }
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}
