import fs from 'node:fs';
import path from 'node:path';
import { findUser, hashPassword } from '../auth.js';
import type { Db } from '../db.js';
import { parseAccountsFile } from './accounts-file.js';
import { toCsv } from './csv.js';
import { randomPassword } from './password.js';

function timestamp(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  const padMs = (value: number) => String(value).padStart(3, '0');
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
    `-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}${padMs(date.getMilliseconds())}`
  );
}

export async function registerCommand(db: Db, filePath: string): Promise<void> {
  const text = fs.readFileSync(filePath, 'utf-8');
  const accounts = parseAccountsFile(text);

  // 用户名默认与姓名相同；批内或库内重名时自动加数字后缀（张三、张三2……）。
  const used = new Set<string>();
  const usernameFor = (name: string): string => {
    for (let suffix = 1; ; suffix++) {
      const candidate = suffix === 1 ? name : name + suffix;
      const key = candidate.toLowerCase();
      if (!used.has(key) && !findUser(db, candidate)) {
        used.add(key);
        return candidate;
      }
    }
  };

  const created: { name: string; username: string; password: string }[] = [];
  for (const account of accounts) {
    created.push({
      name: account.name,
      username: usernameFor(account.name),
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
  // 带 BOM 的 UTF-8，避免 Excel 按 ANSI 解码导致中文乱码
  fs.writeFileSync(csvPath, '\uFEFF' + csv, { encoding: 'utf8', flag: 'wx' });

  console.log(`已创建 ${created.length} 个账户：`);
  for (const account of created) {
    console.log(`  ${account.name}\t${account.username}\t${account.password}`);
  }
  console.log(`\n凭据清单已保存：${csvPath}`);
}
