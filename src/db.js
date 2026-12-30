import {DatabaseSync} from 'node:sqlite';

// AUTOINCREMENT: the id of a deleted contact is never given to a new one.
const CONTACT = `(
  id INTEGER PRIMARY KEY AUTOINCREMENT, workspace INTEGER NOT NULL, name TEXT NOT NULL, email TEXT, company TEXT, phone TEXT,
  owner INTEGER NOT NULL, created TEXT NOT NULL DEFAULT (datetime('now')))`;
const COLUMNS = 'id, workspace, name, email, company, phone, owner, created';

export function open(path = ':memory:') {
  const db = new DatabaseSync(path);
  // Without this, deleted and replaced values stay readable in the file.
  db.exec('PRAGMA secure_delete = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS user (id INTEGER PRIMARY KEY, workspace INTEGER NOT NULL, token TEXT UNIQUE NOT NULL, role TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS contact ${CONTACT};
  `);
  stopReusingIds(db);
  db.exec('CREATE INDEX IF NOT EXISTS contact_workspace ON contact (workspace, name)');
  return db;
}

// Databases made before AUTOINCREMENT need the table rebuilt. All or nothing.
function stopReusingIds(db) {
  const outdated = () => !db.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'contact'").get().sql.includes('AUTOINCREMENT');
  if (!outdated()) return;
  db.exec('BEGIN IMMEDIATE');
  try {
    if (outdated()) db.exec(`
      CREATE TABLE contact_new ${CONTACT};
      INSERT INTO contact_new (${COLUMNS}) SELECT ${COLUMNS} FROM contact;
      DROP TABLE contact;
      ALTER TABLE contact_new RENAME TO contact;
    `);
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}
