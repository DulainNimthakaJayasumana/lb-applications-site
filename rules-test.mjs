// Tries the database rules against Google's local emulator. Needs Java. Run: npm run test:rules
import assert from 'node:assert'
import { randomBytes } from 'node:crypto'
const db = 'projects/demo-lb/databases/(default)/documents', host = `http://${process.env.FIRESTORE_EMULATOR_HOST}/v1/`
const good = Object.fromEntries(['first_choice', 'role', 'second_choice', 'name', 'email', 'phone', 'faculty', 'year', 'current_role', 'why', 'experience', 'idea', 'hours', 'cv'].map(k => [k, 'x']))
Object.assign(good, { email: 'a@b.lk', second_choice: '', cv: '' })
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
console.log('rules ok')
