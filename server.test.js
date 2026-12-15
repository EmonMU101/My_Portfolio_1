import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from './server.js';

function startTestServer() {
  const app = createApp();
  const server = http.createServer(app);
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${port}`,
        close: () =>
          new Promise((r) => {
            server.closeAllConnections?.();
            server.close(r);
          }),
      });
    });
  });
}

test('serves Rahad Ahmed Emon portfolio, terminal resume, and static assets', async () => {
  const srv = await startTestServer();
  try {
    const home = await fetch(`${srv.baseUrl}/`);
    assert.equal(home.status, 200);
    const homeHtml = await home.text();
    assert.match(homeHtml, /Rahad Ahmed Emon/);
    assert.doesNotMatch(homeHtml, /Marjo Ballabani/i);

    const terminal = await fetch(`${srv.baseUrl}/terminal.html`);
    assert.equal(terminal.status, 200);
    const terminalHtml = await terminal.text();
    assert.match(terminalHtml, /Rahad Ahmed Emon/);
    assert.doesNotMatch(terminalHtml, /Marjo Ballabani/i);

    assert.match(homeHtml, /\/assets\/aistudio\/image_29c9d50c\.png/);

    const photo = await fetch(`${srv.baseUrl}/assets/aistudio/image_29c9d50c.png`);
    assert.equal(photo.status, 200);
    assert.match(photo.headers.get('content-type') || '', /image\/png/);

    const cvPdf = await fetch(
      `${srv.baseUrl}/assets/aistudio/Rahad_Ahmed_Emon_Refined_CV_615e769a.pdf`
    );
    assert.equal(cvPdf.status, 200);
    assert.match(cvPdf.headers.get('content-type') || '', /application\/pdf/);
  } finally {
    await srv.close();
  }
});

test('serves Admin Dashboard, Firebase client config, and shared sync scripts', async () => {
  const srv = await startTestServer();
  try {
    const adminPage = await fetch(`${srv.baseUrl}/admin`);
    assert.equal(adminPage.status, 200);
    const adminHtml = await adminPage.text();
    assert.match(adminHtml, /Portfolio Admin Console|Admin Console/i);

    const fbConfig = await fetch(`${srv.baseUrl}/firebase-applet-config.json`);
    assert.equal(fbConfig.status, 200);
    const configJson = await fbConfig.json();
    assert.ok(configJson.projectId);
    assert.ok(configJson.firestoreDatabaseId);

    for (const scriptPath of [
      '/shared/default-portfolio-data.js',
      '/shared/firebase-client.js',
      '/shared/portfolio-live-sync.js',
      '/admin/admin.js',
    ]) {
      const res = await fetch(`${srv.baseUrl}${scriptPath}`);
      assert.equal(res.status, 200, `expected 200 for ${scriptPath}`);
    }
  } finally {
    await srv.close();
  }
});

test('blocks access to server, package, and security specification files', async () => {
  const srv = await startTestServer();
  try {
    for (const blocked of [
      '/server.js',
      '/package.json',
      '/server.test.js',
      '/firestore.rules',
      '/firebase-blueprint.json',
      '/security_spec.md',
      '/eslint.config.mjs',
    ]) {
      const res = await fetch(`${srv.baseUrl}${blocked}`);
      assert.equal(res.status, 404, `expected 404 for ${blocked}`);
    }
  } finally {
    await srv.close();
  }
});

test('serves SVG fallbacks and static hero icons for portfolio', async () => {
  const srv = await startTestServer();
  try {
    for (const img of ['arrow.svg', 'arrow.png', 'cv-icon.svg', 'pirat.png']) {
      const res = await fetch(`${srv.baseUrl}/image/${img}`);
      assert.equal(res.status, 200, `expected 200 for ${img}`);
      assert.match(res.headers.get('content-type') || '', /image\/svg\+xml/);
    }
    const missing = await fetch(`${srv.baseUrl}/image/does-not-exist.png`);
    assert.equal(missing.status, 404);
  } finally {
    await srv.close();
  }
});

test('serves dedicated /experience/:slug showcase page, new JS modules, artwork, and protects upload API', async () => {
  const srv = await startTestServer();
  try {
    const orgPage = await fetch(`${srv.baseUrl}/experience/mu-debating-club`);
    assert.equal(orgPage.status, 200);
    const orgHtml = await orgPage.text();
    assert.match(orgHtml, /Organization Showcase/);
    assert.match(orgHtml, /\/experience\/showcase\.js/);

    for (const assetPath of [
      '/experience/showcase.js',
      '/experience/showcase.css',
      '/admin/experience-hub.js',
      '/src/assets/images/mudc_debate_poster_1797291963201.jpg',
    ]) {
      const res = await fetch(`${srv.baseUrl}${assetPath}`);
      assert.equal(res.status, 200, `expected 200 for ${assetPath}`);
    }

    const unauthUpload = await fetch(`${srv.baseUrl}/api/admin/upload-image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: 'test.png', mimeType: 'image/png', dataBase64: 'AAAA' }),
    });
    assert.equal(unauthUpload.status, 401);

    const blockedNetlify = await fetch(`${srv.baseUrl}/netlify.toml`);
    assert.equal(blockedNetlify.status, 404);
  } finally {
    await srv.close();
  }
});

test('includes all static portfolio assets on disk for static hosts like Netlify', async () => {
  const fs = await import('node:fs');
  for (const relPath of [
    'assets/aistudio/logo_9fd1404d.png',
    'assets/aistudio/image_29c9d50c.png',
    'assets/aistudio/Rahad_Ahmed_Emon_Refined_CV_615e769a.pdf',
    'image/cv-icon.svg',
    'image/arrow.svg',
    'netlify.toml',
  ]) {
    assert.equal(fs.existsSync(relPath), true, `expected ${relPath} to exist for static Netlify hosting`);
  }
});

