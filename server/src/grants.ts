import type { Db } from './db.js';

export interface GrantGroup {
  activityId: number;
  title: string;
  createdAt: string;
  grants: { reason: string; xp: number }[];
}

export function xpFor(db: Db, username: string): number {
  const row = db
    .prepare('SELECT COALESCE(SUM(xp), 0) AS xp FROM grants WHERE username = ? AND revoked_at IS NULL')
    .get(username) as { xp: number };
  return row.xp;
}

export function grantGroups(db: Db, username: string): GrantGroup[] {
  const rows = db
    .prepare(
      `SELECT a.id AS activityId, a.title AS title, a.created_at AS createdAt,
              g.reason AS reason, g.xp AS xp
       FROM grants g
       JOIN activities a ON a.id = g.activity_id
       WHERE g.username = ? AND g.revoked_at IS NULL
       ORDER BY a.created_at DESC, a.id DESC, g.id ASC`,
    )
    .all(username) as { activityId: number; title: string; createdAt: string; reason: string; xp: number }[];

  const groups: GrantGroup[] = [];
  for (const row of rows) {
    let group = groups[groups.length - 1];
    if (!group || group.activityId !== row.activityId) {
      group = { activityId: row.activityId, title: row.title, createdAt: row.createdAt, grants: [] };
      groups.push(group);
    }
    group.grants.push({ reason: row.reason, xp: row.xp });
  }
  return groups;
}
