import { InputError } from './errors.js';

export interface AccountInput {
  name: string;
  line: number;
}

const USERNAME_PATTERN = /^[\p{Script=Han}A-Za-z0-9._-]{2,32}$/u;

/** Parse an account list: one 姓名 per line, `#` comments allowed.
 * The name doubles as the initial username, so it must satisfy username rules. */
export function parseAccountsFile(text: string): AccountInput[] {
  const lines = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n');
  const accounts: AccountInput[] = [];

  lines.forEach((raw, index) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;

    if (line.includes(',') || line.includes('，')) {
      throw new InputError(`第 ${index + 1} 行：每行只写姓名（用户名自动生成，无需指定）`);
    }
    const name = line;

    if (!USERNAME_PATTERN.test(name)) {
      throw new InputError(`第 ${index + 1} 行：姓名需为 2–32 位汉字、英文字母、数字、点、下划线或连字符（姓名将直接作为用户名）`);
    }

    accounts.push({ name, line: index + 1 });
  });

  if (accounts.length === 0) throw new InputError('文件中没有任何账户');
  return accounts;
}
