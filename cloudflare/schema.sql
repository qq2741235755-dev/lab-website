-- Re-running this script does not reset published data or private messages.
CREATE TABLE IF NOT EXISTS records (
  collection TEXT NOT NULL CHECK (collection IN ('site','people','publications','news','plog','messages')),
  id TEXT NOT NULL,
  payload TEXT NOT NULL CHECK (json_valid(payload)),
  PRIMARY KEY (collection, id)
);
-- A deliberately emptied collection must not be re-populated on the next read.
CREATE TABLE IF NOT EXISTS initialized (collection TEXT PRIMARY KEY);
CREATE TABLE IF NOT EXISTS uploads (
  name TEXT PRIMARY KEY,
  mime TEXT NOT NULL,
  content BLOB NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (digest TEXT PRIMARY KEY, expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS session_expiry ON sessions(expires);
CREATE TABLE IF NOT EXISTS request_limits (
  client TEXT PRIMARY KEY,
  minute INTEGER NOT NULL,
  hits INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS request_minute ON request_limits(minute);
