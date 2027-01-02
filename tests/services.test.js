import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

process.env.ADMIN_PASSWORD = 'unit-test-password';
process.env.ADMIN_SECRET = 'unit-test-secret';

const {
  createAuthToken,
  createRateLimiter,
  getClientIp,
  verifyAuthToken,
  verifyPassword,
} = await import('../server/services/authService.js');
const { detectImageType } = await import('../server/services/imageService.js');
const {
  normalizeFormat,
  parsePositiveIntId,
  sanitizeText,
} = await import('../server/utils/validation.js');
const {
  computeDailyVisitorHash,
  extractReferrerHost,
  isBotUserAgent,
  normalizeCountry,
  normalizePath,
  parseBrowser,
  parseDevice,
} = await import('../server/services/analyticsService.js');
const {
  haversineMeters,
  isReservedPseudo,
  normalizePin,
  normalizePseudo,
  scoreIutGuessrRounds,
  validateBlackjackScore,
} = await import('../server/services/leaderboardService.js');

describe('authService', () => {
  it('verifies matching and non-matching passwords', () => {
    assert.equal(verifyPassword('unit-test-password'), true);
    assert.equal(verifyPassword('wrong-password'), false);
    assert.equal(verifyPassword(''), false);
    assert.equal(verifyPassword(null), false);
  });

  it('signs and validates auth tokens and rejects tampered ones', () => {
    const { token, expiresAt } = createAuthToken();
    assert.ok(expiresAt > Date.now());
    const payload = verifyAuthToken(token);
    assert.equal(payload?.sub, 'admin');

    const [body, sig] = token.split('.');
    const flipped = sig[0] === 'a' ? `b${sig.slice(1)}` : `a${sig.slice(1)}`;
    assert.equal(verifyAuthToken(`${body}.${flipped}`), null);
    assert.equal(verifyAuthToken('malformed-token'), null);
    assert.equal(verifyAuthToken(null), null);
  });

  it('rate limits after maxAttempts and resets cleanly', () => {
    const limiter = createRateLimiter({ windowMs: 60_000, maxAttempts: 2 });
    assert.equal(limiter.check('1.2.3.4').limited, false);
    limiter.record('1.2.3.4');
    assert.equal(limiter.check('1.2.3.4').remaining, 1);
    limiter.record('1.2.3.4');
    const blocked = limiter.check('1.2.3.4');
    assert.equal(blocked.limited, true);
    assert.ok(blocked.retryAfterSec >= 1);
    limiter.reset('1.2.3.4');
    assert.equal(limiter.check('1.2.3.4').limited, false);
  });

  it('prefers cf-connecting-ip header over req.ip', () => {
    assert.equal(
      getClientIp({ headers: { 'cf-connecting-ip': '203.0.113.7, 10.0.0.1' }, ip: '127.0.0.1' }),
      '203.0.113.7'
    );
    assert.equal(getClientIp({ headers: {}, ip: '198.51.100.5' }), '198.51.100.5');
  });
});

describe('imageService.detectImageType', () => {
  it('detects jpeg, png, webp, avif, and heic magic bytes', () => {
    assert.equal(detectImageType(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])), 'jpeg');
    assert.equal(
      detectImageType(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])),
      'png'
    );
    assert.equal(detectImageType(Buffer.from('RIFF1234WEBP')), 'webp');
    assert.equal(detectImageType(Buffer.from('\x00\x00\x00\x18ftypavif\x00\x00\x00\x00')), 'avif');
    assert.equal(detectImageType(Buffer.from('\x00\x00\x00\x18ftypheic\x00\x00\x00\x00')), 'heic');
    assert.equal(detectImageType(Buffer.from('not an image at all')), null);
    assert.equal(detectImageType(Buffer.from([1, 2, 3])), null);
  });
});

describe('validation utils', () => {
  it('sanitizes text, normalizes formats, and parses positive integer ids', () => {
    assert.equal(sanitizeText('  bonjour  ', 5), 'bonjo');
    assert.equal(sanitizeText(42), '');
    assert.equal(normalizeFormat('Argentique'), 'Argentique');
    assert.equal(normalizeFormat('Smartphone'), 'Smartphone');
    assert.equal(normalizeFormat('Inconnu'), 'Numérique');
    assert.equal(parsePositiveIntId('7'), 7);
    assert.equal(parsePositiveIntId('0'), null);
    assert.equal(parsePositiveIntId('-3'), null);
    assert.equal(parsePositiveIntId('abc'), null);
  });
});

describe('analyticsService', () => {
  it('filters bots and parses devices and browsers', () => {
    assert.equal(isBotUserAgent('Googlebot/2.1'), true);
    assert.equal(isBotUserAgent('Chrome-Lighthouse'), true);
    assert.equal(isBotUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Safari/604.1'), false);

    assert.equal(parseDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)'), 'mobile');
    assert.equal(parseDevice('Mozilla/5.0 (iPad; CPU OS 17_0)'), 'tablet');
    assert.equal(parseDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'), 'desktop');

    assert.equal(parseBrowser('Mozilla/5.0 Edg/130.0'), 'Edge');
    assert.equal(parseBrowser('Mozilla/5.0 Chrome/130.0 Safari/537.36'), 'Chrome');
    assert.equal(parseBrowser('Mozilla/5.0 Firefox/131.0'), 'Firefox');
    assert.equal(parseBrowser('Mozilla/5.0 Version/17.0 Safari/605.1.15'), 'Safari');
  });

  it('normalizes paths, referrers, countries and rotates visitor hashes daily', () => {
    assert.equal(normalizePath('/projets/?foo=bar#top'), '/projets');
    assert.equal(normalizePath('/'), '/');
    assert.equal(normalizePath('/admin'), null);
    assert.equal(normalizePath('/api/health'), null);

    assert.equal(extractReferrerHost('https://www.linkedin.com/feed/'), 'linkedin.com');
    assert.equal(extractReferrerHost('https://matis-chedru.fr/projets'), 'direct');
    assert.equal(extractReferrerHost(''), 'direct');

    assert.equal(normalizeCountry('fr'), 'FR');
    assert.equal(normalizeCountry('invalid'), 'XX');

    const h1 = computeDailyVisitorHash('1.2.3.4', 'UA', '2027-01-01');
    const h2 = computeDailyVisitorHash('1.2.3.4', 'UA', '2027-01-01');
    const h3 = computeDailyVisitorHash('1.2.3.4', 'UA', '2027-01-02');
    assert.equal(h1, h2);
    assert.notEqual(h1, h3);
  });
});

describe('leaderboardService', () => {
  it('normalizes pseudos, blocks reserved ones, and validates optional PINs', () => {
    const p = normalizePseudo('  Léo  974 ');
    assert.equal(p?.pseudo, 'Léo 974');
    assert.equal(p?.pseudoKey, 'leo974');
    assert.equal(normalizePseudo('a'), null);
    assert.equal(normalizePseudo('x'.repeat(20)), null);

    assert.equal(isReservedPseudo('matis'), true);
    assert.equal(isReservedPseudo('matischedru'), true);
    assert.equal(isReservedPseudo('admin123'), true);
    assert.equal(isReservedPseudo('leo974'), false);

    assert.equal(normalizePin(''), '');
    assert.equal(normalizePin('1234'), '1234');
    assert.equal(normalizePin('12a4'), null);
    assert.equal(normalizePin('123'), null);
  });

  it('scores IUT Guessr rounds server-side and validates Blackjack scores', () => {
    const dist = haversineMeters(43.635586, 3.850377, 43.635586, 3.850377);
    assert.equal(dist, 0);

    const exact = scoreIutGuessrRounds([
      { locationId: 1, guessLat: 43.63558608333335, guessLng: 3.8503777777777826 },
      { locationId: 2, guessLat: 48.8566, guessLng: 2.3522 },
    ]);
    assert.equal(exact?.totalScore, 5000);
    assert.equal(exact?.roundsCount, 2);
    assert.equal(scoreIutGuessrRounds([{ locationId: 999, guessLat: 43.6, guessLng: 3.8 }]), null);
    assert.equal(scoreIutGuessrRounds([
      { locationId: 1, guessLat: 43.6, guessLng: 3.8 },
      { locationId: 1, guessLat: 43.6, guessLng: 3.8 },
    ]), null);

    assert.deepEqual(validateBlackjackScore(250, 4), { score: 250, handsPlayed: 4 });
    assert.equal(validateBlackjackScore(100, 1), null);
    assert.equal(validateBlackjackScore(999999, 1), null);
    assert.equal(validateBlackjackScore(250, 0), null);
  });
});
