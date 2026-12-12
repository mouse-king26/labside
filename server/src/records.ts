import type { FastifyInstance, preHandlerHookHandler } from 'fastify';
import type { Db } from './db.js';

const topics = ['/bci', '/world-model', '/embodied-ai', '/energy-storage'];
const fields = ['problem', 'user', 'solution', 'alternative', 'evidence', 'risk', 'test'];

function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function strings(value: unknown, limit: number) {
  return Array.isArray(value) && value.length <= limit && value.every(item => typeof item === 'string');
}

function validSnapshot(value: unknown) {
  if (!object(value)) return false;
  const { canvas, selectedCards, problemId, checkedPrompts, leaders } = value;
  return typeof problemId === 'string' && strings(selectedCards, 3) && strings(checkedPrompts, 5)
    && object(canvas) && fields.every(field => typeof canvas[field] === 'string')
    && object(leaders) && Object.values(leaders).every(name => typeof name === 'string');
}

export function registerRecords(app: FastifyInstance, db: Db, requireUser: preHandlerHookHandler) {
  const options = { preHandler: requireUser };
  const endpoint = '/api/me/workshops';
  app.get(endpoint, options, async request => {
    return db.prepare(`SELECT id, topic, created_at AS createdAt,
      json_extract(snapshot, '$.canvas.problem') AS problem
      FROM workshop_records WHERE username = ? ORDER BY id DESC`).all(request.user!.username);
  });
  app.get<{ Params: { id: string } }>(endpoint + '/:id', options, async (request, reply) => {
    const record = db.prepare('SELECT topic, snapshot FROM workshop_records WHERE username = ? AND id = ?')
      .get(request.user!.username, request.params.id) as {topic: string; snapshot: string} | undefined;
    if (!record) return reply.code(404).send({ error: '找不到这份记录' });
    return { topic: record.topic, snapshot: JSON.parse(record.snapshot) };
  });
  app.post(endpoint, options, async (request, reply) => {
    const body = request.body;
    if (!object(body) || typeof body.topic !== 'string' || !topics.includes(body.topic) || !validSnapshot(body.snapshot)) {
      return reply.code(400).send({ error: '记录格式有误' });
    }
    const owner = request.user!.username;
    if (body.username !== owner) return reply.code(409).send({ error: '登录账号已切换，请重新登录原账号' });
    const snapshot = JSON.stringify(body.snapshot);
    const last = db.prepare('SELECT id, snapshot FROM workshop_records WHERE username = ? AND topic = ? ORDER BY id DESC LIMIT 1')
      .get(owner, body.topic) as {id: number; snapshot: string} | undefined;
    if (last?.snapshot === snapshot) return { id: last.id };
    const result = db.prepare('INSERT INTO workshop_records(username, topic, snapshot, created_at) VALUES (?, ?, ?, ?)')
      .run(owner, body.topic, snapshot, new Date().toISOString());
    return { id: result.lastInsertRowid };
  });
}
