import {DatabaseSync} from 'node:sqlite';

export function open(path = ':memory:') {
  const db = new DatabaseSync(path);
  db.exec(`
    CREATE TABLE IF NOT EXISTS user (id INTEGER PRIMARY KEY, workspace INTEGER NOT NULL, token TEXT UNIQUE NOT NULL, role TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS contact (
      id INTEGER PRIMARY KEY, workspace INTEGER NOT NULL, name TEXT NOT NULL, email TEXT, company TEXT, phone TEXT,
      owner INTEGER NOT NULL, created TEXT NOT NULL DEFAULT (datetime('now')));
    CREATE INDEX IF NOT EXISTS contact_workspace ON contact (workspace, name);
  `);
  return db;
}
