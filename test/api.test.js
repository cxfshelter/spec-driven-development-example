import test from 'node:test';
import assert from 'node:assert/strict';
import {open} from '../src/db.js';
import {app} from '../src/server.js';

// A running API with an admin and a member of one workspace, and two contacts that the admin owns.
async function api(t) {
  const db = open();
  db.exec("INSERT INTO user (id, workspace, token, role) VALUES (1, 1, 'admin-token', 'admin'), (2, 1, 'member-token', 'member')");
  const server = app(db);
  await new Promise(done => server.listen(0, done));
  t.after(() => server.close());
  const call = async (method, path, {body, token = 'admin-token'} = {}) => {
    const res = await fetch(`http://localhost:${server.address().port}${path}`,
      {method, body, headers: token ? {authorization: `Bearer ${token}`} : {}});
    return {status: res.status, data: await res.json()};
  };
  const add = async input => (await call('POST', '/contacts', {body: JSON.stringify(input)})).data.id;
  const keep = await add({name: 'Ida Berg'}), other = await add({name: 'Ida B. Berg', phone: '555-0202'});
  const merge = (body, options) => call('POST', '/contacts/merge', {body: typeof body === 'string' ? body : JSON.stringify(body), ...options});
  const all = () => db.prepare('SELECT * FROM contact ORDER BY id').all();
  return {call, merge, all, keep, other};
}

test('one request merges and answers with the kept contact as viewing it shows it', async t => {
  const {call, merge, keep, other} = await api(t);
  const merged = await merge({keep, merge: other});
  assert.equal(merged.status, 200);
  assert.equal(merged.data.id, keep);
  assert.equal(merged.data.phone, '555-0202');
  assert.deepEqual(await call('GET', `/contacts/${keep}`), merged);
  assert.equal((await call('GET', '/contacts')).data.length, 1);
});

test('after a merge the old id is not found, and so is the same merge sent again', async t => {
  const {call, merge, all, keep, other} = await api(t);
  await merge({keep, merge: other});
  const after = all();
  assert.equal((await call('GET', `/contacts/${other}`)).status, 404);
  assert.equal((await merge({keep, merge: other})).status, 404);
  assert.deepEqual(all(), after);
});

test('a merge without a known token is refused and changes nothing', async t => {
  const {merge, all, keep, other} = await api(t), before = all();
  for (const token of [null, 'wrong-token']) assert.equal((await merge({keep, merge: other}, {token})).status, 401);
  assert.deepEqual(all(), before);
});

// Every case must answer 422 with a message and leave all contacts as they were.
function refused(title, cases, options) {
  test(title, async t => {
    const {merge, all, keep, other} = await api(t), before = all();
    for (const body of cases(keep, other)) {
      const {status, data} = await merge(body, options);
      assert.equal(status, 422, JSON.stringify(body));
      assert.ok(typeof data.error === 'string' && data.error && data.error !== 'something went wrong', JSON.stringify(body));
    }
    assert.deepEqual(all(), before);
  });
}

refused('a body that is not valid JSON is a bad request', (keep, other) =>
  ['{', 'keep=1&merge=2', `{"keep": ${keep}, "merge": ${other},}`]);
refused('a body that does not name one of each is a bad request', (keep, other) =>
  ['', 'null', '[]', '"merge"', '5', {}, {keep}, {merge: other}, {keep, merge: null}, {keep: [keep], merge: other}, {keep, merge: [other, keep]}]);
refused('a body that names keep or merge twice is a bad request', (keep, other) => [
  `{"keep": ${other}, "keep": ${keep}, "merge": ${other}}`,
  `{"keep": ${keep}, "merge": ${keep}, "merge": ${other}}`,
  `{"keep": ${keep}, "merge": ${other}, "merge": ${other}}`,
  `{"keep": ${other}, "k\\u0065ep": ${keep}, "merge": ${other}}`,
]);
refused('a merge of a contact with itself is refused', keep => [{keep, merge: keep}, {keep, merge: `0${keep}`}]);
refused('a member merging contacts they do not own is refused', (keep, other) => [{keep, merge: other}], {token: 'member-token'});

test('keep and merge count only as names in the body itself, not inside other values', async t => {
  const {merge, keep, other} = await api(t);
  const body = `{"note": {"keep": 1, "merge": [{"keep": 2}]}, "text": "\\"keep\\": {", "also": "keep", "keep": ${keep}, "merge": ${other}}`;
  assert.equal((await merge(body)).status, 200);
});
