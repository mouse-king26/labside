import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { parseAccountsFile } from '../src/cli/accounts-file.js';
import { registerCommand } from '../src/cli/register.js';
import { InputError } from '../src/cli/errors.js';
import { openDb } from '../src/db.js';
import { levelFor } from '../src/levels.js';

test('parses account lines and skips blanks and comments', () => {
  const accounts = parseAccountsFile('# 成员\n张三\n\n李四\n');
  assert.deepEqual(
    accounts.map((account) => account.name),
    ['张三', '李四'],
  );
});

test('rejects comma in account lines (username is auto-generated)', () => {
  assert.throws(() => parseAccountsFile('张三, zhangsan\n'), InputError);
});

test('rejects names that cannot serve as usernames', () => {
  assert.throws(() => parseAccountsFile('张 三\n'), /姓名/);
});

test('level thresholds are inclusive and capped at IPO', () => {
  assert.equal(levelFor(0).level.label, 'Idea 想法');
  assert.equal(levelFor(9).level.label, 'Idea 想法');
  assert.equal(levelFor(10).level.label, '组建团队');
  assert.equal(levelFor(99).level.label, '上市准备');
  assert.equal(levelFor(100).level.label, 'IPO 上市');
  assert.equal(levelFor(500).level.label, 'IPO 上市');
  assert.equal(levelFor(100).next, null);
  assert.equal(levelFor(15).remaining, 5);
  assert.equal(levelFor(15).ratio, 0.5);
});

test('register assigns usernames from names with numeric suffixes on collision', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'labside-test-'));
  const file = path.join(dir, 'accounts.txt');
  const db = openDb(path.join(dir, 'test.db'));

  try {
    fs.writeFileSync(file, '张三\n张三\n李四\n', 'utf8');
    await registerCommand(db, file);
    assert.deepEqual(
      db.prepare('SELECT username FROM users ORDER BY rowid').all().map((r) => (r as { username: string }).username),
      ['张三', '张三2', '李四'],
    );

    // 再次注册同名：继续顺延后缀
    fs.writeFileSync(file, '张三\n', 'utf8');
    await registerCommand(db, file);
    assert.equal(db.prepare("SELECT count(*) AS n FROM users WHERE username = '张三3'").get().n, 1);
    assert.equal(db.prepare('SELECT count(*) AS n FROM users').get().n, 4);
  } finally {
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
