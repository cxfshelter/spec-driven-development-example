import {createServer} from 'node:http';
import {open} from './db.js';
import {Invalid, createContact, getContact, listContacts, mergeContacts, updateContact} from './contacts.js';

const text = async req => { let body = ''; for await (const part of req) body += part; return body; };
const read = async req => { const body = await text(req); return body ? JSON.parse(body) : {}; };

// The names written in the outermost object of valid JSON, repeats included.
function names(json) {
  const found = [];
  let depth = 0;
  for (const [token, string, colon] of json.matchAll(/("[^"\\]*(?:\\.[^"\\]*)*")(\s*:)?|[{}[\]]/g)) {
    if (token === '{' || token === '[') depth++;
    else if (token === '}' || token === ']') depth--;
    else if (colon && depth === 1) found.push(JSON.parse(string));
  }
  return found;
}

// JSON.parse keeps the last of a repeated name, which would pick a contact for the caller.
async function readMerge(req) {
  const body = await text(req);
  let input;
  try { input = JSON.parse(body || '{}'); } catch { throw new Invalid('the body is not valid JSON'); }
  const written = names(body);
  if (['keep', 'merge'].some(name => written.indexOf(name) !== written.lastIndexOf(name))) {
    throw new Invalid('name one contact to keep and one to merge into it');
  }
  return input ?? {};
}

export function app(db) {
  return createServer(async (req, res) => {
    const send = (status, data) => { res.writeHead(status, {'content-type': 'application/json'}); res.end(JSON.stringify(data)); };
    const token = (req.headers.authorization ?? '').replace(/^Bearer /, '');
    const user = db.prepare('SELECT id, workspace, role FROM user WHERE token = ?').get(token);
    if (!user) return send(401, {error: 'unknown token'});
    const [, , id] = req.url.split('/');
    try {
      if (req.url === '/contacts' && req.method === 'GET') return send(200, listContacts(db, user));
      if (req.url === '/contacts' && req.method === 'POST') return send(201, createContact(db, user, await read(req)));
      if (req.url === '/contacts/merge' && req.method === 'POST') {
        const {keep, merge} = await readMerge(req);
        const c = mergeContacts(db, user, keep, merge);
        return c ? send(200, c) : send(404, {error: 'not found'});
      }
      if (id && req.method === 'GET') { const c = getContact(db, user, id); return c ? send(200, c) : send(404, {error: 'not found'}); }
      if (id && req.method === 'PATCH') { const c = updateContact(db, user, id, await read(req)); return c ? send(200, c) : send(404, {error: 'not found'}); }
      send(404, {error: 'not found'});
    } catch (e) { send(e instanceof Invalid ? 422 : 500, {error: e instanceof Invalid ? e.message : 'something went wrong'}); }
  });
}

if (process.argv[1] === import.meta.filename) app(open('rolodesk.sqlite')).listen(3000);
