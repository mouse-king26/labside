# LabSide · 会员身份卡与创业营

LabSide 把会员成长记录和科技创业研讨放在同一个网站。成员登录一次，就能查看身份卡、参加活动、保存个人方案。管理员可按活动批量发放经验值（XP）。

[活动预案](./活动预案.md) · [部署交接](./部署交接.md) · [系统架构](./ARCHITECTURE.md)

## 参加活动

从身份卡（`/`）进入 **LabSide 创业营**（`/activity`）。微信分享时，请把 `/activity` 加在已部署的 HTTPS 域名后面。首次打开需要登录，登录后会回到活动页。点「返回身份卡」可查看个人等级，点击 XP 查看经验细则。

| 主题 | 讨论从哪里开始 | 站内路径 | 技术卡 |
| --- | --- | --- | ---: |
| 脑机接口 | 电脑能区分想象的动作，能说明手部功能恢复了吗？ | `/activity/bci` | 12 |
| 世界模型 | 仓库换了包装，哪些动作能先在电脑里试？ | `/activity/world-model` | 12 |
| 具身智能 | 机器人分错货时，人工接管会花多少时间？ | `/activity/embodied-ai` | 13 |
| 新型储能 | 园区调整排班和加装储能，哪种更省钱？ | `/activity/energy-storage` | 14 |

### 30 分钟场次

本期主讲脑机接口和具身智能，世界模型与新型储能可从「课后拓展」进入。选择练习后，页面会带入一个问题和两张卡。具身智能的订单分拣实验支持切换货架顺序，并将结果追加到画布。实验记录人的选择，不能用来推算机器人成功率。练习与空白画布见[研讨材料](./web/public/workshop-30min.pdf)。每个主题有 6 个场景、18 个问题，可供延伸讨论。

### 第一次研讨

1. 读零基础导读，打开原文，找出测试对象、对照和单位。
2. 在共享背景中选定场景与问题，搜索或筛选技术卡。每组选 2–3 张，填写领读人，每张用 60 秒讲解事实与局限。
3. 展开工程质询，把待核实的假设写进七格创业画布，设计一个七天内能完成的实验。画布支持打印或通过浏览器另存为 PDF。
4. 在「我的研讨记录」点击 **存入个人账号**，确认保存成功。可从活动页重新进入，也可在主题内查看和恢复历史版本。

**换设备前请先存入账号。** 自动保存的草稿留在当前浏览器，按会员和主题区分。账号内的研讨记录仅本人可从会员页面查看。共用电脑时请使用独立浏览器配置，结束后退出登录。旧独立站如提供导出功能，可在同主题的「从独立活动页导入草稿」中选择导出的 JSON 文件。

延长场次时，主持人可按 [120 分钟活动预案](./活动预案.md) 组织约 36 人分桌研讨，文档含角色分工、计时、追问和断网备选流程。

## 目录

```
server/   Fastify + better-sqlite3 + TypeScript（API、静态托管、labside CLI）
web/      Vite + React + TypeScript（手写 CSS）
web/src/workshop/   脑机接口场景、技术卡与资料来源
web/src/camp/       创业营首页、其他三个主题、零基础导读与个人记录
deploy/   systemd 单元示例
examples/ 管理员文件样例
```

## 本地开发

```bash
npm ci              # 需要 Node 22+；better-sqlite3 在本机无预编译包时需要编译工具链
npm run dev          # 后端 :3000，前端 :5173（/api 代理到后端）
```

打开 http://localhost:5173 。首次运行会自动创建 `data/labside.db` 并执行迁移。

新数据库没有会员账号。先在项目根目录运行 `npm run build`，再按下方「批量创建账户」使用虚构测试名单建号。开发环境直接打开 [活动入口](http://localhost:5173/activity)。

### 测试与运行

```bash
npm test             # 后端解析器、等级与 API 测试
npm run build        # 构建前端与后端
npm start            # 单进程运行构建产物（默认 :3000）
```

## 配置

| 环境变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PORT` | `3000` | 监听端口 |
| `HOST` | 开发时 `127.0.0.1`，构建后 `0.0.0.0` | 监听地址 |
| `LABSIDE_DB` | `data/labside.db` | SQLite 文件路径 |
| `LABSIDE_WEB` | `web/dist` | 前端静态目录 |
| `LABSIDE_SECURE_COOKIES` | 未设置 | 设为 `1` 时 Cookie 带 `Secure`，应配合 HTTPS 使用 |

## 管理员命令

请把真实名单、数据库及备份保存在仓库外。运行管理命令前确认 `LABSIDE_DB` 指向目标数据库，避免误在默认位置创建空库。

`labside` 是 `server` 包的 bin，指向 `server/dist/cli.js`。构建后可在项目根目录执行：

```bash
npm link ./server      # 安装为全局命令 labside
labside --help
```

也可以直接调用 `node server/dist/cli.js <命令>`。Web 服务与 CLI 共用同一数据库文件，写入后立即生效。

### 批量创建账户

```bash
labside register /path/to/private/accounts.txt
```

文件每行一个姓名（姓名即默认用户名），空行与 `#` 开头的行会被忽略。用户名全局唯一（不区分大小写），重复或非法会整单拒绝。成功后打印新建的用户名。初始密码统一为 `labside`，不再生成凭据文件，成员首次登录后应到设置页修改。

### 按活动发放 XP

```bash
labside grant activity.txt        # 打印汇总并二次确认
labside grant activity.txt --yes  # 跳过确认（用于脚本）
```

一个文件对应一个活动：首行活动名，之后每个空行分隔的块是「事由 +分值」加成员用户名（逗号分隔，可折行）。同一事由重复出现即多次加分。任一用户名不存在则整单不写入；写入使用单事务。

样例见 `examples/`。个别记录的修正或作废由管理员直接改数据库：`grants.revoked_at` 置为时间即作废，XP 为派生值，改完即生效。

## 部署

**更新已有服务器请先阅读 [部署交接](./部署交接.md)。** 身份卡、活动页和 API 共用一个服务。先核对原数据库路径并完成备份，保留原挂载、域名及 HTTPS 配置。推送代码不会同步会员数据。

### Docker Compose

使用根目录的 [compose.yaml](./compose.yaml) 和 [Dockerfile](./Dockerfile)。确认已安装 Docker Compose v2，且已配置 HTTPS 反向代理。默认将主机 `./data` 挂载到容器 `/app/data`，代理指向 `127.0.0.1:3000`。可通过 `LABSIDE_DATA_DIR` 和 `LABSIDE_PORT` 调整。已有命名卷请沿用原挂载。

```bash
docker compose up -d --build --wait
docker compose ps
```

如需同步新增账号，由管理员私下将配套的 `members.json` 放到实际数据库同目录，再重启服务。文件包含用户名及密码哈希，须限制访问。启动时只新增缺失账号，跳过重名账号，成功后移除输入文件。请查看启动日志确认结果。

上线后用测试账号打开 `/activity`，刷新四个主题，验证画布保存、恢复和返回身份卡。重启服务后再核对记录。

### systemd

使用以下方式直接在主机运行时，请避免与容器占用同一端口。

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
