import assert from 'node:assert/strict';
import test from 'node:test';
import { parseActivityFile } from '../src/cli/activity-file.js';
import { InputError } from '../src/cli/errors.js';

test('parses title, repeated reasons and wrapped name lists', () => {
  const input = parseActivityFile(
    `5月路演工作坊

参与 +5
alice, bob, carol

积极回答问题 +5
alice

积极回答问题 +5
alice

团队表现优异 +10
alice, bob,
carol
`,
  );

  assert.equal(input.title, '5月路演工作坊');
  assert.equal(input.blocks.length, 4);
  assert.deepEqual(input.blocks[0], {
    reason: '参与',
    xp: 5,
    usernames: ['alice', 'bob', 'carol'],
    line: 3,
  });
  assert.deepEqual(input.blocks[3]!.usernames, ['alice', 'bob', 'carol']);
});

test('accepts CRLF and full-width commas', () => {
  const input = parseActivityFile('活动\r\n\r\n分享 +2\r\nalice，bob\r\n');
  assert.deepEqual(input.blocks[0]!.usernames, ['alice', 'bob']);
});

test('rejects malformed reason lines', () => {
  assert.throws(() => parseActivityFile('活动\n\n参与 5\nalice\n'), InputError);
});

test('rejects non-positive scores', () => {
  assert.throws(() => parseActivityFile('活动\n\n参与 +0\nalice\n'), InputError);
});

test('rejects empty name lists', () => {
  assert.throws(() => parseActivityFile('活动\n\n参与 +5\n\n团队 +5\nalice\n'), InputError);
});

test('rejects duplicate names inside one block', () => {
  assert.throws(() => parseActivityFile('活动\n\n参与 +5\nalice, Alice\n'), /重复/);
});

test('rejects empty files', () => {
  assert.throws(() => parseActivityFile('\n\n'), InputError);
});
