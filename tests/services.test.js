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
