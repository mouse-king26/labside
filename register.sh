#!/usr/bin/env bash
# 注册用户：本地姓名清单 → 线上批量开户（随机初始密码），取回凭据清单。
# 用法：bash register.sh <accounts/名单.txt>
# 清单格式：每行一个姓名（# 开头为注释）；用户名默认同姓名，重名自动加数字后缀。
# 名单建议放在 accounts/ 目录；凭据 CSV 也取回到 accounts/（均从 git、部署同步中排除，不会外泄）。
# 初始密码为随机生成；凭据 CSV 取回到本地 data/ 目录，线下分发。
set -euo pipefail
cd "$(dirname "$0")"

HOST=ubuntu@49.233.216.61

FILE="${1:-}"
if [ ! -f "$FILE" ]; then
  echo "用法：bash register.sh <accounts/名单.txt>（每行一个姓名，用户名自动生成）"
  ls accounts/ 2>/dev/null | sed 's/^/  accounts\//' | head -10
  exit 1
fi

# 粗检格式：非注释、非空行不能含逗号（单字段姓名）；用 bash 内建匹配，避免 MSYS grep 多字节 bug
BAD=$(grep -vE '^[[:space:]]*#|^[[:space:]]*$' "$FILE" | while IFS= read -r line; do
  case "$line" in *","*|*"，"*) echo "$line" ;; esac
done | head -3)
if [ -n "$BAD" ]; then
  echo "!! 清单格式有问题（每行只写一个姓名，无需逗号）："
  echo "$BAD"
  exit 1
fi

echo ">> 上传清单（容器内 /tmp/register，不落服务器磁盘）"
ssh -o BatchMode=yes "$HOST" 'docker exec labside sh -c "rm -rf /tmp/register && mkdir -p /tmp/register"'
ssh -o BatchMode=yes "$HOST" 'docker exec -i labside sh -c "cat > /tmp/register/accounts.txt"' < "$FILE"

echo ">> 执行注册"
if ! ssh -o BatchMode=yes "$HOST" \
  'docker exec labside node server/dist/cli.js register /tmp/register/accounts.txt'; then
  echo "!! 注册失败（用户名冲突或格式错误），未创建任何账户"
  ssh -o BatchMode=yes "$HOST" 'docker exec labside rm -rf /tmp/register'
  exit 1
fi

echo ">> 取回凭据清单"
CSV=$(ssh -o BatchMode=yes "$HOST" \
  'docker exec labside sh -c "ls /tmp/register/credentials-*.csv 2>/dev/null"' | head -1)
if [ -z "$CSV" ]; then
  echo "!! 未找到凭据 CSV（注册可能未成功）"
  exit 1
fi
LOCAL="accounts/$(basename "$CSV")"
mkdir -p accounts
ssh -o BatchMode=yes "$HOST" "docker exec labside cat '$CSV'" > "$LOCAL"

echo ">> 清理容器内临时文件（含密码）"
ssh -o BatchMode=yes "$HOST" 'docker exec labside rm -rf /tmp/register'

echo ">> 完成。初始密码清单：$LOCAL —— 线下分发后请妥善保管/销毁"
