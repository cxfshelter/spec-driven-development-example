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

export function mergeContacts(db, user, keepId, mergeId) {
  const keep = getContact(db, user, keepId), other = getContact(db, user, mergeId);
  if (keep && other) {
    for (const field of FIELDS) {
      if (isEmpty(keep[field]) && !isEmpty(other[field])) db.prepare(`UPDATE contact SET ${field} = ? WHERE id = ?`).run(other[field], keep.id);
    }
  }
  db.prepare('DELETE FROM contact WHERE id = ? AND workspace = ?').run(mergeId, user.workspace);
  return getContact(db, user, keepId);
}

export function updateContact(db, user, id, input) {
  const contact = getContact(db, user, id);
  if (!contact) return null;
  if (user.role !== 'admin' && contact.owner !== user.id) throw new Invalid('only the owner or an admin can change this contact');
  for (const field of FIELDS) if (field in input) db.prepare(`UPDATE contact SET ${field} = ? WHERE id = ?`).run(input[field], id);
  return getContact(db, user, id);
}
