import { registerRecords } from './records.js';
import fs from 'node:fs';
import Fastify, { type FastifyInstance, type FastifyReply, type FastifyRequest } from 'fastify';
import cookie from '@fastify/cookie';
import fastifyStatic from '@fastify/static';
import { config } from './config.js';
import type { Db } from './db.js';
import {
  createSession,
  deleteSession,
  findUser,
  hashPassword,
  userForToken,
  verifyPassword,
  type UserRow,
} from './auth.js';
import { grantGroups, xpFor } from './grants.js';
import { levelFor } from './levels.js';
import { isRoleKey } from './roles.js';

declare module 'fastify' {
  interface FastifyRequest {
    user?: UserRow;
  }
}

export interface AppOptions {
  db: Db;
  webDist?: string;
  secureCookies?: boolean;
  logger?: boolean;
}

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 200;

function fail(reply: FastifyReply, status: number, message: string) {
  return reply.code(status).send({ error: message });
}

function asObject(body: unknown): Record<string, unknown> {
  return body && typeof body === 'object' && !Array.isArray(body) ? (body as Record<string, unknown>) : {};
}

function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (!text || text.length > max) return null;
  return text;
}

export function buildApp(options: AppOptions): FastifyInstance {
  const { db, secureCookies = false } = options;
  const cookieName = config.sessionCookie;
  const app = Fastify({ logger: options.logger ?? false, bodyLimit: 64 * 1024 });

  app.register(cookie);

  app.addHook('onSend', async (request, reply) => {
    reply.header('X-Content-Type-Options', 'nosniff');
    reply.header('X-Frame-Options', 'DENY');
    reply.header('Referrer-Policy', 'same-origin');
    if (request.url.startsWith('/api/')) reply.header('Cache-Control', 'no-store');
  });

  function sessionUser(request: FastifyRequest): UserRow | undefined {
    const token = request.cookies[cookieName];
    if (!token) return undefined;
    return userForToken(db, token);
  }

  const requireUser = async (request: FastifyRequest, reply: FastifyReply) => {
    const user = sessionUser(request);
    if (!user) {
      await fail(reply, 401, '未登录');
      return;
    }
    request.user = user;
  };

  function startSession(reply: FastifyReply, username: string) {
    const token = createSession(db, username);
    reply.setCookie(cookieName, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: secureCookies,
      maxAge: config.sessionMaxAgeSeconds,
    });
  }

  app.post('/api/login', async (request, reply) => {
    const body = asObject(request.body);
    const username = cleanText(body.username, 64);
    const password = typeof body.password === 'string' ? body.password : '';

    if (!username || !password) return fail(reply, 400, '请输入用户名和密码');

    const user = findUser(db, username);
    if (!user) return fail(reply, 401, '用户名或密码错误');

    const ok = await verifyPassword(user.password_hash, password);
    if (!ok) return fail(reply, 401, '用户名或密码错误');

    startSession(reply, user.username);
    return { ok: true };
  });

  app.post('/api/logout', async (request, reply) => {
    const token = request.cookies[cookieName];
    if (token) deleteSession(db, token);
    reply.clearCookie(cookieName, { path: '/' });
    return { ok: true };
  });

  app.get('/api/me', { preHandler: requireUser }, async (request) => {
    const user = request.user!;
    const xp = xpFor(db, user.username);
    const progress = levelFor(xp);
    return {
      username: user.username,
      name: user.name,
      role: user.role,
      xp,
      level: {
        key: progress.level.key,
        label: progress.level.label,
        threshold: progress.level.threshold,
        description: progress.level.description,
      },
      nextLevel: progress.next ? { label: progress.next.label, threshold: progress.next.threshold } : null,
      remaining: progress.remaining,
      ratio: Math.round(progress.ratio * 1000) / 1000,
    };
  });

  app.patch('/api/me', { preHandler: requireUser }, async (request, reply) => {
    const current = request.user!;
    const body = asObject(request.body);

    const sets: string[] = [];
    const values: unknown[] = [];

    if (body.name !== undefined) {
      const name = cleanText(body.name, 64);
      if (!name) return fail(reply, 400, '姓名不能为空，且不超过 64 个字符');
      sets.push('name = ?');
      values.push(name);
    }

    if (body.role !== undefined) {
      if (body.role === null || body.role === '') {
        sets.push('role = NULL');
      } else if (isRoleKey(body.role)) {
        sets.push('role = ?');
        values.push(body.role);
      } else {
        return fail(reply, 400, '未知的角色');
      }
    }

    const changingPassword = body.newPassword !== undefined;
    if (changingPassword) {
      const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
      const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
      if (newPassword.length < MIN_PASSWORD_LENGTH || newPassword.length > MAX_PASSWORD_LENGTH) {
        return fail(reply, 400, `新密码至少 ${MIN_PASSWORD_LENGTH} 位`);
      }
      if (!currentPassword) return fail(reply, 400, '请输入当前密码');
      const fresh = findUser(db, current.username);
      if (!fresh || !(await verifyPassword(fresh.password_hash, currentPassword))) {
        return fail(reply, 403, '当前密码不正确');
      }
      sets.push('password_hash = ?');
      values.push(await hashPassword(newPassword));
    }

    if (sets.length === 0) return fail(reply, 400, '没有需要更新的内容');

    const newToken = db.transaction(() => {
      values.push(current.username);
      db.prepare(`UPDATE users SET ${sets.join(', ')} WHERE username = ?`).run(...values);
      if (!changingPassword) return undefined;
      db.prepare('DELETE FROM sessions WHERE username = ?').run(current.username);
      return createSession(db, current.username);
    })();

    if (newToken) {
      reply.setCookie(cookieName, newToken, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: secureCookies,
        maxAge: config.sessionMaxAgeSeconds,
      });
    }

    return { ok: true };
  });

  app.get('/api/me/grants', { preHandler: requireUser }, async (request) => {
    const user = request.user!;
    return {
      total: xpFor(db, user.username),
      groups: grantGroups(db, user.username),
    };
  });

  registerRecords(app, db, requireUser);

  if (options.webDist && fs.existsSync(options.webDist)) {
    app.register(fastifyStatic, { root: options.webDist, index: ['index.html'] });

    app.addHook('onSend', async (_request, reply) => {
      reply.header(
        'Content-Security-Policy',
        "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'",
      );
    });

    app.setNotFoundHandler((request, reply) => {
      const wantsHtml = request.headers.accept?.includes('text/html') ?? false;
      if (request.method === 'GET' && wantsHtml && !request.url.startsWith('/api/')) {
        return reply.sendFile('index.html');
      }
      return reply.code(404).send({ error: 'Not Found' });
    });
  }

  return app;
}
