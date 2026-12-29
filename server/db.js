import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'

const dbPath = fileURLToPath(new URL('./data.db', import.meta.url))
const db = new DatabaseSync(dbPath)

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS assessments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('before', 'after')),
    skill TEXT NOT NULL CHECK (skill IN ('Focus', 'Patience', 'Memory', 'Flexibility')),
    answers TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, type),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS game_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    game TEXT NOT NULL,
    accuracy REAL NOT NULL,
    best_level INTEGER NOT NULL,
    duration_sec INTEGER NOT NULL,
    pauses INTEGER NOT NULL DEFAULT 0,
    mood TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`)

const assessmentTable = db
  .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'assessments'")
  .get()
if (!assessmentTable.sql.includes("'Flexibility'")) {
  db.exec(`
    BEGIN;
    ALTER TABLE assessments RENAME TO assessments_old;
    CREATE TABLE assessments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('before', 'after')),
      skill TEXT NOT NULL CHECK (skill IN ('Focus', 'Patience', 'Memory', 'Flexibility')),
      answers TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (user_id, type),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    INSERT INTO assessments (id, user_id, type, skill, answers, created_at)
    SELECT id, user_id, type, skill, answers, created_at FROM assessments_old;
    DROP TABLE assessments_old;
    COMMIT;
  `)
}

// Keep existing databases and data: add the optional reflection column if missing.
const sessionColumns = db.prepare('PRAGMA table_info(game_sessions)').all()
if (!sessionColumns.some((column) => column.name === 'mood')) {
  db.exec('ALTER TABLE game_sessions ADD COLUMN mood TEXT')
}

export default db
