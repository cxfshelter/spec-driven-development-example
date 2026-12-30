# Rolodesk

A small CRM for sales teams. About 400 business customers.

- Node.js 24, no framework, no build step. SQLite through `node:sqlite`.
- `src/server.js` answers HTTP, `src/contacts.js` holds the rules, `src/db.js` opens the database.
- Requests carry `Authorization: Bearer <token>`. Each token belongs to one user, each user to one workspace.
- A user is an `admin` or a `member`.
- Run the tests with `node --test`.
