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
for (const [why, ...args] of [
  ['missing answer', newId(), without('why')], ['empty answer', newId(), { ...good, name: '' }], ['bad email', newId(), { ...good, email: 'nope' }],
  ['unknown field', newId(), { ...good, admin: 'x' }], ['too long', newId(), { ...good, why: 'x'.repeat(3001) }],
  ['wrong type', newId(), { ...good, cv: { integerValue: '1' } }], ['no server time', newId(), good, false], ['guessable id', 'abc', good],
]) assert.equal(await send(...args), 403, why)
for (const [method, path] of [['GET', `/applications/${id}`], ['GET', '/applications'], ['DELETE', `/applications/${id}`], ['GET', '/other']])
  assert.equal((await fetch(host + db + path, { method })).status, 403, `${method} ${path} is refused`)

// Reading: only a verified email on the list. The emulator accepts unsigned sign-in tokens.
const rules = readFileSync(process.env.RULES || 'firestore.rules', 'utf8')
const emails = rules.match(/teamEmails\(\) \{ return \[([^\]]*)\]/)[1].match(/[^',\s]+@[^',\s]+/g)
const token = claims => [{ alg: 'none', typ: 'JWT' }, { iss: 'https://securetoken.google.com/demo-lb', aud: 'demo-lb', sub: 'u', user_id: 'u', iat: 1, exp: 9999999999, ...claims }]
  .map(o => Buffer.from(JSON.stringify(o)).toString('base64url')).join('.') + '.'
const as = async (claims, path = '/applications', method = 'GET') => (await fetch(host + db + path, { method, headers: { Authorization: 'Bearer ' + token(claims) } })).status
for (const email of emails) assert.equal(await as({ email, email_verified: true }), 200, `${email} can read`)
const [email] = emails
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
console.log('rules ok,', emails.length, 'team emails,', owners.filter(e => emails.includes(e)).length, 'can delete')
