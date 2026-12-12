import { InputError } from './errors.js';

export interface AccountInput {
  name: string;
  username: string;
  line: number;
}

const USERNAME_PATTERN = /^[\p{Script=Han}A-Za-z0-9._-]{2,32}$/u;

/** Parse an account list: one `姓名,用户名` per line, `#` comments allowed. */
export function parseAccountsFile(text: string): AccountInput[] {
  const lines = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n');
  const accounts: AccountInput[] = [];
  const seen = new Map<string, number>();

  lines.forEach((raw, index) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;

    const fields = line.split(/[,，]/).map((field) => field.trim());
    if (fields.length !== 2) {
      throw new InputError(`第 ${index + 1} 行：格式应为「姓名,用户名」`);
    }
    const [name, username] = fields as [string, string];

    if (!name) throw new InputError(`第 ${index + 1} 行：姓名为空`);
    if (name.length > 64) throw new InputError(`第 ${index + 1} 行：姓名过长`);
    if (!USERNAME_PATTERN.test(username)) {
      throw new InputError(`第 ${index + 1} 行：用户名需为 2–32 位汉字、英文字母、数字、点、下划线或连字符`);
    }

    const key = username.toLowerCase();
    const previous = seen.get(key);
    if (previous !== undefined) {
      throw new InputError(`第 ${index + 1} 行：用户名 ${username} 与第 ${previous} 行重复`);
    }
    seen.set(key, index + 1);

    accounts.push({ name, username, line: index + 1 });
  });

  if (accounts.length === 0) throw new InputError('文件中没有任何账户');
  return accounts;
}
