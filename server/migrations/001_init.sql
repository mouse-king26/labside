CREATE TABLE users (
  username TEXT COLLATE NOCASE PRIMARY KEY,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE sessions (
  token TEXT PRIMARY KEY,
  username TEXT NOT NULL COLLATE NOCASE REFERENCES users(username) ON DELETE CASCADE,
  created_at TEXT NOT NULL
);

CREATE INDEX sessions_username ON sessions(username);

CREATE TABLE activities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX activities_created_at ON activities(created_at);

CREATE TABLE grants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  activity_id INTEGER NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
  username TEXT NOT NULL COLLATE NOCASE REFERENCES users(username),
  reason TEXT NOT NULL,
  xp INTEGER NOT NULL CHECK (xp > 0),
  created_at TEXT NOT NULL,
  revoked_at TEXT
);

CREATE INDEX grants_username ON grants(username);
CREATE INDEX grants_activity ON grants(activity_id);
