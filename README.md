# LabSide

记录成员成长的小型网站。成员登录后查看身份卡与经验细则；管理员在服务器上用 `labside` 命令批量建号、按活动发放 XP。

方案与数据模型见 [ARCHITECTURE.md](./ARCHITECTURE.md)。

## 目录

```
server/   Fastify + better-sqlite3 + TypeScript（API、静态托管、labside CLI）
web/      Vite + React + TypeScript（手写 CSS）
deploy/   systemd 单元示例
examples/ 管理员文件样例
```

## 本地开发

```bash
npm install          # 需要 Node 22+；better-sqlite3 在本机无预编译包时需要编译工具链
npm run dev          # 后端 :3000，前端 :5173（/api 代理到后端）
```

打开 http://localhost:5173 。首次运行会自动创建 `data/labside.db` 并执行迁移。

其他命令：

```bash
npm test             # 后端解析器、等级与 API 测试
npm run build        # 构建前端与后端
npm start            # 单进程运行构建产物（默认 :3000）
```

## 配置

| 环境变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PORT` | `3000` | 监听端口 |
| `HOST` | `0.0.0.0` | 监听地址 |
| `LABSIDE_DB` | `data/labside.db` | SQLite 文件路径 |
| `LABSIDE_WEB` | `web/dist` | 前端静态目录 |
| `LABSIDE_SECURE_COOKIES` | 未设置 | 设为 `1` 时 Cookie 带 `Secure`，应配合 HTTPS 使用 |

## 管理员命令

`labside` 是 `server` 包的 bin，指向 `server/dist/cli.js`。构建后可在项目根目录执行：

```bash
npm link ./server      # 安装为全局命令 labside
labside --help
```

也可以直接调用 `node server/dist/cli.js <命令>`。Web 服务与 CLI 共用同一数据库文件，写入后立即生效。

### 批量创建账户

```bash
labside register accounts.txt
```

文件每行「姓名,用户名」，空行与 `#` 开头的行会被忽略。用户名全局唯一（不区分大小写），重复或非法会整单拒绝。成功后打印用户名与初始密码，并在同目录生成 `credentials-<时间戳>.csv` 供线下分发。

### 按活动发放 XP

```bash
labside grant activity.txt        # 打印汇总并二次确认
labside grant activity.txt --yes  # 跳过确认（用于脚本）
```

一个文件对应一个活动：首行活动名，之后每个空行分隔的块是「事由 +分值」加成员用户名（逗号分隔，可折行）。同一事由重复出现即多次加分。任一用户名不存在则整单不写入；写入使用单事务。

样例见 `examples/`。个别记录的修正或作废由管理员直接改数据库：`grants.revoked_at` 置为时间即作废，XP 为派生值，改完即生效。

## 部署

```bash
npm ci
npm run build
mkdir -p /var/lib/labside
```

把仓库放到 `/opt/labside`，创建系统用户 `labside`，将数据库目录交给该用户，然后安装 `deploy/labside.service`（按需调整路径）并：

```bash
systemctl enable --now labside
```

服务在同一端口提供 API 与前端静态文件，SPA 路由回落到 `index.html`。备份建议用 SQLite 在线备份，避免直接拷贝正在写入的文件：

```bash
sqlite3 /var/lib/labside/labside.db ".backup '/var/backups/labside-$(date +%F).db'"
```

放进 cron 定期执行即可。

## 头像

角色头像为 DiceBear **Personas** 风格的本地 SVG，作者 Draftbit，许可 CC BY 4.0，详见 `web/public/avatars/README.md`。页面已保留署名。
