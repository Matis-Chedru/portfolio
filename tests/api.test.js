import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-test-'));
process.env.DATA_DIR = tmpDir;
process.env.ADMIN_PASSWORD = 'test-secret-password';
process.env.ADMIN_SECRET = 'test-secret-key';
process.env.CONTACT_WEBHOOK_URL = '';

const { initDb } = await import('../server/db.js');
const { createApp } = await import('../server/app.js');
const { DIST_DIR } = await import('../server/config/env.js');

let server;
let baseUrl;
let authToken;
let createdMessageId;

before(async () => {
  await initDb();
  const app = createApp();
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe('API integration', () => {
  it('GET /api/health returns ok', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
  });

  it('GET /api/photos returns seeded photos', async () => {
    const res = await fetch(`${baseUrl}/api/photos`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(Array.isArray(data.photos));
    assert.ok(data.photos.length > 0);
  });

  it('POST /api/auth/login rejects bad password and accepts valid password', async () => {
    const bad = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'nope' }),
    });
    assert.equal(bad.status, 401);

    const ok = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'test-secret-password' }),
    });
    assert.equal(ok.status, 200);
    const data = await ok.json();
    assert.ok(typeof data.token === 'string' && data.token.includes('.'));
    authToken = data.token;
  });

  it('GET /api/auth/me validates Bearer token', async () => {
    const unauth = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(unauth.status, 401);

    const authed = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(authed.status, 200);
    const data = await authed.json();
    assert.equal(data.authenticated, true);
  });

  it('blocks unauthenticated access to protected routes', async () => {
    const msgRes = await fetch(`${baseUrl}/api/messages`);
    assert.equal(msgRes.status, 401);

    const delRes = await fetch(`${baseUrl}/api/photos/1`, { method: 'DELETE' });
    assert.equal(delRes.status, 401);

    const backupRes = await fetch(`${baseUrl}/api/admin/backup`);
    assert.equal(backupRes.status, 401);
  });

  it('POST /api/contact handles honeypot, validation, and valid submission', async () => {
    const bot = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bot',
        email: 'bot@example.com',
        subject: 'Spam',
        message: 'buy stuff',
        website: 'http://spam.invalid',
      }),
    });
    assert.equal(bot.status, 200);
    assert.deepEqual(await bot.json(), { ok: true, id: null });

    const invalid = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alice',
        email: 'not-an-email',
        subject: 'Stage',
        message: 'Bonjour Matis',
      }),
    });
    assert.equal(invalid.status, 400);

    const valid = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alice',
        email: 'alice@example.com',
        company: 'Acme',
        subject: 'Stage avril 2027',
        message: 'Bonjour Matis, on aimerait discuter.',
      }),
    });
    assert.equal(valid.status, 201);
    const data = await valid.json();
    assert.equal(data.ok, true);
    assert.ok(Number.isInteger(data.id));
    createdMessageId = data.id;
  });

  it('supports authenticated message lifecycle (list, patch, delete)', async () => {
    const headers = { Authorization: `Bearer ${authToken}` };

    const listRes = await fetch(`${baseUrl}/api/messages`, { headers });
    assert.equal(listRes.status, 200);
    const listData = await listRes.json();
    assert.ok(listData.messages.some((m) => m.id === createdMessageId));

    const patchRes = await fetch(`${baseUrl}/api/messages/${createdMessageId}`, {
      method: 'PATCH',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'read' }),
    });
    assert.equal(patchRes.status, 200);
    const patchData = await patchRes.json();
    assert.equal(patchData.message.status, 'read');

    const delRes = await fetch(`${baseUrl}/api/messages/${createdMessageId}`, {
      method: 'DELETE',
      headers,
    });
    assert.equal(delRes.status, 200);
  });

  it('returns 404 JSON for unknown /api routes', async () => {
    const res = await fetch(`${baseUrl}/api/unknown-route`);
    assert.equal(res.status, 404);
    const data = await res.json();
    assert.ok(data.error);
  });

  it('returns 404 text/plain for missing XML files when dist exists', async (t) => {
    if (!fs.existsSync(DIST_DIR)) {
      t.skip('dist/ not built yet');
      return;
    }
    const res = await fetch(`${baseUrl}/sitemap-index.xml`);
    assert.equal(res.status, 404);
  });
});
