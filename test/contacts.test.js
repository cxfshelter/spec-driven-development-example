import test from 'node:test';
import assert from 'node:assert/strict';
import {open} from '../src/db.js';
import {Invalid, createContact, listContacts, updateContact} from '../src/contacts.js';

const admin = {id: 1, workspace: 1, role: 'admin'}, member = {id: 2, workspace: 1, role: 'member'};

test('a contact needs a name', () => {
  assert.throws(() => createContact(open(), member, {email: 'a@example.com'}), Invalid);
});

test('a member cannot change a contact someone else owns', () => {
  const db = open(), contact = createContact(db, admin, {name: 'Ida'});
  assert.throws(() => updateContact(db, member, contact.id, {name: 'Eda'}), Invalid);
});

test('a workspace sees only its own contacts', () => {
  const db = open(); createContact(db, admin, {name: 'Ida'});
  assert.equal(listContacts(db, {id: 3, workspace: 2, role: 'admin'}).length, 0);
});
