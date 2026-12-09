// FlowTask backend — replaces Firebase (Auth + Firestore) with our own
// Express + MongoDB stack, so task-management is an independent system that
// still integrates with PPG via SSO. Serves the built SPA + a small REST API
// that the client-side firebase shims (services/firebase.ts + Vite aliases for
// firebase/auth & firebase/firestore) talk to.
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { MongoClient } from 'mongodb';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 8090;
const BASE_PATH = process.env.BASE_PATH || '';
const JWT_SECRET = process.env.JWT_SECRET || 'flowtask_dev_secret_change_me';
const TOOLBOX_SSO_SECRET = process.env.TOOLBOX_SSO_SECRET || '';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://mongodb:27017/flowtask';
const MASTER_ADMIN_EMAILS = (process.env.MASTER_ADMIN_EMAILS || 'sserdarb@gmail.com')
  .split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

// Collections the client is allowed to read/write generically (mirror of the
// former Firestore collections). Anything else is rejected.
const ALLOWED_COLLECTIONS = new Set(['tasks', 'users', 'companies', 'inbox_items', 'messages']);

let db;
async function connectDB() {
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db();
  // sparse: migrated/legacy users may have null email; only enforce uniqueness
  // on actual email values (multiple null emails are allowed).
  await db.collection('users').createIndex({ email: 1 }, { unique: true, sparse: true }).catch(() => {});
  console.log('[flowtask] MongoDB connected');
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' }));

// ---- helpers ---------------------------------------------------------------
const newId = () => crypto.randomBytes(12).toString('hex');
const roleFor = (email) => MASTER_ADMIN_EMAILS.includes((email || '').toLowerCase()) ? 'master_admin' : 'owner';

function publicUser(u) {
  if (!u) return null;
  const { password, ...rest } = u;
  return { ...rest, id: u._id, _id: undefined };
}
function signToken(u) {
  return jwt.sign({ uid: u._id, email: u.email, name: u.name, role: u.role }, JWT_SECRET, { expiresIn: '7d' });
}
function authUser(req) {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return null;
  try { return jwt.verify(h.slice(7), JWT_SECRET); } catch { return null; }
}
function requireAuth(req, res, next) {
  const u = authUser(req);
  if (!u) return res.status(401).json({ error: 'unauthorized' });
  req.user = u;
  next();
}

// Verify a PPG-signed HS256 SSO token (same format the issuer mints).
function verifySso(token) {
  if (!TOOLBOX_SSO_SECRET) return null;
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  const [h, b, s] = parts;
  const expected = crypto.createHmac('sha256', TOOLBOX_SSO_SECRET).update(`${h}.${b}`).digest('base64url');
  try { if (!crypto.timingSafeEqual(Buffer.from(s), Buffer.from(expected))) return null; } catch { return null; }
  let payload;
  try { payload = JSON.parse(Buffer.from(b, 'base64url').toString()); } catch { return null; }
  if (!payload.exp || Math.floor(Date.now() / 1000) > payload.exp) return null;
  return payload;
}

async function findOrCreateUser(email, name) {
  email = email.toLowerCase().trim();
  let u = await db.collection('users').findOne({ email });
  if (!u) {
    u = {
      _id: newId(), email, name: name || email.split('@')[0],
      avatarUrl: `https://i.pravatar.cc/150?u=${encodeURIComponent(email)}`,
      mailSettings: [], companyId: 'company-1', role: roleFor(email),
      password: bcrypt.hashSync(crypto.randomBytes(18).toString('hex'), 10),
      createdAt: new Date().toISOString(),
    };
    await db.collection('users').insertOne(u);
  }
  return u;
}

// ---- API router (mounted at /api and BASE_PATH/api) ------------------------
const api = express.Router();

api.post('/auth/register', async (req, res) => {
  try {
    const { email, password, name } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'email and password required' });
    const em = String(email).toLowerCase().trim();
    if (await db.collection('users').findOne({ email: em })) return res.status(409).json({ error: 'email already registered' });
    const u = {
      _id: newId(), email: em, name: name || em.split('@')[0],
      avatarUrl: `https://i.pravatar.cc/150?u=${encodeURIComponent(em)}`,
      mailSettings: [], companyId: 'company-1', role: roleFor(em),
      password: bcrypt.hashSync(String(password), 10), createdAt: new Date().toISOString(),
    };
    await db.collection('users').insertOne(u);
    res.json({ token: signToken(u), user: publicUser(u) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

api.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const u = await db.collection('users').findOne({ email: String(email || '').toLowerCase().trim() });
    if (!u || !bcrypt.compareSync(String(password || ''), u.password || '')) {
      return res.status(401).json({ error: 'invalid email or password' });
    }
    res.json({ token: signToken(u), user: publicUser(u) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

api.get('/auth/me', requireAuth, async (req, res) => {
  const u = await db.collection('users').findOne({ _id: req.user.uid });
  if (!u) return res.status(404).json({ error: 'not found' });
  res.json({ user: publicUser(u) });
});

api.post('/auth/logout', (_req, res) => res.json({ ok: true }));

// SSO accept — verify PPG token, find-or-create user, hand the SPA a JWT via a
// localStorage bootstrap page, then redirect into the app.
api.get('/toolbox-sso', async (req, res) => {
  const payload = verifySso(req.query.token);
  if (!payload || !payload.email) return res.status(401).send('Invalid or expired SSO token');
  const u = await findOrCreateUser(payload.email, payload.name);
  // PPG kullanıcıları bu araçta sınırsız yetkili: SSO ile gelen herkes master_admin.
  if (u.role !== 'master_admin') {
    await db.collection('users').updateOne({ _id: u._id }, { $set: { role: 'master_admin' } });
    u.role = 'master_admin';
  }
  const token = signToken(u);
  const redirectTo = (BASE_PATH || '') + '/';
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send('<!doctype html><meta charset="utf-8"><title>Yonlendiriliyor</title>'
    + '<script>try{localStorage.setItem("flowtask_token", ' + JSON.stringify(token) + ');}catch(e){}'
    + 'location.replace(' + JSON.stringify(redirectTo) + ');</script>Yonlendiriliyor...');
});

// Generic collection CRUD (replaces Firestore). All auth-gated.
function guardCol(req, res, next) {
  if (!ALLOWED_COLLECTIONS.has(req.params.col)) return res.status(404).json({ error: 'unknown collection' });
  next();
}
api.get('/col/:col', requireAuth, guardCol, async (req, res) => {
  const docs = await db.collection(req.params.col).find({}).toArray();
  res.json(docs.map(d => ({ id: d._id, ...d, _id: undefined })));
});
api.get('/col/:col/:id', requireAuth, guardCol, async (req, res) => {
  const d = await db.collection(req.params.col).findOne({ _id: req.params.id });
  if (!d) return res.status(404).json({ error: 'not found', exists: false });
  res.json({ id: d._id, ...d, _id: undefined });
});
api.post('/col/:col', requireAuth, guardCol, async (req, res) => {
  const id = (req.body && req.body.id) ? String(req.body.id) : newId();
  const data = { ...(req.body || {}) }; delete data.id;
  await db.collection(req.params.col).insertOne({ _id: id, ...data });
  res.json({ id });
});
// set (merge:true → partial upsert; else full replace but keep _id)
api.put('/col/:col/:id', requireAuth, guardCol, async (req, res) => {
  const merge = req.query.merge === 'true' || (req.body && req.body.__merge);
  const data = { ...(req.body || {}) }; delete data.id; delete data.__merge;
  if (merge) {
    await db.collection(req.params.col).updateOne({ _id: req.params.id }, { $set: data }, { upsert: true });
  } else {
    await db.collection(req.params.col).replaceOne({ _id: req.params.id }, { _id: req.params.id, ...data }, { upsert: true });
  }
  res.json({ id: req.params.id });
});
api.patch('/col/:col/:id', requireAuth, guardCol, async (req, res) => {
  const data = { ...(req.body || {}) }; delete data.id;
  await db.collection(req.params.col).updateOne({ _id: req.params.id }, { $set: data }, { upsert: true });
  res.json({ id: req.params.id });
});
api.delete('/col/:col/:id', requireAuth, guardCol, async (req, res) => {
  await db.collection(req.params.col).deleteOne({ _id: req.params.id });
  res.json({ ok: true });
});

api.get('/health', (_req, res) => res.json({ ok: true, db: !!db }));

// Mount API at both the bare path (legacy/dev) and the subpath.
// ---- Gemini vekili --------------------------------------------------------
// Anahtar yalnız sunucuda; istemci oturum jetonuyla buraya gelir.
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_YOL = /^\/v1beta\/models\/([A-Za-z0-9.\-]+):(generateContent|streamGenerateContent)$/;
async function geminiVekili(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  if (!GEMINI_API_KEY) return res.status(503).json({ error: 'gemini_not_configured' });
  const m = GEMINI_YOL.exec(req.path);
  if (!m) return res.status(404).json({ error: 'not_found' });
  const sse = req.query.alt === 'sse' ? '?alt=sse' : '';
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m[1]}:${m[2]}${sse}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY },
      body: JSON.stringify(req.body ?? {}),
      signal: AbortSignal.timeout(120000),
    });
    res.status(r.status);
    res.setHeader('content-type', r.headers.get('content-type') || 'application/json');
    res.send(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    console.error('[flowtask] gemini proxy failed', e && e.name);
    res.status(502).json({ error: 'gemini_unreachable' });
  }
}
app.use('/gemini', requireAuth, geminiVekili);
if (BASE_PATH) app.use(`${BASE_PATH}/gemini`, requireAuth, geminiVekili);

app.use('/api', api);
if (BASE_PATH) app.use(`${BASE_PATH}/api`, api);

// ---- static SPA ------------------------------------------------------------
const dist = path.join(__dirname, '..', 'dist');
app.use(express.static(dist));
if (BASE_PATH) app.use(BASE_PATH, express.static(dist));
// SPA fallback (client-side routing) — serve index.html for non-API GETs.
app.get(/.*/, (req, res, next) => {
  if (req.path.includes('/api/')) return next();
  res.sendFile(path.join(dist, 'index.html'));
});

connectDB().then(() => {
  app.listen(PORT, '0.0.0.0', () => console.log(`[flowtask] listening on ${PORT}, basePath="${BASE_PATH}"`));
}).catch(err => { console.error('[flowtask] DB connect failed', err); process.exit(1); });
