CREATE TABLE IF NOT EXISTS sessions (
  session_id TEXT PRIMARY KEY,
  player_name TEXT NOT NULL,
  created_at TEXT NOT NULL,
  submitted_at TEXT
);

CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL UNIQUE,
  player_name TEXT NOT NULL,
  score INTEGER NOT NULL,
  survival_seconds REAL NOT NULL,
  enemies_defeated INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_scores_rank
  ON scores (score DESC, survival_seconds DESC, enemies_defeated DESC, created_at ASC);

