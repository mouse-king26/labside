import assert from 'node:assert/strict';
import test from 'node:test';
import { buildApp } from '../src/app.js';
import { hashPassword } from '../src/auth.js';
import { openDb, type Db } from '../src/db.js';

async function setup(): Promise<{ db: Db; app: ReturnType<typeof buildApp> }> {
  const db = openDb(':memory:');
  const app = buildApp({ db });
  await app.ready();
  return { db, app };
}

function addUser(db: Db, username: string, name: string, password: string): Promise<void> {
  return hashPassword(password).then((hash) => {
    db.prepare('INSERT INTO users (username, name, password_hash, role, created_at) VALUES (?, ?, ?, NULL, ?)').run(
      username,
      name,
      hash,
      new Date().toISOString(),
    );
  });
}

function cookieFrom(response: { headers: Record<string, unknown> }): string {
  const raw = response.headers['set-cookie'];
  const value = Array.isArray(raw) ? raw[0] : raw;
  assert.equal(typeof value, 'string');
  return value.split(';')[0]!;
}

test('login, profile update and XP summary', async (t) => {
  const { db, app } = await setup();
  t.after(async () => {
    await app.close();
    db.close();
  });
  await addUser(db, 'alice', '爱丽丝', 'password123');

  const login = await app.inject({ method: 'POST', url: '/api/login', payload: { username: 'ALICE', password: 'password123' } });
  assert.equal(login.statusCode, 200);
  const cookie = cookieFrom(login);

  const me = await app.inject({ method: 'GET', url: '/api/me', headers: { cookie } });
  assert.equal(me.statusCode, 200);
  assert.deepEqual(me.json(), {
    username: 'alice',
    name: '爱丽丝',
    role: null,
    xp: 0,
    level: {
      key: 'idea',
      label: 'Idea 想法',
      threshold: 0,
      description: '找出一个值得解决的问题和目标用户。创业入门分享。',
    },
    nextLevel: { label: '组建团队', threshold: 10 },
    remaining: 10,
    ratio: 0,
  });

  const patch = await app.inject({
    method: 'PATCH',
    url: '/api/me',
    headers: { cookie },
    payload: { name: '小爱', role: 'writer' },
  });
  assert.equal(patch.statusCode, 200);

  const activity = db.prepare('INSERT INTO activities (title, created_at) VALUES (?, ?)').run(
    '路演',
    '2025-05-01T00:00:00.000Z',
  );
  const grant = db.prepare(
    'INSERT INTO grants (activity_id, username, reason, xp, created_at) VALUES (?, ?, ?, ?, ?)',
  );
  grant.run(Number(activity.lastInsertRowid), 'alice', '参与', 5, '2025-05-01T00:00:00.000Z');
  grant.run(Number(activity.lastInsertRowid), 'alice', '参与', 5, '2025-05-01T00:00:00.000Z');
  grant.run(Number(activity.lastInsertRowid), 'alice', '作废的加分', 10, '2025-05-01T00:00:00.000Z');
  db.prepare('UPDATE grants SET revoked_at = ? WHERE reason = ?').run(new Date().toISOString(), '作废的加分');

  const grants = await app.inject({ method: 'GET', url: '/api/me/grants', headers: { cookie } });
  assert.equal(grants.statusCode, 200);
  const body = grants.json();
  assert.equal(body.total, 10);
  assert.equal(body.groups.length, 1);
  assert.equal(body.groups[0].title, '路演');
  assert.deepEqual(body.groups[0].grants, [
    { reason: '参与', xp: 5 },
    { reason: '参与', xp: 5 },
  ]);

  const meAfter = await app.inject({ method: 'GET', url: '/api/me', headers: { cookie } });
  assert.equal(meAfter.json().name, '小爱');
  assert.equal(meAfter.json().role, 'writer');
  assert.equal(meAfter.json().level.label, '组建团队');
});

test('rejects bad passwords and unauthenticated requests', async (t) => {
  const { db, app } = await setup();
  t.after(async () => {
    await app.close();
    db.close();
  });
  await addUser(db, 'bob', '鲍勃', 'password123');

  const wrong = await app.inject({ method: 'POST', url: '/api/login', payload: { username: 'bob', password: 'nope' } });
  assert.equal(wrong.statusCode, 401);

  const unknown = await app.inject({ method: 'POST', url: '/api/login', payload: { username: 'nobody', password: 'nope' } });
  assert.equal(unknown.statusCode, 401);

  const me = await app.inject({ method: 'GET', url: '/api/me' });
  assert.equal(me.statusCode, 401);

  const login = await app.inject({ method: 'POST', url: '/api/login', payload: { username: 'bob', password: 'password123' } });
  const cookie = cookieFrom(login);

  const badRole = await app.inject({ method: 'PATCH', url: '/api/me', headers: { cookie }, payload: { role: 'wizard' } });
  assert.equal(badRole.statusCode, 400);

  const badCurrent = await app.inject({
    method: 'PATCH',
    url: '/api/me',
    headers: { cookie },
    payload: { currentPassword: 'wrong', newPassword: 'newpassword' },
  });
  assert.equal(badCurrent.statusCode, 403);
});

test('changing the password rotates the session', async (t) => {
  const { db, app } = await setup();
  t.after(async () => {
    await app.close();
    db.close();
  });
  await addUser(db, 'carol', '卡罗', 'password123');
  const login = await app.inject({ method: 'POST', url: '/api/login', payload: { username: 'carol', password: 'password123' } });
  const cookie = cookieFrom(login);

  const change = await app.inject({
    method: 'PATCH',
    url: '/api/me',
    headers: { cookie },
    payload: { currentPassword: 'password123', newPassword: 'newpassword456' },
  });
  assert.equal(change.statusCode, 200);
  const rotated = cookieFrom(change);
  assert.notEqual(rotated, cookie);

  assert.equal((await app.inject({ method: 'GET', url: '/api/me', headers: { cookie } })).statusCode, 401);
  assert.equal((await app.inject({ method: 'GET', url: '/api/me', headers: { cookie: rotated } })).statusCode, 200);

  const relogin = await app.inject({ method: 'POST', url: '/api/login', payload: { username: 'carol', password: 'newpassword456' } });
  assert.equal(relogin.statusCode, 200);
});

test('研讨存档按登录会员隔离，重复保存去重，修改保留旧版本', async t => {
  const { db, app } = await setup();
  t.after(async () => { await app.close(); db.close(); });
  async function signIn(username: string) {
    await addUser(db, username, username, 'example123');
    const response = await app.inject({
      method: 'POST', url: '/api/login', payload: { username, password: 'example123' },
    });
    return { cookie: cookieFrom(response) };
  }
  const alice = await signIn('alice');
  const bob = await signIn('bob');
  const url = '/api/me/workshops';
  const snapshot = {
    problemId: 'P1', selectedCards: ['fes'], checkedPrompts: ['hardware'], leaders: { fes: '小组' },
    canvas: { problem: '初稿', user: '', risk: '', evidence: '', solution: '', alternative: '', test: '' },
  };
  const payload = { username: 'alice', topic: '/bci', snapshot };
  const save = () => app.inject({ method: 'POST', headers: alice, url, payload });
  assert.equal((await app.inject({ url })).statusCode, 401);
  assert.equal((await app.inject({ method: 'POST', headers: bob, url, payload })).statusCode, 409);
  const first = (await save()).json().id;
  assert.ok(first);
  assert.equal((await save()).json().id, first);
  snapshot.canvas.problem = '修订稿';
  await save();
  const versions = (await app.inject({ url, headers: alice })).json();
  assert.deepEqual(versions.map((v: { problem: string }) => v.problem), ['修订稿', '初稿']);
  assert.deepEqual((await app.inject({ url, headers: bob })).json(), []);
  const detail = url + '/' + first;
  assert.equal((await app.inject({ url: detail, headers: bob })).statusCode, 404);
  assert.equal((await app.inject({ url: detail, headers: alice })).json().snapshot.canvas.problem, '初稿');
});
