import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {open} from '../src/db.js';
import {createContact} from '../src/contacts.js';

const admin = {id: 1, workspace: 1, role: 'admin'};
const remove = (db, id) => db.prepare('DELETE FROM contact WHERE id = ?').run(id);
const all = db => db.prepare('SELECT * FROM contact ORDER BY id').all();

// A database file as it was before ids stopped being reused. The ids have a gap on purpose.
function oldDatabase(t) {
  const dir = mkdtempSync(join(tmpdir(), 'rolodesk-'));
  t.after(() => rmSync(dir, {recursive: true}));
  const path = join(dir, 'old.sqlite'), db = new DatabaseSync(path);
  db.exec(`
    CREATE TABLE user (id INTEGER PRIMARY KEY, workspace INTEGER NOT NULL, token TEXT UNIQUE NOT NULL, role TEXT NOT NULL);
    CREATE TABLE contact (
      id INTEGER PRIMARY KEY, workspace INTEGER NOT NULL, name TEXT NOT NULL, email TEXT, company TEXT, phone TEXT,
      owner INTEGER NOT NULL, created TEXT NOT NULL DEFAULT (datetime('now')));
    CREATE INDEX contact_workspace ON contact (workspace, name);
    INSERT INTO contact VALUES (3, 1, 'Ida', 'ida@example.com', 'Acme', '555-0103', 1, '2020-01-02 03:04:05');
    INSERT INTO contact VALUES (7, 2, 'Eda', NULL, NULL, '', 9, '2021-06-07 08:09:10');
  `);
  const contacts = all(db);
  db.close();
  return {path, contacts};
}

test('a new contact does not get the id of a deleted one', () => {
  const db = open();
  createContact(db, admin, {name: 'Ida'});
  const newest = createContact(db, admin, {name: 'Eda'});
  remove(db, newest.id);
  assert.ok(createContact(db, admin, {name: 'Ada'}).id > newest.id);
});

test('a database with the old table layout keeps every contact with the same id and values', t => {
  const {path, contacts} = oldDatabase(t);
  open(path).close();
  const db = open(path); // a second start must change nothing
  assert.deepEqual(all(db), contacts);
  assert.ok(db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'index' AND name = 'contact_workspace'").get());
});

test('a database with the old table layout does not reuse ids either', t => {
  const {path} = oldDatabase(t);
  const db = open(path);
  remove(db, 7);
  assert.ok(createContact(db, admin, {name: 'Ada'}).id > 7);
});

test('changing the table layout leaves no second copy of a contact in the database file', t => {
  const {path} = oldDatabase(t);
  // Enough contacts to fill many pages. On a tiny file the freed pages get reused and hide a leftover.
  const old = new DatabaseSync(path);
  const add = old.prepare('INSERT INTO contact (workspace, name, phone, owner) VALUES (1, ?, ?, 1)');
  for (let i = 1000; i < 1500; i++) add.run(`Contact ${i}`, `phone-${i}`);
  old.close();
  open(path).close();
  const file = readFileSync(path, 'latin1');
  for (let i = 1000; i < 1500; i++) assert.equal(file.split(`phone-${i}`).length - 1, 1, `copies of phone-${i}`);
});
