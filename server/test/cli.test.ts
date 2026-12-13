import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { verifyPassword } from '../src/auth.js';
import { openDb, type Db } from '../src/db.js';
import { INITIAL_PASSWORD, registerCommand } from '../src/cli/register.js';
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

async function registerDemoUsers(db: Db, dir: string): Promise<void> {
  await registerCommand(db, writeFile(dir, 'accounts.txt', '张三\n李四\n王五\n'));
}

test('register：创建账户、用户名默认同姓名、初始密码统一', async (t) => {
  const { db, dir } = setup();
  t.after(() => {
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  await registerDemoUsers(db, dir);
  const users = db.prepare('SELECT * FROM users ORDER BY rowid').all() as {
    username: string;
    name: string;
    password_hash: string;
    role: string | null;
  }[];
  assert.deepEqual(
    users.map((user) => [user.name, user.username]),
    [
      ['张三', '张三'],
      ['李四', '李四'],
      ['王五', '王五'],
    ],
  );
  for (const user of users) {
    assert.equal(user.role, null);
    assert.ok(await verifyPassword(user.password_hash, INITIAL_PASSWORD), '初始密码应为 INITIAL_PASSWORD');
  }
  assert.equal(
    fs.readdirSync(dir).filter((name) => name.startsWith('credentials-')).length,
    0,
    '不再生成凭据 CSV',
  );
});

test('register：与现有用户重名时自动加数字后缀', async (t) => {
  const { db, dir } = setup();
  t.after(() => {
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  await registerDemoUsers(db, dir);
  const before = (db.prepare('SELECT COUNT(*) AS n FROM users').get() as { n: number }).n;

  await registerCommand(db, writeFile(dir, 'more.txt', '新人\n张三\n'));

  const after = (db.prepare('SELECT COUNT(*) AS n FROM users').get() as { n: number }).n;
  assert.equal(after, before + 2);
  assert.equal((db.prepare('SELECT name FROM users WHERE username = ?').get('新人') as { name: string }).name, '新人');
  assert.equal((db.prepare('SELECT name FROM users WHERE username = ?').get('张三2') as { name: string }).name, '张三');
});

test('register：清单格式错误时整单拒绝，不写入任何账户', async (t) => {
  const { db, dir } = setup();
  t.after(() => {
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  const file = writeFile(dir, 'bad.txt', '新人\n张三, zhangsan\n');
  await assert.rejects(() => registerCommand(db, file), (error: unknown) => {
    assert.ok(error instanceof InputError);
    return true;
  });

  assert.equal((db.prepare('SELECT COUNT(*) AS n FROM users').get() as { n: number }).n, 0);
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
      '5月路演工作坊\n\n参与 +5\n张三, 李四, 王五\n\n积极回答问题 +5\n张三\n\n积极回答问题 +5\n张三\n\n团队表现优异 +10\n张三, 李四\n',
    ),
    true,
  );

  assert.equal(xpFor(db, '张三'), 25);
  assert.equal(xpFor(db, '李四'), 15);
  assert.equal(xpFor(db, '王五'), 5);

  const activities = db.prepare('SELECT id, title FROM activities').all() as { id: number; title: string }[];
  assert.equal(activities.length, 1);
  assert.equal(activities[0].title, '5月路演工作坊');

  const grants = db
    .prepare('SELECT username, reason, xp FROM grants WHERE activity_id = ? ORDER BY id')
    .all(activities[0].id) as { username: string; reason: string; xp: number }[];
  assert.equal(grants.length, 7);
  assert.deepEqual(grants[0], { username: '张三', reason: '参与', xp: 5 });
  assert.deepEqual(grants[3], { username: '张三', reason: '积极回答问题', xp: 5 });
  assert.deepEqual(grants[4], { username: '张三', reason: '积极回答问题', xp: 5 });
});

test('grant：名单中的用户名大小写不敏感，按注册时的规范名归属', async (t) => {
  const { db, dir } = setup();
  t.after(() => {
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  await registerCommand(db, writeFile(dir, 'eng.txt', 'Alice\n'));

  await grantCommand(db, writeFile(dir, 'a.txt', '测试活动\n\n参与 +5\nALICE\n'), true);
  assert.equal(xpFor(db, 'Alice'), 5);
});

test('grant：任一用户名不存在则整单拒绝，数据库无残留', async (t) => {
  const { db, dir } = setup();
  t.after(() => {
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  await registerDemoUsers(db, dir);

  const file = writeFile(dir, 'bad.txt', '测试活动\n\n参与 +5\n张三, nobody\n\n表现优异 +10\n张三\n');
  await assert.rejects(() => grantCommand(db, file, true), (error: unknown) => {
    assert.ok(error instanceof InputError);
    assert.match(error.message, /nobody/);
    return true;
  });

  assert.equal((db.prepare('SELECT COUNT(*) AS n FROM activities').get() as { n: number }).n, 0);
  assert.equal((db.prepare('SELECT COUNT(*) AS n FROM grants').get() as { n: number }).n, 0);
  assert.equal(xpFor(db, '张三'), 0);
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
    const file = writeFile(dir, 'a.txt', '测试活动\n\n参与 +5\n张三\n');
    await assert.rejects(() => grantCommand(db, file, false), InputError);
  } finally {
    (process.stdin as { isTTY?: boolean }).isTTY = originalIsTTY;
  }

  assert.equal(xpFor(db, '张三'), 0, '取消/拒绝时不应有任何写入');
});
