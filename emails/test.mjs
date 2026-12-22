// Runs Code.gs against the local database with stand-ins for Google's services. Part of: npm run test:rules
import assert from 'node:assert'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import vm from 'node:vm'
const host = `http://${process.env.FIRESTORE_EMULATOR_HOST}/v1/projects/demo-lb/databases/(default)/documents`
const access = Object.fromEntries([...readFileSync(process.env.RULES || 'firestore.rules', 'utf8').matchAll(/'([^'\s]+@[^'\s]+)': '([^']+)'/g)].map(m => [m[1], m[2]]))
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url')
const store = {}, sent = [], calls = []
const dulain = 'dulain@aiesec.net', marketing = Object.keys(access).find(e => access[e] === 'Marketing') || dulain
let quota = 100, user = marketing, dbUser = marketing
const g = vm.createContext({
  console: { error() {}, log() {} },
  Session: { getEffectiveUser: () => ({ getEmail: () => user }) },
  Utilities: { DigestAlgorithm: {}, computeDigest: (_, s) => [...new Int8Array(createHash('sha256').update(s === marketing ? dulain : s).digest())] },
  LockService: { getUserLock: () => ({ tryLock: () => true, releaseLock() {} }) },
  PropertiesService: { getUserProperties: () => ({ getProperty: k => store[k] ?? null, setProperty: (k, v) => { store[k] = v } }) },
  ScriptApp: { getIdentityToken: () => 'x' },
  MailApp: { getRemainingDailyQuota: () => quota, sendEmail: (to, subject, text, o) => { quota--; sent.push({ to, subject, text, ...o }) } },
  UrlFetchApp: { fetch(url, o) {
    calls.push(url.split(':').pop())
    if (url.includes('signInWithIdp')) return { getResponseCode: () => 200, getContentText: () => JSON.stringify({ idToken: [b64({ alg: 'none' }), b64({ iss: 'https://securetoken.google.com/demo-lb', aud: 'demo-lb', sub: 'u', user_id: 'u', iat: 1, exp: 9999999999, email: dbUser, email_verified: true }), ''].join('.') }) }
    const out = execFileSync('curl', ['-s', '-w', '\n%{http_code}', '-H', 'Content-Type: application/json', '-H', 'Authorization: ' + o.headers.Authorization, '-d', o.payload, host + ':' + url.split(':').pop()], { encoding: 'utf8' }), i = out.lastIndexOf('\n')
    return { getResponseCode: () => +out.slice(i), getContentText: () => out.slice(0, i) }
  } },
})
vm.runInContext(readFileSync(new URL('Code.gs', import.meta.url), 'utf8').replace(/PROJECT = '[^']*'/, "PROJECT = 'demo-lb'") + ';globalThis.LCVPS = LCVPS', g)
let n = 0
const apply = async a => assert.ok((await fetch(`${host}/applications?documentId=mail${String(++n).padStart(28, '0')}`, { method: 'POST', headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
  body: JSON.stringify({ fields: Object.fromEntries(Object.entries({ first_choice: 'Marketing', role: 'Art Director', name: 'Nethmi Perera', ...a }).map(([k, v]) => [k, { stringValue: v }])) }) })).ok)
const run = () => { sent.length = calls.length = 0; g.check(); return sent.map(m => m.to).sort() }

await fetch(host.replace('/v1/', '/emulator/v1/'), { method: 'DELETE' }) // the rules test leaves its applications behind
await apply({ email: 'one@example.com' }); await apply({ email: 'two@example.com', name: '<b>evil.com' }); await apply({ email: 'one@example.com' })
await apply({ email: 'bd@example.com', first_choice: 'BD' }); await apply({ email: 'a,b@example.com' })
assert.deepEqual(run(), ['one@example.com', 'two@example.com'], 'own function only, once each, never two addresses')
assert.ok(sent.every(m => m.name === 'Dulain Jayasumana' && m.subject === 'We received your application for Marketing'))
assert.ok(sent.some(m => m.text.startsWith('Hi bevilcom,')) && !sent.some(m => m.htmlBody.includes('evil.com')), 'names cannot carry code or links')
assert.deepEqual(run(), []); assert.ok(!calls.includes('runQuery'), 'nothing new, so nothing is loaded')
await apply({ email: 'one@example.com', role: 'Content Lead' }); for (let i = 0; i < 6; i++) await apply({ email: `same${i}@example.com` })
const marks = async () => (await (await fetch(host + '/emails?pageSize=99', { headers: { Authorization: 'Bearer owner' } })).json()).documents.length
quota = 3; assert.equal(run().length, 3, 'stops at the daily limit')
quota = 100; assert.equal(run().length, 4, 'and sends the rest later'); assert.deepEqual(run(), [])
assert.equal(await marks(), 10, 'the dashboard knows who has the email')
store.checked = ''; for (const k of Object.keys(store)) delete store[k]; assert.deepEqual(run(), [], 'whoever is marked, also by the button, is left alone')
if (access[dbUser] !== 'all') { store.checked = ''; dbUser = 'x' + dbUser; assert.throws(run, /PERMISSION|Missing/i, 'the rules decide') }
user = 'stranger@aiesec.net'; assert.deepEqual(run(), [])
if (process.env.SAMPLE) for (const f of Object.values(g.LCVPS)) writeFileSync(`${process.env.SAMPLE}/mail-${f.id}.html`, g.letter('Nethmi Perera', f, f.roles[0]).html)
console.log('emails ok')
