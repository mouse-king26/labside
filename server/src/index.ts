import { config } from './config.js';
import { getDb } from './db.js';
import { buildApp } from './app.js';

const db = getDb();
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
