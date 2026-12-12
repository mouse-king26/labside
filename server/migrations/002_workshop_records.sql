CREATE TABLE workshop_records (
  id INTEGER PRIMARY KEY,
  username TEXT NOT NULL COLLATE NOCASE REFERENCES users(username) ON DELETE CASCADE,
  topic TEXT NOT NULL,
  snapshot TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX workshop_records_owner ON workshop_records(username, topic, id DESC);
