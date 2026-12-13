#!/usr/bin/env bash
# 注册用户：本地姓名清单 → 线上批量开户（初始密码统一为 labside）。
# 用法：bash register.sh <accounts/名单.txt>
# 清单格式：每行一个姓名（# 开头为注释）；用户名默认同姓名，重名自动加数字后缀。
# 名单建议放在 accounts/ 目录（从 git、部署同步中排除，不会外泄）。
# 初始密码对所有新账户一致，不生成凭据文件；提醒成员登录后自行改密。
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
if ! OUT=$(ssh -o BatchMode=yes "$HOST" \
  'docker exec labside node server/dist/cli.js register /tmp/register/accounts.txt'); then
  echo "!! 注册失败（用户名冲突或格式错误），未创建任何账户"
  ssh -o BatchMode=yes "$HOST" 'docker exec labside rm -rf /tmp/register'
  exit 1
fi
printf '%s\n' "$OUT"

DUPS=$(printf '%s\n' "$OUT" | grep -F '重名' || true)

echo ">> 清理容器内临时文件"
ssh -o BatchMode=yes "$HOST" 'docker exec labside rm -rf /tmp/register'

echo ">> 完成。初始密码统一为 labside，请提醒成员登录后到设置页修改"
if [ -n "$DUPS" ]; then
  echo ">> 以下姓名与他人重名，用户名已加数字后缀（登录用后缀后的用户名）："
  printf '%s\n' "$DUPS"
fi
