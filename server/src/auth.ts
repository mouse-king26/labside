import crypto from 'node:crypto';
import { hash as argonHash, verify as argonVerify } from '@node-rs/argon2';
import type { Db } from './db.js';

export interface UserRow {
  username: string;
  name: string;
  password_hash: string;
  role: string | null;
  created_at: string;
}

export function hashPassword(password: string): Promise<string> {
  return argonHash(password);
}

export function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  return argonVerify(passwordHash, password);
}

export function findUser(db: Db, username: string): UserRow | undefined {
  return db.prepare('SELECT * FROM users WHERE username = ?').get(username) as UserRow | undefined;
}

export function createSession(db: Db, username: string): string {
  const token = crypto.randomBytes(32).toString('base64url');
  db.prepare('INSERT INTO sessions (token, username, created_at) VALUES (?, ?, ?)').run(
    token,
    username,
    new Date().toISOString(),
  );
  return token;
}

export function deleteSession(db: Db, token: string): void {
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

export function userForToken(db: Db, token: string): UserRow | undefined {
  return db
    .prepare(
      `SELECT u.* FROM sessions s
       JOIN users u ON u.username = s.username
       WHERE s.token = ?`,
    )
    .get(token) as UserRow | undefined;
}
