import crypto from 'node:crypto';
import express from 'express';
import helmet from 'helmet';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { pipeline } from 'node:stream/promises';
import { DatabaseSync } from 'node:sqlite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const uploadsDir = path.join(dataDir, 'uploads');
const resourceUploadsDir = path.join(uploadsDir, 'resources');
fs.mkdirSync(resourceUploadsDir, { recursive: true });
const dbPath = path.join(dataDir, 'nexu.db');
const db = new DatabaseSync(dbPath);

const nowIso = () => new Date().toISOString();
const newId = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14;
const MAX_AUTH_ATTEMPTS = 25;
const AUTH_WINDOW_MS = 1000 * 60 * 15;
const MAX_FILE_DATA_URL_LEN = 12 * 1024 * 1024;
const VALID_BRANCHES = new Set(['AIML', 'IIOT', 'CSE']);
const VALID_SUBJECTS = new Set(['Physics', 'Chemistry', 'Maths']);
const ALLOWED_EMAIL_DOMAIN = 'example.com';

const authAttempts = new Map();

const cleanupRateLimits = () => {
  const cutoff = Date.now() - AUTH_WINDOW_MS;
  for (const [key, value] of authAttempts.entries()) {
    if (value.firstTs < cutoff) authAttempts.delete(key);
  }
};

const getClientIp = (req) => {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return forwarded || req.socket?.remoteAddress || req.ip || 'unknown';
};

const authRateLimit = (req, res, next) => {
  cleanupRateLimits();
  const key = `${req.path}:${getClientIp(req)}`;
  const now = Date.now();
  const current = authAttempts.get(key);

  if (!current || now - current.firstTs > AUTH_WINDOW_MS) {
    authAttempts.set(key, { count: 1, firstTs: now });
    return next();
  }

  if (current.count >= MAX_AUTH_ATTEMPTS) {
    return res.status(429).json({ error: 'Too many auth attempts. Try again in a few minutes.' });
  }

  current.count += 1;
  authAttempts.set(key, current);
  return next();
};

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const isAllowedEmailDomain = (email) => {
  const domain = String(email || '').trim().toLowerCase().split('@')[1] || '';
  return domain === ALLOWED_EMAIL_DOMAIN;
};
const isValidUsername = (username) => /^[A-Za-z0-9_]{3,30}$/.test(username);
const sanitizeUsername = (value) =>
  String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
const normalizeGeneratedUsername = (value) => {
  let username = sanitizeUsername(value);
  if (username.length > 30) username = username.slice(0, 30);
  if (username.length < 3) {
    const suffix = crypto.randomBytes(2).toString('hex');
    username = `${username || 'user'}_${suffix}`;
    if (username.length > 30) username = username.slice(0, 30);
  }
  if (username.length < 3) username = 'user';
  return username;
};
const isValidPassword = (password) => {
  if (typeof password !== 'string') return false;
  if (password.length < 8 || password.length > 72) return false;
  return /[A-Za-z]/.test(password) && /\d/.test(password);
};
const isIsoDateOnly = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value);
const isPdfDataUrl = (value) => typeof value === 'string' && value.startsWith('data:application/pdf;base64,');
const cleanText = (value, maxLen = 150) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, maxLen);

const hashPassword = (plainTextPassword) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(plainTextPassword, salt, 64).toString('hex');
  return `${salt}$${hash}`;
};

const verifyPassword = (plainTextPassword, storedPassword) => {
  if (!storedPassword || typeof storedPassword !== 'string' || !storedPassword.includes('$')) {
    return plainTextPassword === storedPassword;
  }

  const [salt, storedHash] = storedPassword.split('$');
  if (!salt || !storedHash) return false;

  const candidateHash = crypto.scryptSync(plainTextPassword, salt, 64).toString('hex');
  const storedBuffer = Buffer.from(storedHash, 'hex');
  const candidateBuffer = Buffer.from(candidateHash, 'hex');
  if (storedBuffer.length !== candidateBuffer.length) return false;

  return crypto.timingSafeEqual(storedBuffer, candidateBuffer);
};

const tokenHash = (token) => crypto.createHash('sha256').update(token).digest('hex');

const createSession = (userId, req) => {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenDigest = tokenHash(token);
  const createdAt = nowIso();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  const userAgent = String(req.headers['user-agent'] || '').slice(0, 300);
  const ip = getClientIp(req).slice(0, 120);

  db.prepare(`
    INSERT INTO sessions (id, user_id, token_hash, created_at, expires_at, last_seen_at, user_agent, ip)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(newId(), userId, tokenDigest, createdAt, expiresAt, createdAt, userAgent, ip);

  return { token, expires_at: expiresAt };
};

const clearExpiredSessions = () => {
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(nowIso());
};

const findUserByToken = (token) => {
  if (!token || typeof token !== 'string') return null;
  clearExpiredSessions();

  const row = db.prepare(`
    SELECT u.*
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ?
      AND s.expires_at > ?
    LIMIT 1
  `).get(tokenHash(token), nowIso());

  return row ?? null;
};

const getSessionToken = (req) => String(req.header('x-session-token') || '').trim();

const getRequesterProfile = (req) => {
  if (!req.authUser?.id) return null;
  return db.prepare('SELECT * FROM profiles WHERE id = ?').get(req.authUser.id) ?? null;
};

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    username TEXT NOT NULL,
    password TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS profiles (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    username TEXT,
    role TEXT NOT NULL CHECK (role IN ('student', 'teacher')),
    field_of_study TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS attendance (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL,
    date TEXT NOT NULL,
    subject TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('present', 'absent')),
    marked_by TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE (student_id, date, subject)
  );

  CREATE TABLE IF NOT EXISTS resources (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    file_url TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('note', 'assignment')),
    teacher_id TEXT NOT NULL,
    field_of_study TEXT NOT NULL,
    deadline TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS submissions (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL,
    resource_id TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_data_url TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS assignments (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    due_date TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'done')),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS schedules (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    day TEXT NOT NULL,
    slot TEXT NOT NULL,
    location TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS channels (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS channel_messages (
    id TEXT PRIMARY KEY,
    channel_id TEXT NOT NULL,
    sender_id TEXT NOT NULL,
    sender_email TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    last_seen_at TEXT NOT NULL,
    user_agent TEXT,
    ip TEXT
  );
`);

const userColumns = db.prepare('PRAGMA table_info(users)').all();
if (!userColumns.some((column) => column.name === 'username')) {
  db.exec('ALTER TABLE users ADD COLUMN username TEXT');
}

const profileColumns = db.prepare('PRAGMA table_info(profiles)').all();
if (!profileColumns.some((column) => column.name === 'username')) {
  db.exec('ALTER TABLE profiles ADD COLUMN username TEXT');
}

const usernameExistsStmt = db.prepare('SELECT 1 FROM users WHERE lower(username) = lower(?) LIMIT 1');
const updateUserUsernameStmt = db.prepare('UPDATE users SET username = ? WHERE id = ?');
const updateProfileUsernameStmt = db.prepare('UPDATE profiles SET username = ? WHERE id = ?');

const makeUniqueUsername = (baseUsername) => {
  const normalizedBase = normalizeGeneratedUsername(baseUsername);
  let candidate = normalizedBase;
  let suffix = 1;
  while (usernameExistsStmt.get(candidate)) {
    const suffixText = `_${suffix}`;
    const trimmedBase = (normalizedBase.slice(0, Math.max(1, 30 - suffixText.length)) || 'user').replace(/_+$/g, '');
    candidate = `${trimmedBase}${suffixText}`.slice(0, 30);
    suffix += 1;
  }
  return candidate;
};

const missingUsernameUsers = db.prepare("SELECT id, email FROM users WHERE username IS NULL OR trim(username) = ''").all();
missingUsernameUsers.forEach((row) => {
  const emailPrefix = String(row.email || 'user').split('@')[0];
  const candidate = makeUniqueUsername(emailPrefix);
  updateUserUsernameStmt.run(candidate, row.id);
  updateProfileUsernameStmt.run(candidate, row.id);
});

const refreshedUserColumns = db.prepare('PRAGMA table_info(users)').all();
const usernameColumn = refreshedUserColumns.find((column) => column.name === 'username');
if (usernameColumn && usernameColumn.notnull === 0) {
  try {
    db.exec('BEGIN');
    db.exec(`
      CREATE TABLE users_new (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        username TEXT NOT NULL,
        password TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
    db.exec(`
      INSERT INTO users_new (id, email, username, password, created_at)
      SELECT id, email, username, password, created_at
      FROM users;
    `);
    db.exec('DROP TABLE users');
    db.exec('ALTER TABLE users_new RENAME TO users');
    db.exec('COMMIT');
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // Ignore rollback failures if no transaction is active.
    }
    throw err;
  }
}

const resourceColumns = db.prepare('PRAGMA table_info(resources)').all();
if (!resourceColumns.some((column) => column.name === 'deadline')) {
  db.exec('ALTER TABLE resources ADD COLUMN deadline TEXT');
}

db.exec('CREATE UNIQUE INDEX IF NOT EXISTS users_username_unique ON users(username)');
db.exec('CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id)');
db.exec('CREATE INDEX IF NOT EXISTS sessions_expires_idx ON sessions(expires_at)');

const plainPasswordRows = db.prepare("SELECT id, password FROM users WHERE instr(password, '$') = 0").all();
plainPasswordRows.forEach((row) => {
  const upgraded = hashPassword(String(row.password || ''));
  db.prepare('UPDATE users SET password = ? WHERE id = ?').run(upgraded, row.id);
});

[
  { id: 'announcements', name: 'Announcements' },
  { id: 'faculty-desk', name: 'Faculty Desk' },
  { id: 'project-groups', name: 'Project Groups' },
].forEach((ch) => {
  db.prepare('INSERT OR IGNORE INTO channels (id, name) VALUES (?, ?)').run(ch.id, ch.name);
});

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc:
          process.env.NODE_ENV === 'production'
            ? ["'self'"]
            : ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://images.unsplash.com', 'https://upload.wikimedia.org'],
        connectSrc: ["'self'"],
        fontSrc: ["'self'", 'data:'],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'self'"],
        formAction: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
    referrerPolicy: { policy: 'no-referrer' },
    hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
  })
);

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

app.use(express.json({ limit: '15mb' }));
app.use('/uploads', express.static(uploadsDir));

app.use('/api', (req, _res, next) => {
  const publicAuthPaths = new Set(['/auth/signup', '/auth/signin']);
  if (publicAuthPaths.has(req.path)) return next();

  const token = getSessionToken(req);
  const user = findUserByToken(token);
  req.authUser = user;

  if (req.path.startsWith('/auth/session') || req.path.startsWith('/auth/signout')) {
    return next();
  }

  if (!user) {
    return _res.status(401).json({ error: 'Unauthorized' });
  }

  return next();
});

const toPublicUser = (user) => ({
  id: user.id,
  email: user.email,
  username: user.username ?? null,
  created_at: user.created_at,
});

const normalizedRole = (role) => (role === 'teacher' ? 'teacher' : 'student');

app.post('/api/auth/signup', authRateLimit, (req, res) => {
  const { email, username, password, role, fieldOfStudy } = req.body || {};
  const normalizedEmail = String(email || '').trim().toLowerCase();
  let normalizedUsername = String(username || '').trim();

  if (!normalizedUsername && normalizedEmail) {
    normalizedUsername = normalizeGeneratedUsername(normalizedEmail.split('@')[0]);
  }

  if (!normalizedEmail || !normalizedUsername || !password) {
    return res.status(400).json({ error: 'Username, email and password are required.' });
  }

  if (!isValidEmail(normalizedEmail)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  if (!isAllowedEmailDomain(normalizedEmail)) {
    return res.status(400).json({ error: `Only @${ALLOWED_EMAIL_DOMAIN} email addresses are allowed` });
  }

  if (!isValidUsername(normalizedUsername)) {
    return res.status(400).json({ error: 'Username must be 3-30 chars using letters, numbers, underscore only' });
  }

  if (!isValidPassword(password)) {
    return res.status(400).json({ error: 'Password must be 8-72 chars and include letters and numbers' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'User already registered' });
  }

  const existingUsername = db.prepare('SELECT id FROM users WHERE lower(username) = lower(?)').get(normalizedUsername);
  if (existingUsername) {
    return res.status(409).json({ error: 'Username already taken' });
  }

  const userId = newId();
  const createdAt = nowIso();
  const roleValue = normalizedRole(role);
  const branch = roleValue === 'student' ? String(fieldOfStudy || 'AIML') : null;

  if (roleValue === 'student' && !VALID_BRANCHES.has(branch)) {
    return res.status(400).json({ error: 'Invalid field of study' });
  }

  try {
    db.exec('BEGIN');
    db.prepare('INSERT INTO users (id, email, username, password, created_at) VALUES (?, ?, ?, ?, ?)').run(
      userId,
      normalizedEmail,
      normalizedUsername,
      hashPassword(password),
      createdAt
    );

    db.prepare(`
      INSERT INTO profiles (id, email, username, role, field_of_study, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(userId, normalizedEmail, normalizedUsername, roleValue, branch, createdAt, createdAt);
    db.exec('COMMIT');
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // Ignore rollback failures if no transaction is active.
    }
    console.error('Signup transaction failed:', err);
    return res.status(500).json({ error: 'Could not create account' });
  }

  const sessionMeta = createSession(userId, req);
  const user = { id: userId, email: normalizedEmail, username: normalizedUsername, created_at: createdAt };

  return res.json({
    user: toPublicUser(user),
    session: {
      user: toPublicUser(user),
      token: sessionMeta.token,
      expires_at: sessionMeta.expires_at,
    },
  });
});

app.post('/api/auth/signin', authRateLimit, (req, res) => {
  const { identifier, password } = req.body || {};
  const normalizedIdentifier = String(identifier || '').trim().toLowerCase();
  const rawPassword = String(password || '');

  if (!normalizedIdentifier || !rawPassword) {
    return res.status(400).json({ error: 'Identifier and password are required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE lower(email) = ? OR lower(username) = ?').get(normalizedIdentifier, normalizedIdentifier);
  if (!user || !verifyPassword(rawPassword, user.password)) {
    return res.status(401).json({ error: 'Invalid login credentials' });
  }

  // Upgrade legacy plaintext password transparently on login.
  if (!String(user.password || '').includes('$')) {
    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(hashPassword(rawPassword), user.id);
  }

  const sessionMeta = createSession(user.id, req);
  return res.json({
    user: toPublicUser(user),
    session: {
      user: toPublicUser(user),
      token: sessionMeta.token,
      expires_at: sessionMeta.expires_at,
    },
  });
});

app.get('/api/auth/session', (req, res) => {
  const user = req.authUser;
  if (!user) return res.json({ session: null });
  return res.json({ session: { user: toPublicUser(user) } });
});

app.post('/api/auth/signout', (req, res) => {
  const token = getSessionToken(req);
  if (token) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash(token));
  }
  return res.json({ ok: true });
});

app.get('/api/profiles/students', (req, res) => {
  const requester = getRequesterProfile(req);
  if (!requester || requester.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers can view all students' });
  }

  const field = req.query.field;
  if (field && field !== 'ALL') {
    const requestedField = String(field);
    if (!VALID_BRANCHES.has(requestedField)) {
      return res.status(400).json({ error: 'Invalid branch filter' });
    }

    const rows = db
      .prepare('SELECT * FROM profiles WHERE role = ? AND field_of_study = ? ORDER BY email ASC')
      .all('student', requestedField);
    return res.json({ data: rows });
  }

  const rows = db.prepare('SELECT * FROM profiles WHERE role = ? ORDER BY email ASC').all('student');
  return res.json({ data: rows });
});

app.get('/api/profiles/:id', (req, res) => {
  const requester = getRequesterProfile(req);
  if (!requester) return res.status(401).json({ error: 'Unauthorized' });

  if (requester.role !== 'teacher' && requester.id !== req.params.id) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const row = db.prepare('SELECT * FROM profiles WHERE id = ?').get(req.params.id);
  return res.json({ data: row ?? null });
});

app.get('/api/attendance/student/:studentId', (req, res) => {
  const requester = getRequesterProfile(req);
  if (!requester) return res.status(401).json({ error: 'Unauthorized' });

  const { studentId } = req.params;
  if (requester.role === 'student' && requester.id !== studentId) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const subject = String(req.query.subject || 'ALL');
  if (subject !== 'ALL' && !VALID_SUBJECTS.has(subject)) {
    return res.status(400).json({ error: 'Invalid subject filter' });
  }

  let rows;
  if (subject !== 'ALL') {
    rows = db
      .prepare('SELECT * FROM attendance WHERE student_id = ? AND subject = ? ORDER BY date DESC')
      .all(studentId, subject);
  } else {
    rows = db.prepare('SELECT * FROM attendance WHERE student_id = ? ORDER BY date DESC').all(studentId);
  }

  return res.json({ data: rows });
});

app.post('/api/attendance/upsert', (req, res) => {
  const requester = getRequesterProfile(req);
  if (!requester || requester.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers can save attendance' });
  }

  const { records } = req.body || {};
  if (!Array.isArray(records) || records.length === 0) {
    return res.status(400).json({ error: 'records must be a non-empty array' });
  }

  if (records.length > 500) {
    return res.status(400).json({ error: 'Too many attendance records in one request' });
  }

  const insertOrUpdate = db.prepare(`
    INSERT INTO attendance (id, student_id, date, subject, status, marked_by, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(student_id, date, subject)
    DO UPDATE SET
      status = excluded.status,
      marked_by = excluded.marked_by,
      updated_at = excluded.updated_at
  `);

  const findExisting = db.prepare(`
    SELECT id, created_at FROM attendance
    WHERE student_id = ? AND date = ? AND subject = ?
    LIMIT 1
  `);

  try {
    db.exec('BEGIN');
    records.forEach((record) => {
      const studentId = String(record.student_id || '').trim();
      const date = String(record.date || '').trim();
      const subject = String(record.subject || '').trim();
      const normalizedStatus = String(record.status || '').trim().toLowerCase() === 'present' ? 'present' : 'absent';

      if (!studentId || !isIsoDateOnly(date) || !VALID_SUBJECTS.has(subject)) {
        throw new Error('Invalid attendance record payload');
      }

      const existing = findExisting.get(studentId, date, subject);
      const id = existing?.id || newId();
      const createdAt = existing?.created_at || nowIso();

      insertOrUpdate.run(id, studentId, date, subject, normalizedStatus, requester.id, createdAt, nowIso());
    });
    db.exec('COMMIT');
    return res.json({ ok: true });
  } catch (err) {
    db.exec('ROLLBACK');
    return res.status(500).json({ error: err?.message || 'Failed to save attendance' });
  }
});

app.get('/api/resources', (req, res) => {
  const requester = getRequesterProfile(req);
  if (!requester) return res.status(401).json({ error: 'Unauthorized' });

  const requestedField = String(req.query.field || '').trim();
  const field = requester.role === 'student' ? requester.field_of_study : requestedField;

  if (!field || !VALID_BRANCHES.has(field)) {
    return res.status(400).json({ error: 'Invalid field of study' });
  }

  const rows = db
    .prepare('SELECT * FROM resources WHERE field_of_study = ? ORDER BY created_at DESC')
    .all(field);
  return res.json({ data: rows });
});

app.put('/api/uploads/resources', async (req, res) => {
  const requester = getRequesterProfile(req);
  if (!requester || requester.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers can upload resources' });
  }

  const contentType = String(req.headers['content-type'] || '').toLowerCase();
  if (!contentType.startsWith('application/pdf')) {
    return res.status(400).json({ error: 'Only PDF uploads are allowed' });
  }

  const contentLength = Number(req.headers['content-length'] || 0);
  if (!Number.isFinite(contentLength) || contentLength <= 0 || contentLength > MAX_FILE_DATA_URL_LEN) {
    return res.status(400).json({ error: 'PDF file size must be under 12MB' });
  }

  const originalName = String(req.query.name || 'resource.pdf').trim();
  const baseName = path.basename(originalName).replace(/[^a-z0-9._-]/gi, '_') || 'resource.pdf';
  const finalName = baseName.toLowerCase().endsWith('.pdf') ? baseName : `${baseName}.pdf`;
  const storedName = `${newId()}-${finalName}`;
  const destinationPath = path.join(resourceUploadsDir, storedName);

  try {
    await pipeline(req, fs.createWriteStream(destinationPath, { flags: 'wx' }));
    return res.json({
      file_url: `/uploads/resources/${storedName}`,
    });
  } catch (err) {
    try {
      fs.rmSync(destinationPath, { force: true });
    } catch {
      // best-effort cleanup
    }
    return res.status(500).json({ error: err?.message || 'Failed to upload file' });
  }
});

app.post('/api/resources', (req, res) => {
  const requester = getRequesterProfile(req);
  if (!requester || requester.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers can upload resources' });
  }

  const { title, file_url, type, field_of_study, deadline } = req.body || {};
  const normalizedTitle = cleanText(title, 140);
  const normalizedType = String(type || '').trim();
  const branch = String(field_of_study || '').trim();

  if (!normalizedTitle || !file_url || !normalizedType || !branch) {
    return res.status(400).json({ error: 'Missing required resource fields' });
  }

  if (!['note', 'assignment'].includes(normalizedType)) {
    return res.status(400).json({ error: 'Invalid resource type' });
  }

  if (!VALID_BRANCHES.has(branch)) {
    return res.status(400).json({ error: 'Invalid field of study' });
  }

  const fileUrl = String(file_url || '').trim();
  if (!fileUrl.startsWith('/uploads/resources/')) {
    return res.status(400).json({ error: 'Invalid uploaded file URL' });
  }

  const storedPath = path.join(uploadsDir, fileUrl.replace(/^\/uploads\//, ''));
  if (!storedPath.startsWith(resourceUploadsDir) || !fs.existsSync(storedPath)) {
    return res.status(400).json({ error: 'Uploaded file not found' });
  }

  if (normalizedType === 'assignment' && !isIsoDateOnly(String(deadline || ''))) {
    return res.status(400).json({ error: 'Deadline is required for assignments' });
  }

  db.prepare(`
    INSERT INTO resources (id, title, file_url, type, teacher_id, field_of_study, deadline, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(newId(), normalizedTitle, fileUrl, normalizedType, requester.id, branch, deadline || null, nowIso());

  return res.json({ ok: true });
});

app.post('/api/submissions', (req, res) => {
  const requester = getRequesterProfile(req);
  if (!requester || requester.role !== 'student') {
    return res.status(403).json({ error: 'Only students can submit assignments' });
  }

  const { resource_id, file_name, file_data_url } = req.body || {};
  const resourceId = String(resource_id || '').trim();
  const fileName = cleanText(file_name, 180);

  if (!resourceId || !fileName || !file_data_url) {
    return res.status(400).json({ error: 'Missing required submission fields' });
  }

  if (!isPdfDataUrl(file_data_url) || String(file_data_url).length > MAX_FILE_DATA_URL_LEN) {
    return res.status(400).json({ error: 'Only PDF uploads are allowed, and file size must be under 12MB' });
  }

  db.prepare(`
    INSERT INTO submissions (id, student_id, resource_id, file_name, file_data_url, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(newId(), requester.id, resourceId, fileName, file_data_url, nowIso());

  return res.json({ ok: true });
});

app.get('/api/assignments', (req, res) => {
  const requester = getRequesterProfile(req);
  if (!requester) return res.status(401).json({ error: 'Unauthorized' });

  const userId = String(req.query.userId || '').trim();
  const effectiveUserId = requester.role === 'teacher' ? userId || requester.id : requester.id;
  if (!effectiveUserId) return res.status(400).json({ error: 'userId is required' });

  const rows = db
    .prepare('SELECT * FROM assignments WHERE user_id = ? ORDER BY due_date ASC, created_at DESC')
    .all(effectiveUserId);
  return res.json({ data: rows });
});

app.post('/api/assignments', (req, res) => {
  const requester = getRequesterProfile(req);
  if (!requester || requester.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers can create assignments' });
  }

  const { title, description, due_date } = req.body || {};
  const normalizedTitle = cleanText(title, 120);
  const normalizedDescription = cleanText(description, 1200);
  const dueDate = String(due_date || '').trim();

  if (!normalizedTitle || !isIsoDateOnly(dueDate)) {
    return res.status(400).json({ error: 'Missing required assignment fields' });
  }

  const ts = nowIso();
  db.prepare(`
    INSERT INTO assignments (id, user_id, title, description, due_date, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)
  `).run(newId(), requester.id, normalizedTitle, normalizedDescription || '', dueDate, ts, ts);

  return res.json({ ok: true });
});

app.patch('/api/assignments/:id', (req, res) => {
  const requester = getRequesterProfile(req);
  if (!requester || requester.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers can update assignments' });
  }

  const { id } = req.params;
  const { status } = req.body || {};
  if (!['pending', 'done'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  db.prepare('UPDATE assignments SET status = ?, updated_at = ? WHERE id = ? AND user_id = ?').run(
    status,
    nowIso(),
    id,
    requester.id
  );

  return res.json({ ok: true });
});

app.get('/api/schedule', (req, res) => {
  const requester = getRequesterProfile(req);
  if (!requester) return res.status(401).json({ error: 'Unauthorized' });

  const userId = requester.role === 'teacher' ? String(req.query.userId || requester.id) : requester.id;
  const rows = db.prepare('SELECT * FROM schedules WHERE user_id = ? ORDER BY day ASC, slot ASC').all(userId);
  return res.json({ data: rows });
});

app.post('/api/schedule', (req, res) => {
  const requester = getRequesterProfile(req);
  if (!requester || requester.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers can create schedule entries' });
  }

  const { title, day, slot, location } = req.body || {};
  const normalizedTitle = cleanText(title, 120);
  const normalizedDay = cleanText(day, 32);
  const normalizedSlot = cleanText(slot, 32);
  const normalizedLocation = cleanText(location, 90);

  if (!normalizedTitle || !normalizedDay || !normalizedSlot || !normalizedLocation) {
    return res.status(400).json({ error: 'Missing required schedule fields' });
  }

  db.prepare(`
    INSERT INTO schedules (id, user_id, title, day, slot, location, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(newId(), requester.id, normalizedTitle, normalizedDay, normalizedSlot, normalizedLocation, nowIso());

  return res.json({ ok: true });
});

app.delete('/api/schedule/:id', (req, res) => {
  const requester = getRequesterProfile(req);
  if (!requester || requester.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers can delete schedule entries' });
  }

  db.prepare('DELETE FROM schedules WHERE id = ? AND user_id = ?').run(req.params.id, requester.id);
  return res.json({ ok: true });
});

app.get('/api/channels', (_req, res) => {
  const rows = db.prepare('SELECT * FROM channels ORDER BY name ASC').all();
  return res.json({ data: rows });
});

app.get('/api/channels/:id/messages', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM channel_messages WHERE channel_id = ? ORDER BY created_at ASC')
    .all(req.params.id);
  return res.json({ data: rows });
});

app.post('/api/channels/:id/messages', (req, res) => {
  const requester = getRequesterProfile(req);
  if (!requester) return res.status(401).json({ error: 'Unauthorized' });

  const body = cleanText(req.body?.body, 1000);
  if (!body) {
    return res.status(400).json({ error: 'Message body is required' });
  }

  db.prepare(`
    INSERT INTO channel_messages (id, channel_id, sender_id, sender_email, body, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(newId(), req.params.id, requester.id, requester.email, body, nowIso());

  return res.json({ ok: true });
});

const buildPath = path.join(__dirname, 'dist');
app.use((req, res, next) => {
  if (req.path.endsWith('.html')) {
    res.setHeader('Cache-Control', 'no-store');
  } else if (req.path.endsWith('.js') || req.path.endsWith('.css')) {
    res.setHeader('Cache-Control', 'no-cache');
  }
  next();
});

app.use(express.static(buildPath));

app.use((req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.sendFile(path.join(buildPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Nexu server running on http://localhost:${PORT}`);
  console.log(`SQLite DB: ${dbPath}`);
});
