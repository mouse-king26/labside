#!/usr/bin/env bash
# 从 GitHub 拉取最新代码并部署到线上。
# 流程：fetch → 暂存本地改动 → fast-forward pull → 恢复改动 → 装依赖 → 测试 → deploy.sh → 线上验证
# 仅部署本地未提交的改动（不经过 GitHub）时，直接用 deploy.sh。
set -euo pipefail
cd "$(dirname "$0")"

HOST=ubuntu@49.233.216.61
URL=https://labside.wegen.world

echo ">> 拉取 GitHub 最新代码"
git fetch origin
BRANCH=$(git rev-parse --abbrev-ref HEAD)
LOCAL=$(git rev-parse HEAD)
REMOTE=$(git rev-parse "origin/$BRANCH")

if [ "$LOCAL" = "$REMOTE" ]; then
  echo ">> 已是最新（$BRANCH @ ${LOCAL:0:7}），没有需要部署的新提交"
  echo ">> 如仅重新部署本地代码，运行 bash deploy.sh"
  exit 0
fi

echo ">> 新提交："
git log --oneline "$LOCAL..$REMOTE"

echo ">> 暂存本地未提交改动（部署相关文件）"
STASHED=0
if ! git diff --quiet || ! git diff --cached --quiet || [ -n "$(git ls-files --others --exclude-standard)" ]; then
  git stash -u
  STASHED=1
fi

if ! git pull --ff-only origin "$BRANCH"; then
  echo "!! pull 失败（无法快进，本地与远程分叉），需人工处理"
  if [ "$STASHED" = 1 ]; then git stash pop || true; fi
  exit 1
fi

if [ "$STASHED" = 1 ]; then
  echo ">> 恢复本地改动"
  if ! git stash pop; then
    echo "!! 恢复本地改动时有冲突，请手工处理后继续（git status / git stash）"
    exit 1
  fi
fi

echo ">> 安装依赖"
npm install --no-audit --no-fund 2>&1 | tail -2

echo ">> 运行测试"
npm test 2>&1 | grep -E "^# (tests|pass|fail)|^not ok"

echo ">> 本地构建预检（tsc + vite）"
npm run build 2>&1 | grep -E "error|built in" | head -10

echo ">> 部署"
bash deploy.sh

echo ">> 线上验证"
ssh -o BatchMode=yes "$HOST" "curl -s -o /dev/null -w '$URL -> HTTP %{http_code}\n' $URL"
