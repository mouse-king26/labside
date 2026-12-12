import assert from 'node:assert/strict';
import test from 'node:test';
import { parseAccountsFile } from '../src/cli/accounts-file.js';
import { InputError } from '../src/cli/errors.js';
import { levelFor } from '../src/levels.js';

test('parses account lines and skips blanks and comments', () => {
  const accounts = parseAccountsFile('# 成员\n张三, zhangsan\n\n李四,lisi\n');
  assert.deepEqual(
    accounts.map((account) => [account.name, account.username]),
    [
      ['张三', 'zhangsan'],
      ['李四', 'lisi'],
    ],
  );
});

test('rejects duplicate usernames regardless of case', () => {
  assert.throws(() => parseAccountsFile('张三,alice\n李四,Alice\n'), InputError);
});

test('rejects bad username characters', () => {
  assert.throws(() => parseAccountsFile('张三,张 三\n'), /用户名/);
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

test('accepts a Chinese name as username and rejects duplicate names', () => {
  assert.equal(parseAccountsFile('张三,张三')[0]?.username, '张三');
  assert.throws(() => parseAccountsFile('张三,张三\n李四,张三'), InputError);
});
