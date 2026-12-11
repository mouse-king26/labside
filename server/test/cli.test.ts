import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { verifyPassword } from '../src/auth.js';
import { openDb, type Db } from '../src/db.js';
import { registerCommand } from '../src/cli/register.js';
import { grantCommand } from '../src/cli/grant.js';
import { xpFor } from '../src/grants.js';
import { InputError } from '../src/cli/errors.js';

function tmpDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'labside-cli-'));
}

function writeFile(dir: string, name: string, content: string): string {
  const file = path.join(dir, name);
  fs.writeFileSync(file, content, 'utf8');
  return file;
}

function setup(): { db: Db; dir: string } {
  return { db: openDb(':memory:'), dir: tmpDir() };
}

async function registerDemoUsers(db: Db, dir: string): Promise<string[]> {
  await registerCommand(db, writeFile(dir, 'accounts.txt', '张三,zhangsan\n李四,lisi\n王五,wangwu\n'));
  const csv = fs.readdirSync(dir).find((name) => name.startsWith('credentials-'));
  assert.ok(csv, 'register 应生成凭据 CSV');
  const rows = fs.readFileSync(path.join(dir, csv!), 'utf8').trim().split('\n').slice(1);
  return rows.map((row) => row.split(','));
}

test('register：创建账户、生成随机密码并写入 CSV', async (t) => {
  const { db, dir } = setup();
  t.after(() => {
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  const rows = await registerDemoUsers(db, dir);
  assert.equal(rows.length, 3);
  assert.deepEqual(rows.map((row) => [row[0], row[1]]), [
    ['张三', 'zhangsan'],
    ['李四', 'lisi'],
    ['王五', 'wangwu'],
  ]);

  const passwords = rows.map((row) => row[2]);
  assert.equal(new Set(passwords).size, 3, '初始密码应各不相同');
  for (const row of rows) {
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(row[1]) as { name: string; password_hash: string; role: string | null };
    assert.equal(user.name, row[0]);
    assert.equal(user.role, null);
    assert.ok(await verifyPassword(user.password_hash, row[2]), '存储的应为可验证的 argon2 哈希');
  }
});

test('register：用户名已存在时整单拒绝，不写入任何账户', async (t) => {
  const { db, dir } = setup();
  t.after(() => {
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  await registerDemoUsers(db, dir);
  const before = (db.prepare('SELECT COUNT(*) AS n FROM users').get() as { n: number }).n;

  const file = writeFile(dir, 'more.txt', '新人,newcomer\n张三,zhangsan\n');
  await assert.rejects(() => registerCommand(db, file), (error: unknown) => {
    assert.ok(error instanceof InputError);
    assert.match(error.message, /zhangsan/);
    return true;
  });

  const after = (db.prepare('SELECT COUNT(*) AS n FROM users').get() as { n: number }).n;
  assert.equal(after, before, '冲突时不应创建任何账户');
  assert.equal(db.prepare('SELECT * FROM users WHERE username = ?').get('newcomer'), undefined);
});

test('grant：单事务写入活动与发放记录，XP 按记录求和', async (t) => {
  const { db, dir } = setup();
  t.after(() => {
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  await registerDemoUsers(db, dir);

  await grantCommand(
    db,
    writeFile(
      dir,
      'activity.txt',
      '5月路演工作坊\n\n参与 +5\nzhangsan, lisi, wangwu\n\n积极回答问题 +5\nzhangsan\n\n积极回答问题 +5\nzhangsan\n\n团队表现优异 +10\nzhangsan, lisi\n',
    ),
    true,
  );

  assert.equal(xpFor(db, 'zhangsan'), 25);
  assert.equal(xpFor(db, 'lisi'), 15);
  assert.equal(xpFor(db, 'wangwu'), 5);

  const activities = db.prepare('SELECT id, title FROM activities').all() as { id: number; title: string }[];
  assert.equal(activities.length, 1);
  assert.equal(activities[0].title, '5月路演工作坊');

  const grants = db
    .prepare('SELECT username, reason, xp FROM grants WHERE activity_id = ? ORDER BY id')
    .all(activities[0].id) as { username: string; reason: string; xp: number }[];
  assert.equal(grants.length, 7);
  assert.deepEqual(grants[0], { username: 'zhangsan', reason: '参与', xp: 5 });
  assert.deepEqual(grants[3], { username: 'zhangsan', reason: '积极回答问题', xp: 5 });
  assert.deepEqual(grants[4], { username: 'zhangsan', reason: '积极回答问题', xp: 5 });
});

test('grant：名单中的用户名大小写不敏感，按注册时的规范名归属', async (t) => {
  const { db, dir } = setup();
  t.after(() => {
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  await registerDemoUsers(db, dir);

  await grantCommand(db, writeFile(dir, 'a.txt', '测试活动\n\n参与 +5\nZHANGSAN\n'), true);
  assert.equal(xpFor(db, 'zhangsan'), 5);
});

test('grant：任一用户名不存在则整单拒绝，数据库无残留', async (t) => {
  const { db, dir } = setup();
  t.after(() => {
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  await registerDemoUsers(db, dir);

  const file = writeFile(dir, 'bad.txt', '测试活动\n\n参与 +5\nzhangsan, nobody\n\n表现优异 +10\nzhangsan\n');
  await assert.rejects(() => grantCommand(db, file, true), (error: unknown) => {
    assert.ok(error instanceof InputError);
    assert.match(error.message, /nobody/);
    return true;
  });

  assert.equal((db.prepare('SELECT COUNT(*) AS n FROM activities').get() as { n: number }).n, 0);
  assert.equal((db.prepare('SELECT COUNT(*) AS n FROM grants').get() as { n: number }).n, 0);
  assert.equal(xpFor(db, 'zhangsan'), 0);
});

test('grant：非交互终端且未加 --yes 时拒绝执行', async (t) => {
  const { db, dir } = setup();
  t.after(() => {
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  await registerDemoUsers(db, dir);

  const originalIsTTY = process.stdin.isTTY;
  (process.stdin as { isTTY?: boolean }).isTTY = false;
  try {
    const file = writeFile(dir, 'a.txt', '测试活动\n\n参与 +5\nzhangsan\n');
    await assert.rejects(() => grantCommand(db, file, false), InputError);
  } finally {
    (process.stdin as { isTTY?: boolean }).isTTY = originalIsTTY;
  }

  assert.equal(xpFor(db, 'zhangsan'), 0, '取消/拒绝时不应有任何写入');
});
