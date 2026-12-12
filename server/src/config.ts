import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

/** `server/` regardless of whether we run from `src/` or `dist/`. */
export const serverRoot = path.resolve(here, '..');
export const projectRoot = path.resolve(serverRoot, '..');

function env(name: string): string | undefined {
  const value = process.env[name];
  return value === undefined || value === '' ? undefined : value;
}

export const config = {
  host: env('HOST') ?? (path.basename(here) === 'src' ? '127.0.0.1' : '0.0.0.0'),
  port: Number(env('PORT') ?? 3000),
  dbPath: env('LABSIDE_DB') ?? path.join(projectRoot, 'data', 'labside.db'),
  migrationsDir: path.join(serverRoot, 'migrations'),
  webDist: env('LABSIDE_WEB') ?? path.join(projectRoot, 'web', 'dist'),
  secureCookies: env('LABSIDE_SECURE_COOKIES') === '1',
  sessionCookie: 'labside_session',
  sessionMaxAgeSeconds: 60 * 60 * 24 * 3650,
};
