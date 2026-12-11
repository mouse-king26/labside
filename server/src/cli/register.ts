import fs from 'node:fs';
import path from 'node:path';
import { findUser, hashPassword } from '../auth.js';
import type { Db } from '../db.js';
import { parseAccountsFile } from './accounts-file.js';
import { InputError } from './errors.js';
import { toCsv } from './csv.js';
import { randomPassword } from './password.js';

function timestamp(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
    `-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  );
}

export async function registerCommand(db: Db, filePath: string): Promise<void> {
  const text = fs.readFileSync(filePath, 'utf8');
  const accounts = parseAccountsFile(text);

  const conflicts: string[] = [];
  for (const account of accounts) {
    if (findUser(db, account.username)) conflicts.push(account.username);
  }
  if (conflicts.length > 0) {
    throw new InputError(`以下用户名已存在，未创建任何账户：${conflicts.join(', ')}`);
  }

  const created: { name: string; username: string; password: string }[] = [];
  for (const account of accounts) {
    created.push({
      name: account.name,
      username: account.username,
      password: randomPassword(),
    });
  }

  const hashes: string[] = [];
  for (const account of created) {
    hashes.push(await hashPassword(account.password));
  }

  const now = new Date().toISOString();
  const insert = db.prepare(
    'INSERT INTO users (username, name, password_hash, role, created_at) VALUES (?, ?, ?, NULL, ?)',
  );
  db.transaction(() => {
    created.forEach((account, index) => {
      insert.run(account.username, account.name, hashes[index]!, now);
    });
  })();

  const csv = toCsv([
    ['姓名', '用户名', '初始密码'],
    ...created.map((account) => [account.name, account.username, account.password]),
  ]);
  const csvPath = path.join(path.dirname(path.resolve(filePath)), `credentials-${timestamp(new Date())}.csv`);
  fs.writeFileSync(csvPath, csv, { encoding: 'utf8', flag: 'wx' });

  console.log(`已创建 ${created.length} 个账户：`);
  for (const account of created) {
    console.log(`  ${account.name}\t${account.username}\t${account.password}`);
  }
  console.log(`\n凭据清单已保存：${csvPath}`);
}
