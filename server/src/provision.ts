import fs from 'node:fs';
import type { Db } from './db.js';

// One-time input from the private database volume. Never update an existing account.
export function provision(db: Db, file: string) {
  if (!fs.existsSync(file)) return 0;
  const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
  const pattern = /^\$argon2id\$v=19\$m=19456,t=2,p=1\$[a-zA-Z0-9+/]{22}\$[a-zA-Z0-9+/]{43}$/;
  if (!Array.isArray(rows) || !rows.length || rows.some(r => !r ||
      typeof r.username !== 'string' || !/^\p{Script=Han}{2,16}$/u.test(r.username) ||
      typeof r.hash !== 'string' || !pattern.test(r.hash))) {
    throw new Error('Invalid private members file');
  }
  const add = db.prepare('INSERT INTO users(username,name,password_hash,created_at) VALUES(?,?,?,?) ON CONFLICT(username) DO NOTHING');
  const count = db.transaction(() => {
    let n = 0;
    for (const { username, hash } of rows) {
      n += add.run(username, username, hash, new Date().toISOString()).changes;
    }
    return n;
  })();
  fs.unlinkSync(file);
  return count;
}
