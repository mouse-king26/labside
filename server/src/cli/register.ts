import fs from 'node:fs';
import { findUser, hashPassword } from '../auth.js';
import type { Db } from '../db.js';
import { parseAccountsFile } from './accounts-file.js';

/** 所有新账户共用的初始密码，用户登录后在设置页自行修改。 */
export const INITIAL_PASSWORD = 'labside';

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

  const created: { name: string; username: string; duplicated: boolean }[] = accounts.map((account) => {
    const username = usernameFor(account.name);
    return { name: account.name, username, duplicated: username !== account.name };
  });

  const hash = await hashPassword(INITIAL_PASSWORD);

  const now = new Date().toISOString();
  const insert = db.prepare(
    'INSERT INTO users (username, name, password_hash, role, created_at) VALUES (?, ?, ?, NULL, ?)',
  );
  db.transaction(() => {
    for (const account of created) {
      insert.run(account.username, account.name, hash, now);
    }
  })();

  console.log(`已创建 ${created.length} 个账户（初始密码统一为 ${INITIAL_PASSWORD}）：`);
  for (const account of created) {
    console.log(`  ${account.name}\t${account.username}${account.duplicated ? '\t重名，后缀 +' + account.username.slice(account.name.length) : ''}`);
  }
}
