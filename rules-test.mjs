// Tries the database rules against Google's local emulator. Needs Java. Run: npm run test:rules
import assert from 'node:assert'
import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
const db = 'projects/demo-lb/databases/(default)/documents', host = `http://${process.env.FIRESTORE_EMULATOR_HOST}/v1/`
const good = Object.fromEntries(['first_choice', 'role', 'name', 'email', 'phone', 'faculty', 'year', 'current_role', 'why', 'experience', 'idea', 'hours', 'cv'].map(k => [k, 'x']))
Object.assign(good, { email: 'a@b.lk', cv: '' })
const newId = () => randomBytes(16).toString('hex')
const send = async (id, a, stamp = true) => (await fetch(`${host}${db}:commit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ writes: [{
  update: { name: `${db}/applications/${id}`, fields: Object.fromEntries(Object.entries(a).map(([k, v]) => [k, typeof v === 'string' ? { stringValue: v } : v])) },
  ...(stamp && { updateTransforms: [{ fieldPath: 'sent_at', setToServerValue: 'REQUEST_TIME' }] }) }] }) })).status
const without = k => { const a = { ...good }; delete a[k]; return a }

const id = newId()
assert.equal(await send(id, good), 200, 'a complete application is saved')
assert.equal(await send(id, { ...good, name: 'y' }), 200, 'sending again replaces it')
assert.equal(await send(newId(), { ...good, front_office: 'iGT', back_office: 'MKT, BD' }), 200, 'the Back Office questions are saved')
for (const [why, ...args] of [
  ['too long an office', newId(), { ...good, back_office: 'x'.repeat(3001) }],
  ['missing answer', newId(), without('why')], ['empty answer', newId(), { ...good, name: '' }], ['bad email', newId(), { ...good, email: 'nope' }],
  ['unknown field', newId(), { ...good, admin: 'x' }], ['too long', newId(), { ...good, why: 'x'.repeat(3001) }],
  ['wrong type', newId(), { ...good, cv: { integerValue: '1' } }], ['no server time', newId(), good, false], ['guessable id', 'abc', good],
]) assert.equal(await send(...args), 403, why)
for (const [method, path] of [['GET', `/applications/${id}`], ['GET', '/applications'], ['DELETE', `/applications/${id}`], ['GET', '/other']])
  assert.equal((await fetch(host + db + path, { method })).status, 403, `${method} ${path} is refused`)

// Reading: only a verified email on the list. The emulator accepts unsigned sign-in tokens.
const rules = readFileSync(process.env.RULES || 'firestore.rules', 'utf8')
const access = Object.fromEntries([...rules.matchAll(/'([^'\s]+@[^'\s]+)': '([^']+)'/g)].map(m => [m[1], m[2]])), emails = Object.keys(access)
const token = claims => [{ alg: 'none', typ: 'JWT' }, { iss: 'https://securetoken.google.com/demo-lb', aud: 'demo-lb', sub: 'u', user_id: 'u', iat: 1, exp: 9999999999, ...claims }]
  .map(o => Buffer.from(JSON.stringify(o)).toString('base64url')).join('.') + '.'
const as = async (claims, path = '/applications', method = 'GET') => (await fetch(host + db + path, { method, headers: { Authorization: 'Bearer ' + token(claims) } })).status
// What the dashboard asks for: one function's applications, or all of them.
const ask = async (email, fn) => {
  const r = await fetch(`${host}${db}:runQuery`, { method: 'POST', headers: { Authorization: 'Bearer ' + token({ email, email_verified: true }) }, body: JSON.stringify({ structuredQuery: {
    from: [{ collectionId: 'applications' }], ...(fn && { where: { fieldFilter: { field: { fieldPath: 'first_choice' }, op: 'EQUAL', value: { stringValue: fn } } } }) } }) })
  return r.ok ? (await r.json()).filter(x => x.document).map(x => x.document.fields.first_choice.stringValue) : r.status
}
const fns = [...new Set([...Object.values(access).filter(f => f !== 'all'), 'Another function'])], ids = {}
for (const f of fns) assert.equal(await send(ids[f] = newId(), { ...good, first_choice: f }), 200)
const markAs = async (by, f, more = {}, id = ids[f]) => (await fetch(`${host}${db}:commit`, { method: 'POST', headers: { Authorization: 'Bearer ' + token({ email: by, email_verified: true }), 'Content-Type': 'application/json' }, body: JSON.stringify({ writes: [{
  update: { name: `${db}/emails/${id}`, fields: Object.fromEntries(Object.entries({ first_choice: f, by, ...more }).map(([k, v]) => [k, { stringValue: v }])) }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }] }) })).status
for (const email of emails) for (const f of fns) assert.equal(await markAs(email, f), access[email] === 'all' || f === access[email] ? 200 : 403, `${email} marking ${f} as emailed`)
for (const email of emails) for (const f of fns.filter(f => f !== 'Another function' || access[email] === 'all')) assert.equal(await as({ email, email_verified: true }, `/emails/${ids[f]}`), access[email] === 'all' || f === access[email] ? 200 : 403, `${email} seeing ${f} emails`)
{ const [e] = emails, f = access[e] === 'all' ? fns[0] : access[e]
  assert.equal(await markAs(e, f, { by: 'someone@else.com' }), 403); assert.equal(await markAs(e, f, { note: 'x' }), 403); assert.equal(await markAs(e, f, {}, newId()), 403, 'no such application'); assert.equal(await markAs('x' + e, f), 403) }
for (const email of emails) {
  const all = access[email] === 'all', everything = await ask(email)
  if (all) assert.ok(fns.every(f => everything.includes(f)), `${email} reads everything`); else assert.equal(everything, 403, `${email} cannot read everything`)
  for (const f of fns) {
    const may = all || f === access[email]
    assert.deepEqual(await ask(email, f), may ? [f] : 403, `${email} asking for ${f}`)
    assert.equal(await as({ email, email_verified: true }, `/applications/${ids[f]}`), may ? 200 : 403, `${email} opening one for ${f}`)
  }
}
const email = emails.find(e => access[e] === 'all')
assert.equal(await as({ email: 'x' + email, email_verified: true }), 403, 'another email is refused')
assert.equal(await as({ email, email_verified: false }), 403, 'an unverified email is refused')
assert.equal(await as({}), 403, 'no email is refused')
const owners = rules.match(/allow delete:.* in \[([^\]]*)\]/)[1].match(/[^',\s]+@[^',\s]+/g)
const del = claims => as(claims, `/applications/${id}`, 'DELETE')
for (const other of [...emails.filter(e => !owners.includes(e)), 'x' + owners[0]]) assert.equal(await del({ email: other, email_verified: true }), 403, `${other} cannot delete`)
for (const email of owners) assert.equal(await del({ email, email_verified: false }), 403, `${email} must be verified to delete`)
assert.equal((await fetch(`${host + db}/applications/${id}`, { method: 'DELETE' })).status, 403, 'signed out cannot delete')
for (const email of owners.filter(e => emails.includes(e))) assert.equal(await del({ email, email_verified: true }), 200, `${email} can delete`)
assert.equal(await as({ email, email_verified: true }, '/other'), 403, 'the team sees nothing else')
console.log('rules ok,', emails.length, 'team emails,', emails.filter(e => access[e] === 'all').length, 'read everything,', owners.filter(e => emails.includes(e)).length, 'can delete')
