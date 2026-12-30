export class Invalid extends Error {}

const FIELDS = ['name', 'email', 'company', 'phone'];

export function createContact(db, user, input) {
  const name = String(input.name ?? '').trim();
  if (!name) throw new Invalid('name is required');
  const email = input.email ? String(input.email).trim() : null;
  if (email && !/^[^@\s]+@[^@\s]+$/.test(email)) throw new Invalid('email is not valid');
  const {lastInsertRowid} = db.prepare('INSERT INTO contact (workspace, name, email, company, phone, owner) VALUES (?, ?, ?, ?, ?, ?)')
    .run(user.workspace, name, email, input.company ?? null, input.phone ?? null, user.id);
  return getContact(db, user, lastInsertRowid);
}

export function getContact(db, user, id) {
  return db.prepare('SELECT * FROM contact WHERE id = ? AND workspace = ?').get(id, user.workspace) ?? null;
}

export function listContacts(db, user) {
  return db.prepare('SELECT * FROM contact WHERE workspace = ? ORDER BY name LIMIT 200').all(user.workspace);
}

// Missing, blank and only spaces. Anything else is a value, valid or not.
const isEmpty = value => /^ *$/.test(value ?? '');

// One id: a number, or text that is not blank. Nothing, a list or an object does not name a contact.
const isId = id => typeof id === 'number' || (typeof id === 'string' && id.trim() !== '');
// 5, "05" and "5.0" all find contact 5 in the database. The text comparison covers ids that are not numbers.
const sameId = (a, b) => String(a) === String(b) || Number(a) === Number(b);

// All or nothing. IMMEDIATE takes the write lock before the first read, so what was read cannot change underneath.
export function mergeContacts(db, user, keepId, mergeId) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const merged = merge(db, user, keepId, mergeId);
    db.exec('COMMIT');
    return merged;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

// Returns null if either contact is not found. The order of the refusals matters.
function merge(db, user, keepId, mergeId) {
  if (!isId(keepId) || !isId(mergeId)) throw new Invalid('name one contact to keep and one to merge into it');
  if (sameId(keepId, mergeId)) throw new Invalid('a contact cannot be merged with itself');
  const keep = getContact(db, user, keepId), other = getContact(db, user, mergeId);
  if (!keep || !other) return null;
  if (user.role !== 'admin' && (keep.owner !== user.id || other.owner !== user.id)) {
    throw new Invalid('only the owner of both contacts or an admin can merge them');
  }
  for (const field of FIELDS) {
    if (isEmpty(keep[field]) && !isEmpty(other[field])) db.prepare(`UPDATE contact SET ${field} = ? WHERE id = ?`).run(other[field], keep.id);
  }
  db.prepare('DELETE FROM contact WHERE id = ?').run(other.id);
  return getContact(db, user, keep.id);
}

export function updateContact(db, user, id, input) {
  const contact = getContact(db, user, id);
  if (!contact) return null;
  if (user.role !== 'admin' && contact.owner !== user.id) throw new Invalid('only the owner or an admin can change this contact');
  for (const field of FIELDS) if (field in input) db.prepare(`UPDATE contact SET ${field} = ? WHERE id = ?`).run(input[field], id);
  return getContact(db, user, id);
}
