// WP5 — Security & role-based access (Seah Xin Yi, branch wp5-security).
// Plain Node test suite using fetch against BASE_URL (default http://localhost:4000).
// Writes evidence/wp5-security/auth-tests.txt and evidence/wp5-security/role-matrix.md.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE_URL = (process.env.BASE_URL || 'http://localhost:4000').replace(/\/$/, '');
const EVIDENCE_DIR = path.resolve(__dirname, '../../evidence/wp5-security');

const TEACHER_CREDS = {
  username: process.env.TEACHER_USERNAME || 'cikgu.siti',
  password: process.env.TEACHER_PASSWORD || 'Teach@123',
};
const PARENT_CREDS = {
  username: process.env.PARENT_USERNAME || 'ibu.aisyah',
  password: process.env.PARENT_PASSWORD || 'Parent@123',
};
const ADMIN_CREDS = {
  username: process.env.ADMIN_USERNAME || 'admin',
  password: process.env.ADMIN_PASSWORD || 'Admin@123',
};

const lines = [];
let passed = 0;
let failed = 0;

function record(ok, name, detail = '') {
  const status = ok ? 'PASS' : 'FAIL';
  if (ok) passed++;
  else failed++;
  const line = `${status} — ${name}${detail ? ` (${detail})` : ''}`;
  lines.push(line);
  console.log(line);
}

async function req(urlPath, { method = 'GET', token, body, rawBody } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined || rawBody !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(`${BASE_URL}${urlPath}`, {
    method,
    headers,
    body: rawBody !== undefined ? rawBody : body !== undefined ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  return { status: res.status, json };
}

function hasErrorShape(json) {
  return Boolean(
    json &&
      typeof json === 'object' &&
      json.error &&
      typeof json.error.code === 'string' &&
      typeof json.error.message === 'string'
  );
}

async function main() {
  lines.push(`WP5 API Security Test Suite — ${new Date().toISOString()}`);
  lines.push(`BASE_URL: ${BASE_URL}`);
  lines.push('');

  // 1. Health check
  const health = await req('/api/health');
  record(health.status === 200, 'GET /api/health -> 200', `got ${health.status}`);

  // 2. Public children list (find Aisyah & another child like Danish)
  const childrenRes = await req('/api/auth/children');
  const children = childrenRes.json?.children || [];
  const aisyah =
    children.find((c) => /aisyah/i.test(c.displayName)) || children[0];
  const otherChild =
    children.find((c) => /danish/i.test(c.displayName)) ||
    children.find((c) => aisyah && c.id !== aisyah.id);

  record(
    childrenRes.status === 200 && Boolean(aisyah),
    'GET /api/auth/children returns seeded children',
    `got ${childrenRes.status}, count=${children.length}`
  );

  // 3. Adult logins & auth error shapes
  const teacherLogin = await req('/api/auth/login', { method: 'POST', body: TEACHER_CREDS });
  record(
    teacherLogin.status === 200 && Boolean(teacherLogin.json?.token),
    'Teacher password login -> 200 + token',
    `got ${teacherLogin.status}`
  );
  const teacherToken = teacherLogin.json?.token;

  const parentLogin = await req('/api/auth/login', { method: 'POST', body: PARENT_CREDS });
  record(
    parentLogin.status === 200 && Boolean(parentLogin.json?.token),
    'Parent password login -> 200 + token',
    `got ${parentLogin.status}`
  );
  const parentToken = parentLogin.json?.token;

  const adminLogin = await req('/api/auth/login', { method: 'POST', body: ADMIN_CREDS });
  record(
    adminLogin.status === 200 && Boolean(adminLogin.json?.token),
    'Admin password login -> 200 + token',
    `got ${adminLogin.status}`
  );
  const adminToken = adminLogin.json?.token;

  const badPass = await req('/api/auth/login', {
    method: 'POST',
    body: { username: PARENT_CREDS.username, password: 'wrong-password' },
  });
  record(
    badPass.status === 401 && badPass.json?.error?.code === 'INVALID_CREDENTIALS' && hasErrorShape(badPass.json),
    'Wrong password -> 401 INVALID_CREDENTIALS',
    `got ${badPass.status} ${badPass.json?.error?.code}`
  );

  const missingField = await req('/api/auth/login', {
    method: 'POST',
    body: { username: PARENT_CREDS.username },
  });
  record(
    missingField.status === 400 && missingField.json?.error?.code === 'VALIDATION_ERROR' && hasErrorShape(missingField.json),
    'Missing field -> 400 VALIDATION_ERROR',
    `got ${missingField.status} ${missingField.json?.error?.code}`
  );

  const malformed = await req('/api/auth/login', {
    method: 'POST',
    rawBody: '{bad json',
  });
  record(
    malformed.status === 400 && malformed.json?.error?.code === 'BAD_REQUEST' && hasErrorShape(malformed.json),
    'Malformed JSON -> 400 BAD_REQUEST with {error:{code,message}}',
    `got ${malformed.status} ${malformed.json?.error?.code}`
  );

  // 4. Child login (picture PIN)
  const wrongPin = await req('/api/auth/child-login', {
    method: 'POST',
    body: { childId: aisyah?.id ?? 1, pin: '9-9-9' },
  });
  record(
    wrongPin.status === 401 && wrongPin.json?.error?.code === 'INVALID_PIN',
    'Child wrong PIN -> 401 INVALID_PIN',
    `got ${wrongPin.status} ${wrongPin.json?.error?.code}`
  );

  const childLogin = await req('/api/auth/child-login', {
    method: 'POST',
    body: { childId: aisyah?.id ?? 1, pin: '0-2-3' },
  });
  record(
    childLogin.status === 200 &&
      Boolean(childLogin.json?.token) &&
      childLogin.json?.user?.role === 'child' &&
      childLogin.json?.user?.childId === aisyah?.id,
    'Child right PIN (0-2-3 for Aisyah) -> 200 + role child + childId',
    `got ${childLogin.status}`
  );
  const childToken = childLogin.json?.token;

  // 5. Missing & garbage tokens
  const noTok = await req('/api/teacher/overview');
  record(noTok.status === 401, 'No token -> 401', `got ${noTok.status}`);

  const badTok = await req('/api/teacher/overview', { token: 'not-a-real-jwt' });
  record(badTok.status === 401, 'Garbage token -> 401', `got ${badTok.status}`);

  const skeletonTok = await req('/api/teacher/overview', { token: 'skeleton-1' });
  record(skeletonTok.status === 401, 'Old skeleton-1 token rejected -> 401', `got ${skeletonTok.status}`);

  // Fetch a valid packId & cardId for matrix tests
  const packsRes = await req('/api/packs', { token: childToken });
  const packId = packsRes.json?.packs?.[0]?.id ?? 1;
  const cardsRes = await req(`/api/packs/${packId}/cards`, { token: childToken });
  const cardId = cardsRes.json?.cards?.[0]?.id ?? 1;

  // 6. Role Matrix (9 rows × 4 roles)
  const roles = [
    { name: 'Child', token: childToken },
    { name: 'Teacher', token: teacherToken },
    { name: 'Parent', token: parentToken },
    { name: 'Admin', token: adminToken },
  ];

  const matrix = [
    { label: 'GET /api/packs', path: '/api/packs', method: 'GET', expect: [200, 200, 200, 200] },
    { label: `GET /api/packs/:id/cards`, path: `/api/packs/${packId}/cards`, method: 'GET', expect: [200, 200, 200, 200] },
    {
      label: 'POST /api/attempts',
      path: '/api/attempts',
      method: 'POST',
      body: { clientAttemptId: `matrix-${Date.now()}`, cardId, correct: true, latencyMs: 1200 },
      expect: [201, 403, 403, 403],
    },
    { label: 'GET /api/attempts/mine', path: '/api/attempts/mine', method: 'GET', expect: [200, 403, 403, 403] },
    { label: 'GET /api/teacher/overview', path: '/api/teacher/overview', method: 'GET', expect: [403, 200, 403, 200] },
    {
      label: 'GET /api/teacher/children/:id/report',
      path: `/api/teacher/children/${aisyah?.id ?? 1}/report`,
      method: 'GET',
      expect: [403, 200, 403, 200],
    },
    { label: 'GET /api/parent/summary', path: '/api/parent/summary', method: 'GET', expect: [403, 403, 200, 403] },
    {
      label: 'GET /api/parent/children/:id/summary (own child)',
      path: `/api/parent/children/${aisyah?.id ?? 1}/summary`,
      method: 'GET',
      expect: [403, 403, 200, 403],
    },
    { label: 'GET /api/admin/overview', path: '/api/admin/overview', method: 'GET', expect: [403, 403, 403, 200] },
  ];

  const mdRows = [
    '# WP5 Role × Endpoint Matrix',
    '',
    `Generated from \`npm test\` against \`${BASE_URL}\` on ${new Date().toISOString()}.`,
    '',
    '| Endpoint | Child | Teacher | Parent | Admin |',
    '| --- | --- | --- | --- | --- |',
  ];

  for (const row of matrix) {
    const actuals = [];
    for (let i = 0; i < roles.length; i++) {
      const r = await req(row.path, { method: row.method, token: roles[i].token, body: row.body });
      actuals.push(r.status);
      record(
        r.status === row.expect[i],
        `Matrix: ${row.label} as ${roles[i].name} -> ${row.expect[i]}`,
        `got ${r.status}`
      );
    }
    mdRows.push(`| \`${row.label}\` | ${actuals.join(' | ')} |`);
  }

  // 7. Parent scoping checks
  const parentSummary = await req('/api/parent/summary', { token: parentToken });
  const parentChildIds = (parentSummary.json?.children || []).map((c) => c.id);
  record(
    parentSummary.status === 200 &&
      parentChildIds.length === 1 &&
      parentChildIds[0] === aisyah?.id,
    'Parent summary lists only Aisyah',
    `childIds=${JSON.stringify(parentChildIds)}`
  );

  if (otherChild) {
    const forbiddenChild = await req(`/api/parent/children/${otherChild.id}/summary`, { token: parentToken });
    record(
      forbiddenChild.status === 403 && forbiddenChild.json?.error?.code === 'FORBIDDEN',
      `Parent on other child (${otherChild.displayName}) -> 403 FORBIDDEN`,
      `got ${forbiddenChild.status} ${forbiddenChild.json?.error?.code}`
    );
  }

  const unknownChild = await req('/api/parent/children/999999/summary', { token: parentToken });
  record(
    unknownChild.status === 404,
    'Parent on unknown child -> 404',
    `got ${unknownChild.status}`
  );

  const parentOnTeacher = await req('/api/teacher/overview', { token: parentToken });
  record(
    parentOnTeacher.status === 403 && parentOnTeacher.json?.error?.code === 'FORBIDDEN',
    'Parent on /api/teacher/overview -> 403 FORBIDDEN',
    `got ${parentOnTeacher.status} ${parentOnTeacher.json?.error?.code}`
  );

  // 8. Child cannot spoof another childId in POST /api/attempts
  if (otherChild) {
    const spoofAttempt = await req('/api/attempts', {
      method: 'POST',
      token: childToken,
      body: { clientAttemptId: `spoof-${Date.now()}`, childId: otherChild.id, cardId, correct: true, latencyMs: 900 },
    });
    const returnedChildId = spoofAttempt.json?.attempt?.childId ?? spoofAttempt.json?.attempt?.child_id;
    record(
      spoofAttempt.status === 201 && (returnedChildId === undefined || returnedChildId === aisyah?.id),
      'POST /api/attempts ignores spoofed childId in body',
      `status=${spoofAttempt.status}, returnedChildId=${returnedChildId}`
    );
  }

  lines.push('');
  lines.push(`Summary: ${passed} passed, ${failed} failed.`);

  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
  fs.writeFileSync(path.join(EVIDENCE_DIR, 'auth-tests.txt'), lines.join('\n') + '\n', 'utf8');
  fs.writeFileSync(path.join(EVIDENCE_DIR, 'role-matrix.md'), mdRows.join('\n') + '\n', 'utf8');

  console.log(`\nWrote evidence to ${EVIDENCE_DIR}`);
  console.log(`Summary: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});