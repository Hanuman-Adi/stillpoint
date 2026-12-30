import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'

const dbPath = fileURLToPath(new URL('./data.db', import.meta.url))
const db = new DatabaseSync(dbPath)

// Required so ON DELETE CASCADE is enforced on this connection.
db.exec('PRAGMA foreign_keys = ON;')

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
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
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
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`)

const assessmentTable = db
  .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'assessments'")
  .get()
if (!assessmentTable.sql.includes("'Flexibility'")) {
  db.exec('PRAGMA foreign_keys = OFF;')
  try {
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
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
      INSERT INTO assessments (id, user_id, type, skill, answers, created_at)
      SELECT id, user_id, type, skill, answers, created_at FROM assessments_old;
      DROP TABLE assessments_old;
      COMMIT;
    `)
  } catch (error) {
    try {
      db.exec('ROLLBACK;')
    } catch {
      // ignore rollback errors
    }
    throw error
  } finally {
    db.exec('PRAGMA foreign_keys = ON;')
  }
}

// Keep existing databases and data: add the optional reflection column if missing.
const sessionColumns = db.prepare('PRAGMA table_info(game_sessions)').all()
if (!sessionColumns.some((column) => column.name === 'mood')) {
  db.exec('ALTER TABLE game_sessions ADD COLUMN mood TEXT')
}

// Remove only rows whose user no longer exists. Existing users' rows are kept.
db.exec(`
  DELETE FROM game_sessions
  WHERE user_id NOT IN (SELECT id FROM users);
  DELETE FROM assessments
  WHERE user_id NOT IN (SELECT id FROM users);
`)

// Older databases were created without ON DELETE CASCADE. Rebuild those child
// tables in place while preserving every existing valid row.
const CASCADE_TABLES = [
  {
    name: 'assessments',
    columns: 'id, user_id, type, skill, answers, created_at',
    create: `
      CREATE TABLE assessments_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        type TEXT NOT NULL CHECK (type IN ('before', 'after')),
        skill TEXT NOT NULL CHECK (skill IN ('Focus', 'Patience', 'Memory', 'Flexibility')),
        answers TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE (user_id, type),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `,
  },
  {
    name: 'game_sessions',
    columns: 'id, user_id, game, accuracy, best_level, duration_sec, pauses, mood, created_at',
    create: `
      CREATE TABLE game_sessions_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        game TEXT NOT NULL,
        accuracy REAL NOT NULL,
        best_level INTEGER NOT NULL,
        duration_sec INTEGER NOT NULL,
        pauses INTEGER NOT NULL DEFAULT 0,
        mood TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `,
  },
]

const tablesNeedingCascade = CASCADE_TABLES.filter(({ name }) => {
  const row = db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = ?")
    .get(name)
  return !row?.sql?.includes('ON DELETE CASCADE')
})

if (tablesNeedingCascade.length > 0) {
  db.exec('PRAGMA foreign_keys = OFF;')
  try {
    db.exec('BEGIN;')
    for (const table of tablesNeedingCascade) {
      db.exec(`
        ${table.create}
        INSERT INTO ${table.name}_new (${table.columns})
        SELECT ${table.columns} FROM ${table.name};
        DROP TABLE ${table.name};
        ALTER TABLE ${table.name}_new RENAME TO ${table.name};
      `)
    }
    db.exec('COMMIT;')
  } catch (error) {
    try {
      db.exec('ROLLBACK;')
    } catch {
      // ignore rollback errors
    }
    throw error
  } finally {
    db.exec('PRAGMA foreign_keys = ON;')
  }
}

export default db
