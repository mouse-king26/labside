#!/usr/bin/env node
import { config } from './config.js';
import { getDb } from './db.js';
import { InputError } from './cli/errors.js';
import { grantCommand } from './cli/grant.js';
import { registerCommand } from './cli/register.js';

const USAGE = `LabSide 管理命令

用法：
  labside register <accounts.txt>        批量创建账户（每行一个姓名；用户名默认同姓名，重名自动加数字后缀；初始密码统一为 labside）
  labside grant <activity.txt> [--yes]   按活动批量发放 XP
  labside --help                         显示本帮助

说明：
  - 数据库：${config.dbPath}（可用 LABSIDE_DB 覆盖）
  - grant 执行前会打印汇总并二次确认，加 --yes 可跳过确认。
`;

async function main(argv: string[]): Promise<number> {
  const [command, ...rest] = argv;

  if (!command || command === '--help' || command === '-h' || command === 'help') {
    process.stdout.write(USAGE);
    return command ? 0 : 1;
  }

  if (command === 'register') {
    const file = rest[0];
    if (!file) {
      process.stderr.write('缺少账户文件。\n\n' + USAGE);
      return 1;
    }
    await registerCommand(getDb(), file);
    return 0;
  }

  if (command === 'grant') {
    const file = rest.find((arg) => !arg.startsWith('-'));
    const assumeYes = rest.includes('--yes') || rest.includes('-y');
    if (!file) {
      process.stderr.write('缺少发放文件。\n\n' + USAGE);
      return 1;
    }
    await grantCommand(getDb(), file, assumeYes);
    return 0;
  }

  process.stderr.write(`未知命令：${command}\n\n` + USAGE);
  return 1;
}

main(process.argv.slice(2))
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error: unknown) => {
    if (error instanceof InputError) {
      process.stderr.write(`错误：${error.message}\n`);
    } else {
      process.stderr.write(`执行失败：${error instanceof Error ? error.stack : String(error)}\n`);
    }
    process.exitCode = 1;
  });
