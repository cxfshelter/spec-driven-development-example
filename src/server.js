import {createServer} from 'node:http';
import {open} from './db.js';
import {Invalid, createContact, getContact, listContacts, updateContact} from './contacts.js';

const read = async req => { let body = ''; for await (const part of req) body += part; return body ? JSON.parse(body) : {}; };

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
      if (id && req.method === 'GET') { const c = getContact(db, user, id); return c ? send(200, c) : send(404, {error: 'not found'}); }
      if (id && req.method === 'PATCH') { const c = updateContact(db, user, id, await read(req)); return c ? send(200, c) : send(404, {error: 'not found'}); }
      send(404, {error: 'not found'});
    } catch (e) { send(e instanceof Invalid ? 422 : 500, {error: e instanceof Invalid ? e.message : 'something went wrong'}); }
  });
}

if (process.argv[1] === import.meta.filename) app(open('rolodesk.sqlite')).listen(3000);
