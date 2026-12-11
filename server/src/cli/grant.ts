import fs from 'node:fs';
import readline from 'node:readline/promises';
import type { Db } from '../db.js';
import { parseActivityFile, type GrantBlock } from './activity-file.js';
import { InputError } from './errors.js';

interface ResolvedBlock extends GrantBlock {
  users: string[];
}

async function confirm(question: string): Promise<boolean> {
  if (!process.stdin.isTTY) {
    throw new InputError('当前不是交互终端，确认发放请加 --yes');
  }
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = (await rl.question(question)).trim().toLowerCase();
    return answer === 'y' || answer === 'yes' || answer === '是';
  } finally {
    rl.close();
  }
}

export async function grantCommand(db: Db, filePath: string, assumeYes: boolean): Promise<void> {
  const input = parseActivityFile(fs.readFileSync(filePath, 'utf8'));

  const findUsername = db.prepare('SELECT username FROM users WHERE username = ?');
  const missing: string[] = [];
  const blocks: ResolvedBlock[] = input.blocks.map((block) => {
    const users: string[] = [];
    for (const username of block.usernames) {
      const row = findUsername.get(username) as { username: string } | undefined;
      if (!row) {
        missing.push(username);
        continue;
      }
      users.push(row.username);
    }
    return { ...block, users };
  });

  if (missing.length > 0) {
    const unique = [...new Set(missing)];
    throw new InputError(`以下用户名不存在，整单未发放：${unique.join(', ')}`);
  }

  const perUser = new Map<string, number>();
  let totalXp = 0;
  let totalRecords = 0;
  for (const block of blocks) {
    totalRecords += block.users.length;
    totalXp += block.xp * block.users.length;
    for (const username of block.users) {
      perUser.set(username, (perUser.get(username) ?? 0) + block.xp);
    }
  }

  console.log(`活动：${input.title}`);
  for (const block of blocks) {
    console.log(`  ${block.reason} +${block.xp} × ${block.users.length} 人：${block.users.join(', ')}`);
  }
  console.log(`合计：${totalRecords} 条记录，${totalXp} XP，覆盖 ${perUser.size} 人`);

  if (!assumeYes) {
    const ok = await confirm('确认发放？[y/N] ');
    if (!ok) {
      console.log('已取消，未写入任何记录。');
      return;
    }
  }

  const now = new Date().toISOString();
  const insertActivity = db.prepare('INSERT INTO activities (title, created_at) VALUES (?, ?)');
  const insertGrant = db.prepare(
    'INSERT INTO grants (activity_id, username, reason, xp, created_at) VALUES (?, ?, ?, ?, ?)',
  );
  db.transaction(() => {
    const result = insertActivity.run(input.title, now);
    const activityId = Number(result.lastInsertRowid);
    for (const block of blocks) {
      for (const username of block.users) {
        insertGrant.run(activityId, username, block.reason, block.xp, now);
      }
    }
  })();

  console.log(`\n已发放：${input.title}`);
  for (const [username, xp] of [...perUser.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))) {
    console.log(`  ${username} +${xp}`);
  }
}
