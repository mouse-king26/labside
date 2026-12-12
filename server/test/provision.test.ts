import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openDb } from '../src/db.js';
import { hashPassword, findUser } from '../src/auth.js';
import { provision } from '../src/provision.js';

test('private provisioning is atomic and preserves existing accounts', async t => {
  const db = openDb(':memory:');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'camp-'));
  t.after(() => { db.close(); fs.rmSync(dir,{recursive:true}); });
  const file = path.join(dir, 'members.json');
  const first = { username:'测试甲', hash:await hashPassword('test1') };
  const second = { username:'测试乙', hash:await hashPassword('test2') };
  fs.writeFileSync(file,JSON.stringify([first,{}]));
  assert.throws(() => provision(db,file));
  assert.equal(findUser(db,first.username),undefined);
  fs.writeFileSync(file,JSON.stringify([first]));
  assert.equal(provision(db,file),1);
  assert.equal(fs.existsSync(file),false);
  fs.writeFileSync(file,JSON.stringify([{...first,hash:second.hash},second]));
  assert.equal(provision(db,file),1);
  assert.equal(findUser(db,first.username)?.password_hash,first.hash);
  assert.equal(provision(db,file),0);
});
