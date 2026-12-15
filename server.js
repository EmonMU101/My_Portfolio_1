import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const BOOTSTRAPPED_ADMIN_EMAIL = 'rahadahmedemon11@gmail.com';
const UPLOADS_DIR = path.join(__dirname, 'public', 'assets', 'uploads');

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
let cachedCerts = { certs: null, expiresAt: 0 };

function getFirebaseProjectId() {
  try {
    const cfgPath = path.join(__dirname, 'firebase-applet-config.json');
    const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    return cfg.projectId || '';
  } catch {
    return '';
  }
}

async function getGooglePublicCerts() {
  if (cachedCerts.certs && Date.now() < cachedCerts.expiresAt) {
    return cachedCerts.certs;
  }
  const resp = await fetch(GOOGLE_CERTS_URL);
  if (!resp.ok) throw new Error('Unable to load Firebase signing certificates.');
  const certs = await resp.json();
  const cc = resp.headers.get('cache-control') || '';
  const match = cc.match(/max-age=(\d+)/i);
  const ttlMs = match ? Number(match[1]) * 1000 : 300_000;
  cachedCerts = { certs, expiresAt: Date.now() + ttlMs };
  return certs;
}

function decodeBase64UrlJson(segment) {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(Buffer.from(padded, 'base64').toString('utf8'));
}

async function verifyAdminFirebaseToken(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, error: 'Missing Authorization Bearer token.' };
  }
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3) {
    return { ok: false, error: 'Malformed Firebase ID token.' };
  }

  let header;
  let payload;
  try {
    header = decodeBase64UrlJson(parts[0]);
    payload = decodeBase64UrlJson(parts[1]);
  } catch {
    return { ok: false, error: 'Invalid token encoding.' };
  }

  const projectId = getFirebaseProjectId();
  if (!projectId) {
    return { ok: false, error: 'Firebase project configuration missing.' };
  }

  if (header.alg !== 'RS256' || !header.kid) {
    return { ok: false, error: 'Unsupported token algorithm.' };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.aud !== projectId || payload.iss !== `https://securetoken.google.com/${projectId}`) {
    return { ok: false, error: 'Token audience or issuer mismatch.' };
  }
  if (!payload.exp || payload.exp <= nowSec) {
    return { ok: false, error: 'Authentication token has expired.' };
  }
  if (
    payload.email_verified !== true ||
    String(payload.email || '').trim().toLowerCase() !== BOOTSTRAPPED_ADMIN_EMAIL
  ) {
    return { ok: false, error: 'Admin authorization required.' };
  }

  try {
    const certs = await getGooglePublicCerts();
    const cert = certs[header.kid];
    if (!cert) return { ok: false, error: 'Signing key not recognized.' };
    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${parts[0]}.${parts[1]}`);
    verifier.end();
    const sig = Buffer.from(parts[2].replace(/-/g, '+').replace(/_/g, '/'), 'base64');
    if (!verifier.verify(cert, sig)) {
      return { ok: false, error: 'Invalid token signature.' };
    }
    return { ok: true, uid: payload.sub, email: payload.email };
  } catch {
    return { ok: false, error: 'Could not verify authentication signature.' };
  }
}

const ALLOWED_IMAGE_MIME = new Map([
  ['image/png', 'png'],
  ['image/jpeg', 'jpg'],
  ['image/webp', 'webp'],
  ['image/gif', 'gif'],
]);

const BLOCKED_PREFIXES = ['/node_modules', '/.'];
const BLOCKED_EXACT = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
  '/firestore.rules',
  '/draft_firestore.rules',
  '/firebase-blueprint.json',
  '/security_spec.md',
  '/eslint.config.mjs',
  '/netlify.toml',
]);

const FALLBACK_IMAGES = {
  'avatar-gpt.png': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <rect width="400" height="400" fill="#ffd93d"/>
  <g stroke="#000" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M0 80 H400 M0 160 H400 M0 240 H400 M0 320 H400 M80 0 V400 M160 0 V400 M240 0 V400 M320 0 V400" stroke="#000" stroke-opacity="0.08" stroke-width="2"/>
    <circle cx="200" cy="185" r="128" fill="#66d9ef"/>
    <path d="M92 385 C98 308 142 276 200 276 C258 276 302 308 308 385 Z" fill="#1a1a1a"/>
    <path d="M168 278 L200 324 L232 278" fill="#ff6b9d"/>
    <rect x="174" y="232" width="52" height="54" rx="18" fill="#f7c8a0"/>
    <ellipse cx="122" cy="182" rx="14" ry="20" fill="#f7c8a0"/>
    <ellipse cx="278" cy="182" rx="14" ry="20" fill="#f7c8a0"/>
    <rect x="128" y="100" width="144" height="156" rx="68" fill="#f7c8a0"/>
    <path d="M126 154 C126 96 156 76 204 76 C248 76 276 102 274 150 C252 126 218 118 176 124 C152 128 136 138 126 154 Z" fill="#1a1a1a"/>
    <rect x="148" y="158" width="42" height="28" rx="8" fill="#ffffff"/>
    <rect x="210" y="158" width="42" height="28" rx="8" fill="#ffffff"/>
    <line x1="190" y1="171" x2="210" y2="171"/>
    <circle cx="171" cy="172" r="6" fill="#000"/>
    <circle cx="231" cy="172" r="6" fill="#000"/>
    <path d="M174 214 Q200 232 226 214" fill="none"/>
    <rect x="26" y="324" width="102" height="44" rx="6" fill="#a8e6cf"/>
    <text x="77" y="354" text-anchor="middle" font-family="monospace" font-size="24" font-weight="700" stroke="none" fill="#000">&lt;MB/&gt;</text>
  </g>
</svg>`,
  'arrow.png': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 80" width="140" height="80">
  <path d="M12 52 Q68 22 122 40" fill="none" stroke="#1a1a1a" stroke-width="5" stroke-linecap="round"/>
  <path d="M104 24 L125 41 L100 52" fill="none" stroke="#1a1a1a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`,
  'caffe-icon.gif': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="52" height="52">
  <g stroke="#000" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M22 14 Q20 9 23 5" fill="none"/>
    <path d="M32 14 Q30 9 33 5" fill="none"/>
    <path d="M42 14 Q40 9 43 5" fill="none"/>
    <path d="M14 22 H46 V40 C46 49 39 54 30 54 C21 54 14 49 14 40 Z" fill="#ffd93d"/>
    <path d="M46 26 H52 C56 26 58 29 58 33 C58 37 56 40 52 40 H46" fill="none"/>
    <rect x="18" y="27" width="24" height="8" rx="2" fill="#6f4e37"/>
    <line x1="10" y1="58" x2="50" y2="58"/>
  </g>
</svg>`,
  'lazyfire-logo.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect x="4" y="4" width="56" height="56" rx="10" fill="#ffd93d" stroke="#000" stroke-width="4"/>
  <path d="M34 12 C34 22 46 24 46 37 C46 46 39 52 31 52 C22 52 16 45 16 36 C16 28 22 23 25 18 C25 24 29 25 30 22 C31 18 32 14 34 12 Z" fill="#ff6b35" stroke="#000" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M32 30 C35 34 38 37 38 42 C38 46 35 48 31 48 C27 48 24 45 24 41 C24 37 28 34 32 30 Z" fill="#fff176" stroke="#000" stroke-width="2.5"/>
</svg>`,
  'cv-icon.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="52" height="52">
  <g stroke="#000" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M16 8 H38 L50 20 V56 H16 Z" fill="#ffd93d"/>
    <path d="M38 8 V20 H50" fill="#66d9ef"/>
    <line x1="23" y1="30" x2="43" y2="30"/>
    <line x1="23" y1="39" x2="43" y2="39"/>
    <line x1="23" y1="48" x2="35" y2="48"/>
  </g>
</svg>`,
  'pirat.png': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <g stroke="#000" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="100" cy="112" r="56" fill="#f7c8a0"/>
    <path d="M34 86 Q100 32 166 86 L154 96 Q100 72 46 96 Z" fill="#1a1a1a"/>
    <path d="M54 78 Q100 20 146 78 Z" fill="#1a1a1a"/>
    <circle cx="100" cy="58" r="10" fill="#ffd93d"/>
    <line x1="88" y1="68" x2="112" y2="50" stroke="#ffd93d" stroke-width="4"/>
    <line x1="88" y1="50" x2="112" y2="68" stroke="#ffd93d" stroke-width="4"/>
    <line x1="50" y1="98" x2="150" y2="112"/>
    <circle cx="80" cy="110" r="13" fill="#1a1a1a"/>
    <circle cx="122" cy="110" r="6" fill="#000"/>
    <path d="M84 138 Q100 150 118 136" fill="none"/>
    <path d="M58 142 Q100 178 142 142 Q132 174 100 176 Q68 174 58 142 Z" fill="#3a2314"/>
  </g>
</svg>`,
};

export function createApp() {
  const app = express();

  app.use(express.json({ limit: '5mb' }));

  app.use((req, res, next) => {
    const normalizedPath = req.path.toLowerCase();
    if (
      BLOCKED_EXACT.has(normalizedPath) ||
      BLOCKED_PREFIXES.some((prefix) => normalizedPath.startsWith(prefix)) ||
      normalizedPath.endsWith('.test.js')
    ) {
      return res.status(404).send('Not Found');
    }
    next();
  });

  // Admin-authenticated image upload endpoint for work samples & organization logos
  app.post('/api/admin/upload-image', async (req, res) => {
    const authCheck = await verifyAdminFirebaseToken(req.headers.authorization);
    if (!authCheck.ok) {
      return res.status(401).json({ error: authCheck.error });
    }

    const { mimeType, dataBase64 } = req.body || {};
    const ext = ALLOWED_IMAGE_MIME.get(String(mimeType || '').toLowerCase());
    if (!ext) {
      return res.status(400).json({ error: 'Only PNG, JPG, WebP, or GIF images are allowed.' });
    }
    if (typeof dataBase64 !== 'string' || dataBase64.length < 16) {
      return res.status(400).json({ error: 'Missing image data.' });
    }

    const buffer = Buffer.from(dataBase64, 'base64');
    if (buffer.length === 0 || buffer.length > 3 * 1024 * 1024) {
      return res.status(400).json({ error: 'Uploaded image must be between 1 byte and 3 MB.' });
    }

    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    const filename = `sample_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const dest = path.join(UPLOADS_DIR, filename);
    fs.writeFileSync(dest, buffer);

    return res.status(201).json({ url: `/assets/uploads/${filename}` });
  });

  app.use(express.static(path.join(__dirname, 'public'), { dotfiles: 'ignore' }));
  app.use(express.static(__dirname, { dotfiles: 'ignore' }));

  app.get('/image/:name', (req, res) => {
    const svg = FALLBACK_IMAGES[req.params.name];
    if (!svg) {
      return res.status(404).send('Not Found');
    }
    res.type('image/svg+xml').send(svg);
  });

  app.get(['/admin', '/admin/'], (_req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'index.html'));
  });

  app.get(['/experience/:slug', '/experience/:slug/'], (_req, res) => {
    res.sendFile(path.join(__dirname, 'experience', 'index.html'));
  });

  app.get('/', (_req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
  });

  return app;
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectRun) {
  const app = createApp();
  app.listen(PORT, HOST, () => {
    console.log(`Static portfolio server listening at http://${HOST}:${PORT}`);
  });
}
