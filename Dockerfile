# syntax=docker/dockerfile:1

########## 构建阶段：前端 + 服务端编译 ##########
FROM node:22-bookworm-slim AS build
ARG NPM_REGISTRY=https://registry.npmmirror.com
# better-sqlite3 的预编译二进制从 GitHub 下载在国内服务器上不稳，装工具链本地编译
RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app

# 先只复制依赖清单，利用构建缓存
COPY package.json package-lock.json ./
COPY server/package.json server/package.json
COPY web/package.json web/package.json
RUN npm ci --registry=$NPM_REGISTRY

COPY server/ server/
COPY web/ web/
RUN npm run build

########## 生产依赖（含原生模块编译结果）##########
FROM node:22-bookworm-slim AS deps
ARG NPM_REGISTRY=https://registry.npmmirror.com
RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app

COPY package.json package-lock.json ./
COPY server/package.json server/package.json
COPY web/package.json web/package.json
RUN npm ci --omit=dev --registry=$NPM_REGISTRY && npm cache clean --force

########## 运行阶段 ##########
FROM node:22-bookworm-slim
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
WORKDIR /app

COPY --from=deps /app/node_modules/ node_modules/
COPY package.json package-lock.json ./
COPY server/package.json server/package.json
COPY web/package.json web/package.json
COPY --from=build /app/server/dist/ server/dist/
COPY --from=build /app/server/migrations/ server/migrations/
COPY --from=build /app/web/dist/ web/dist/

EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:3000/api/me').then(()=>process.exit(0)).catch(()=>process.exit(1))"
CMD ["node", "server/dist/index.js"]
