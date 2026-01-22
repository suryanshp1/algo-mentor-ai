import initSqlJs, { Database } from 'sql.js';
import config from './env.config.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let db: Database;
let SQL: any;

export async function initDatabase() {
  // Initialize SQL.js
  SQL = await initSqlJs({
    // You can specify locateFile to load from CDN or local path
  });

  // Ensure data directory exists
  const dbPath = config.DATABASE_PATH;
  const dbDir = dirname(dbPath);

  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  // Load existing database or create new one
  try {
    if (fs.existsSync(dbPath)) {
      const buffer = fs.readFileSync(dbPath);
      db = new SQL.Database(buffer);
      console.log('✅ Loaded existing database from:', dbPath);
    } else {
      db = new SQL.Database();
      console.log('✅ Created new database');
    }
  } catch (error) {
    db = new SQL.Database();
    console.log('✅ Created new database');
  }

  // Create tables
  createTables();
  saveDatabase();

  console.log('✅ Database initialized at:', dbPath);

  return db;
}

function createTables() {
  const schema = `
    -- Problems table
    CREATE TABLE IF NOT EXISTS problems (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      difficulty TEXT NOT NULL CHECK(difficulty IN ('Easy', 'Medium', 'Hard')),
      pattern TEXT NOT NULL,
      description TEXT NOT NULL,
      constraints TEXT,
      examples TEXT,
      hints TEXT,
      tags TEXT,
      time_complexity TEXT,
      space_complexity TEXT,
      created_at INTEGER DEFAULT (unixepoch()),
      updated_at INTEGER DEFAULT (unixepoch())
    );

    -- Patterns table
    CREATE TABLE IF NOT EXISTS patterns (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      description TEXT,
      key_concepts TEXT,
      problem_count INTEGER DEFAULT 0,
      created_at INTEGER DEFAULT (unixepoch())
    );

    -- Solutions cache table
    CREATE TABLE IF NOT EXISTS solutions (
      id TEXT PRIMARY KEY,
      problem_id TEXT NOT NULL,
      language TEXT NOT NULL,
      approach TEXT NOT NULL,
      code TEXT NOT NULL,
      explanation TEXT,
      time_complexity TEXT,
      space_complexity TEXT,
      visualization TEXT,
      created_at INTEGER DEFAULT (unixepoch()),
      FOREIGN KEY (problem_id) REFERENCES problems(id)
    );

    -- Chat history table
    CREATE TABLE IF NOT EXISTS chat_history (
      id TEXT PRIMARY KEY,
      problem_id TEXT,
      user_message TEXT NOT NULL,
      ai_response TEXT NOT NULL,
      timestamp INTEGER DEFAULT (unixepoch()),
      FOREIGN KEY (problem_id) REFERENCES problems(id)
    );

    -- Create indexes
    CREATE INDEX IF NOT EXISTS idx_problems_pattern ON problems(pattern);
    CREATE INDEX IF NOT EXISTS idx_problems_difficulty ON problems(difficulty);
    CREATE INDEX IF NOT EXISTS idx_solutions_problem ON solutions(problem_id);
    CREATE INDEX IF NOT EXISTS idx_chat_problem ON chat_history(problem_id);
  `;

  db.exec(schema);
}

export function getDatabase(): Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

export function saveDatabase() {
  if (!db) return;

  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(config.DATABASE_PATH, buffer);
}

export function closeDatabase() {
  if (db) {
    saveDatabase();
    db.close();
    console.log('✅ Database connection closed');
  }
}

// Helper to run queries with sql.js
export function prepare(query: string) {
  return {
    run: (...params: any[]) => {
      db.run(query, params);
      saveDatabase();
    },
    get: (...params: any[]) => {
      const stmt = db.prepare(query);
      stmt.bind(params);
      const result = stmt.step() ? stmt.getAsObject() : null;
      stmt.free();
      return result;
    },
    all: (...params: any[]) => {
      const stmt = db.prepare(query);
      stmt.bind(params);
      const results = [];
      while (stmt.step()) {
        results.push(stmt.getAsObject());
      }
      stmt.free();
      return results;
    },
  };
}
