import path from 'node:path';
import { provision } from './provision.js';
import { config } from './config.js';
import { getDb } from './db.js';
import { buildApp } from './app.js';

const db = getDb();
try {
  const count = provision(db, path.join(path.dirname(config.dbPath), 'members.json'));
  if (count) console.log('Added accounts:', count);
} catch {
  console.error('Member import failed. Check private members.json and volume permissions.');
}
const app = buildApp({
  db,
  webDist: config.webDist,
  secureCookies: config.secureCookies,
  logger: true,
});

async function shutdown(signal: string) {
  app.log.info(`${signal} received, shutting down`);
  await app.close();
  db.close();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

try {
  await app.listen({ host: config.host, port: config.port });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
