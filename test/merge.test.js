import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {open} from '../src/db.js';
import {Invalid, createContact, getContact, listContacts, mergeContacts, updateContact} from '../src/contacts.js';

const admin = {id: 1, workspace: 1, role: 'admin'}, member = {id: 2, workspace: 1, role: 'member'};

// Two records for one person, with different values, owners and created dates.
function pair(db) {
  const add = (user, input, created) => {
    const {id} = createContact(db, user, input);
    db.prepare('UPDATE contact SET created = ? WHERE id = ?').run(created, id);
    return getContact(db, admin, id);
  };
  return {
    older: add(admin, {name: 'Ida Berg', email: 'ida@old.example', company: 'Oldco', phone: '555-0101'}, '2020-01-02 03:04:05'),
    newer: add(member, {name: 'Ida B. Berg', email: 'ida@new.example', company: 'Newco', phone: '555-0202'}, '2024-05-06 07:08:09'),
  };
}

for (const [choice, lost] of [['older', 'newer'], ['newer', 'older']]) {
  test(`merging keeps the ${choice} contact with its values, owner and created date`, () => {
    const db = open(), contacts = pair(db), keep = contacts[choice], other = contacts[lost];
    assert.deepEqual(mergeContacts(db, admin, keep.id, other.id), keep);
    assert.deepEqual(listContacts(db, admin), [keep]); // the person shows once
    assert.equal(getContact(db, admin, other.id), null);
  });
}

test('an invalid email on the kept contact stays', () => {
  const db = open(), {older, newer} = pair(db);
  db.prepare("UPDATE contact SET email = 'not an email' WHERE id = ?").run(older.id);
  assert.equal(mergeContacts(db, admin, older.id, newer.id).email, 'not an email');
});

for (const [state, empty] of [['missing', null], ['blank', ''], ['only spaces', '   ']]) {
  test(`a kept field that is ${state} is filled from the other contact`, () => {
    for (const field of ['name', 'email', 'company', 'phone']) {
      const db = open(), {older, newer} = pair(db);
      // Set directly: creating a contact refuses an empty name and stores an empty email as missing.
      if (field !== 'name' || empty !== null) db.prepare(`UPDATE contact SET ${field} = ? WHERE id = ?`).run(empty, older.id);
      else continue; // the table does not allow a missing name
      // Spread both: the database's rows have no prototype, and a strict comparison would notice.
      assert.deepEqual({...mergeContacts(db, admin, older.id, newer.id)}, {...older, [field]: newer[field]});
    }
  });
}

test('after a merge no query finds the other record or its values', () => {
  const db = open(), {older, newer} = pair(db);
  const lost = [newer.name, newer.email, newer.company, newer.phone];
  const found = () => {
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all();
    const stored = tables.flatMap(({name}) => db.prepare(`SELECT * FROM "${name}"`).all()).flatMap(Object.values);
    return lost.filter(value => stored.includes(value));
  };
  assert.deepEqual(found(), lost); // the search can find them before the merge
  mergeContacts(db, admin, older.id, newer.id);
  assert.deepEqual(found(), []);
  assert.equal(db.prepare('SELECT 1 FROM contact WHERE id = ?').get(newer.id), undefined);
});

// Guards secure_delete. The spec allows leftover bytes, so this is not a promise for every file layout.
test('a simple merge leaves none of the other values in the database file', t => {
  const dir = mkdtempSync(join(tmpdir(), 'rolodesk-'));
  t.after(() => rmSync(dir, {recursive: true}));
  const path = join(dir, 'merge.sqlite'), db = open(path);
  // Enough contacts to fill many pages. On a tiny file the freed space gets reused and hides a leftover.
  const fill = () => { for (let i = 0; i < 300; i++) createContact(db, admin, {name: `Contact ${i}`, phone: `phone-${i}`}); };
  fill();
  const {older, newer} = pair(db);
  fill();
  const lost = [newer.name, newer.email, newer.company, newer.phone];
  const inFile = () => { const file = readFileSync(path, 'latin1'); return lost.filter(value => file.includes(value)); };
  assert.deepEqual(inFile(), lost); // the search can find them before the merge
  mergeContacts(db, admin, older.id, newer.id);
  db.close();
  assert.deepEqual(inFile(), []);
});

const colleague = {id: 3, workspace: 1, role: 'member'}, outsider = {id: 4, workspace: 2, role: 'admin'};

// The member owns two contacts, a colleague one, and another workspace one. The first has no
// phone, so a merge that gets as far as filling fields shows up as a change.
function team() {
  const db = open();
  const add = (user, input) => createContact(db, user, input).id;
  const mine = add(member, {name: 'Ida Berg'});
  const alsoMine = add(member, {name: 'Ida B. Berg', phone: '555-0202'});
  const theirs = add(colleague, {name: 'I. Berg', phone: '555-0303'});
  const foreign = add(outsider, {name: 'Ida Berg', phone: '555-0404'});
  const all = () => db.prepare('SELECT * FROM contact ORDER BY id').all();
  return {db, all, mine, alsoMine, theirs, foreign, missing: 999};
}

test('an admin merges two contacts owned by two other users', () => {
  const {db, mine, theirs} = team();
  assert.equal(mergeContacts(db, admin, mine, theirs).phone, '555-0303');
  assert.equal(getContact(db, admin, theirs), null);
});

test('a member merges two contacts they own', () => {
  const {db, mine, alsoMine} = team();
  assert.equal(mergeContacts(db, member, mine, alsoMine).phone, '555-0202');
  assert.equal(getContact(db, member, alsoMine), null);
});

// Each case gives the ids to keep and to merge. Every refusal must leave all contacts as they were.
function refused(title, user, cases, check) {
  test(title, () => {
    const contacts = team(), before = contacts.all();
    for (const [keep, merge] of cases(contacts)) {
      check(() => mergeContacts(contacts.db, user, keep, merge), `keep ${JSON.stringify(keep)}, merge ${JSON.stringify(merge)}`);
    }
    assert.deepEqual(contacts.all(), before);
  });
}
const invalid = (run, label) => assert.throws(run, Invalid, label);
const notFound = (run, label) => assert.equal(run(), null, label);

refused('a member is refused when they own only one of the two', member,
  ({mine, theirs}) => [[mine, theirs], [theirs, mine]], invalid);
refused('a member is refused when they own neither', {id: 5, workspace: 1, role: 'member'},
  ({mine, theirs}) => [[mine, theirs]], invalid);
refused('a missing id is not found', admin,
  ({mine, missing}) => [[mine, missing], [missing, mine], [missing, missing + 1], [mine, 'abc']], notFound);
refused("another workspace's id is answered like a missing id", admin,
  ({mine, foreign}) => [[mine, foreign], [foreign, mine]], notFound);
refused('a contact cannot be merged with itself, however its id is written', admin,
  ({mine}) => [[mine, mine], [mine, `0${mine}`], [`0${mine}`, mine], [String(mine), `${mine}.0`], [mine, ` ${mine} `]], invalid);
refused('a request must name exactly one contact to keep and one to merge', admin,
  ({mine, alsoMine, theirs}) => [undefined, null, '', '  ', true, {}, [], [alsoMine], [alsoMine, theirs]]
    .flatMap(bad => [[mine, bad], [bad, mine]]), invalid);
refused('a bad request or a merge with itself answers before not found', member,
  ({missing}) => [[missing, missing], [missing, `0${missing}`], ['abc', 'abc'], [missing, undefined], [undefined, missing]], invalid);
refused('not found answers before not allowed', member,
  ({theirs, missing}) => [[theirs, missing], [missing, theirs]], notFound);

test('a merge that fails at the delete leaves both contacts unchanged', () => {
  const {db, all, mine, theirs} = team(), before = all();
  // Fails the delete only once the kept contact has its new phone.
  db.exec(`CREATE TRIGGER fail_delete BEFORE DELETE ON contact
    WHEN (SELECT phone FROM contact WHERE id = ${mine}) IS NOT NULL
    BEGIN SELECT RAISE(ABORT, 'forced failure'); END`);
  assert.throws(() => mergeContacts(db, admin, mine, theirs), /forced failure/);
  assert.deepEqual(all(), before);
  db.exec('DROP TRIGGER fail_delete');
  assert.equal(mergeContacts(db, admin, mine, theirs).phone, '555-0303'); // nothing is left open
});

test('a merge uses the latest edits, and the kept contact still wins', () => {
  const {db, mine, theirs} = team();
  updateContact(db, admin, mine, {phone: '555-1111'});
  updateContact(db, admin, theirs, {phone: '555-2222'});
  assert.equal(mergeContacts(db, admin, mine, theirs).phone, '555-1111');
});

test('no other connection can save an edit while a merge reads and writes', t => {
  const dir = mkdtempSync(join(tmpdir(), 'rolodesk-'));
  t.after(() => rmSync(dir, {recursive: true}));
  const path = join(dir, 'merge.sqlite'), db = open(path), other = open(path);
  const {older, newer} = pair(db);
  // Try an edit from the other connection ahead of every statement the merge prepares, reads first.
  const prepare = db.prepare.bind(db);
  let tried = 0;
  t.mock.method(db, 'prepare', sql => {
    tried++;
    assert.throws(() => other.exec(`UPDATE contact SET phone = '555-9999' WHERE id = ${older.id}`), /locked/, sql);
    return prepare(sql);
  });
  assert.equal(mergeContacts(db, admin, older.id, newer.id).phone, older.phone);
  assert.ok(tried > 0);
});
