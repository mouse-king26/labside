#!/usr/bin/env bash
# 部署 LabSide：同步源码到服务器 → docker build → 原地重建容器。
# 数据库挂载在宿主机 /home/ubuntu/labside/data，重建容器不丢数据。
# 依赖：基础镜像已在服务器上从腾讯云内网源拉好并打 tag（node:22-bookworm-slim），
# 如需更新基础镜像，在服务器上执行：
#   docker pull mirror.ccs.tencentyun.com/library/node:22-bookworm-slim \
#     && docker tag mirror.ccs.tencentyun.com/library/node:22-bookworm-slim node:22-bookworm-slim
set -euo pipefail

HOST=ubuntu@49.233.216.61
REMOTE_DIR=/home/ubuntu/labside

echo ">> 同步源码到 $HOST:$REMOTE_DIR"
tar \
  --exclude=node_modules --exclude=.git --exclude=./data --exclude=./accounts \
  --exclude=server/dist --exclude=web/dist \
  --exclude='*.db' --exclude='*.db-wal' --exclude='*.db-shm' \
  --exclude='credentials-*.csv' --exclude=.env \
  -czf - . \
  | ssh -o BatchMode=yes "$HOST" "mkdir -p $REMOTE_DIR && tar xzf - -C $REMOTE_DIR"

echo ">> 构建镜像（依赖层有缓存，通常几分钟内）"
ssh -o BatchMode=yes "$HOST" "cd $REMOTE_DIR && \
  docker build --progress=plain -t labside:latest . > build.log 2>&1 \
  || { echo '构建失败，日志尾部：'; tail -30 build.log; exit 1; }; tail -3 build.log"

echo ">> 重建容器"
ssh -o BatchMode=yes "$HOST" "docker rm -f labside >/dev/null 2>&1 || true; \
  docker run -d --name labside \
    --network gen-world-bridge \
    --restart unless-stopped \
    -v $REMOTE_DIR/data:/app/data \
    -e LABSIDE_SECURE_COOKIES=1 \
    labside:latest >/dev/null; \
  sleep 8; docker ps --filter name=labside --format '{{.Status}}'"

echo ">> 部署完成：https://labside.wegen.world"
