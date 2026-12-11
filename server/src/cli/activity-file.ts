import { InputError } from './errors.js';

export interface GrantBlock {
  reason: string;
  xp: number;
  usernames: string[];
  /** 1-based line number of the reason line. */
  line: number;
}

export interface ActivityInput {
  title: string;
  titleLine: number;
  blocks: GrantBlock[];
}

function isBlank(line: string): boolean {
  return line.trim() === '';
}

/** Parse a grant file: title line, then blank-line separated reason blocks. */
export function parseActivityFile(text: string): ActivityInput {
  const lines = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n');

  let i = 0;
  while (i < lines.length && isBlank(lines[i]!)) i += 1;
  if (i === lines.length) throw new InputError('文件为空');

  const titleLine = i + 1;
  const title = lines[i]!.trim();
  if (title.length > 120) throw new InputError(`第 ${titleLine} 行：活动名过长`);
  i += 1;

  const blocks: GrantBlock[] = [];
  while (i < lines.length) {
    if (isBlank(lines[i]!)) {
      i += 1;
      continue;
    }

    const line = i + 1;
    const header = lines[i]!.trim();
    i += 1;

    const match = /^(.*?)\s*\+\s*(\d+)$/.exec(header);
    if (!match) {
      throw new InputError(`第 ${line} 行：事由行格式应为「事由 +分值」`);
    }
    const reason = match[1]!.trim();
    if (!reason) throw new InputError(`第 ${line} 行：缺少事由`);

    const xp = Number(match[2]);
    if (!Number.isSafeInteger(xp) || xp <= 0) {
      throw new InputError(`第 ${line} 行：分值必须是正整数`);
    }

    const usernames: string[] = [];
    while (i < lines.length && !isBlank(lines[i]!)) {
      for (const part of lines[i]!.split(/[,，]/)) {
        const username = part.trim();
        if (username) usernames.push(username);
      }
      i += 1;
    }

    if (usernames.length === 0) {
      throw new InputError(`第 ${line} 行「${reason}」下没有任何用户名`);
    }
    const seen = new Set<string>();
    for (const username of usernames) {
      const key = username.toLowerCase();
      if (seen.has(key)) {
        throw new InputError(`第 ${line} 行「${reason}」的名单中重复出现 ${username}`);
      }
      seen.add(key);
    }

    blocks.push({ reason, xp, usernames, line });
  }

  if (blocks.length === 0) throw new InputError('文件中没有任何发放内容');

  return { title, titleLine, blocks };
}
