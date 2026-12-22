// Thanks every applicant by email, from the AIESEC account of the LCVP they applied to. See emails/README.md.
// Each LCVP opens this script's web address once and turns it on. It then checks for new applications every 5 minutes,
// signed in as that LCVP, so the database rules only ever show it that LCVP's own function.
const PROJECT = 'aiesecinusj-summerlb2728', API_KEY = 'AIzaSyC--3ilgMFEejrHv8TSldfEOc5K1hRrphU'

// Copied from public/config.js (`npm test` checks that they match). The key is the start of the SHA-256 code of the LCVP's AIESEC email.
const LCVPS = {
  '4d11eda31dfd': { id: 'igt-mir', name: 'iGT M & IR', full: 'Incoming Global Talent, Matching & International Relations', lcvp: 'Dinithi Muthukumarana', phone: '+94 70 498 2264', linkedin: 'https://www.linkedin.com/in/dinithi-muthukumarana-636594348',
    roles: ['Matching Team Leader', 'IR Team Leader'] },
  '67b8d564878f': { id: 'igt-b2b', name: 'iGT B2B & CXP', full: 'Incoming Global Talent, B2B & Customer Experience', lcvp: 'Thrinayani Selvanathan', phone: '+94 77 968 0928', linkedin: 'https://www.linkedin.com/in/thrinayanis',
    roles: ['B2B Team Leader', 'B2B Specialist', 'CXP Team Leader', 'CXP Specialist', 'Campaign Strategist'] },
  'bf387403d7e6': { id: 'igv-mir', name: 'iGV M & IR', full: 'Incoming Global Volunteer, Matching & International Relations', lcvp: 'Neha Shanaz', phone: '+94 77 322 2004', linkedin: 'https://www.linkedin.com/in/neha-shanaz',
    roles: ['Matching Manager', 'IR Manager', 'Matching Team Leader', 'IR Team Leader', 'Campaign Strategist'] },
  '03a4fc5e1859': { id: 'igv-b2b', name: 'iGV B2B', full: 'Incoming Global Volunteer, B2B', lcvp: 'Sheshani Silva', phone: '+94 75 735 0659', linkedin: 'https://www.linkedin.com/in/sheshani-silva-560a09368',
    roles: ['Team Leader'] },
  'd2b55bccf2ea': { id: 'igv-cxp', name: 'iGV CXP', full: 'Incoming Global Volunteer, Customer Experience', lcvp: 'Thakshika Fernando', phone: '+94 77 271 3251', linkedin: 'https://www.linkedin.com/in/thakshika-fernando-796991382',
    roles: ['CXP Manager', 'Document Specialist', 'Team Leader'] },
  'be65de961ca1': { id: 'ogta', name: 'oGTa', full: 'Outgoing Global Talent', lcvp: 'Pumuthu Weerakoon', phone: '+94 76 102 0132', linkedin: 'https://www.linkedin.com/in/pumuthu-weerakoon',
    roles: ['Digital Marketing Team Leader', 'Physical Marketing Team Leader', 'Customer Relations Team Leader', 'International Relations Team Leader'] },
  '108686c4cdc5': { id: 'ogte', name: 'oGTe', full: 'Outgoing Global Teacher', lcvp: 'Imaya Jayarathna', phone: '+94 77 667 4606', linkedin: 'https://www.linkedin.com/in/imaya-jayarathna-024169413',
    roles: ['Digital Marketing Team Leader', 'Physical Marketing Team Leader', 'Customer Relations Team Leader', 'International Relations Team Leader'] },
  '4cd9185013ce': { id: 'ogv-b2c', name: 'oGV B2C', full: 'Outgoing Global Volunteer, B2C', lcvp: 'Disen Sathnidu', phone: '+94 76 476 1285', linkedin: 'https://www.linkedin.com/in/disen-sathnidu-19a8b52b0',
    roles: ['B2C Manager', 'Digital Marketing Team Leader', 'Physical Marketing Team Leader'] },
  '4d099d1fbf66': { id: 'ogv-ps', name: 'oGV PS', full: 'Outgoing Global Volunteer, PS', lcvp: 'Niyoma Bodinie', phone: '+94 77 081 2900', linkedin: 'https://www.linkedin.com/in/niyoma',
    roles: ['IR Strategist', 'PS Team Leader'] },
  'bec107f62aa6': { id: 'mkt', name: 'Marketing', full: 'Jayewardenepura Showcasing Team', lcvp: 'Dulain Jayasumana', phone: '+94 70 150 6924', linkedin: 'https://www.linkedin.com/in/dulain-jayasumana',
    roles: ['Art Director', 'Production Head', 'Content Lead', 'HR Specialist'] },
  'b7ed95fd7360': { id: 'pr-im', name: 'PR & IM', full: 'Public Relations & Information Management', lcvp: 'Abiram Mathivathanan', phone: '+94 74 129 3233', linkedin: 'https://www.linkedin.com/in/abiram-mathivathanan',
    roles: ['Internal Relations TL', 'External PR TL', 'Strategic Alliances TL', 'Creative Communications TL', 'Public Impact TL', 'IM & Analytics TL', 'Strategic Collab Specialist', 'People & Culture Coordinator'] },
  'c3589e962663': { id: 'bd', name: 'BD', full: 'Business Development', lcvp: 'Migara Wijewardana', phone: '+94 71 013 1784', linkedin: 'https://www.linkedin.com/in/migara-wijewardana-379a962b6',
    roles: ['Entity Strategy TL', 'iCX Partnership TL', 'oGX Partnership TL', 'Partnership Marketing TL'] },
  '990cd727db82': { id: 'fnl', name: 'FnL', full: 'Finance & Legal', lcvp: 'Nimna Tharushika', phone: '+94 71 352 1556', linkedin: 'https://www.linkedin.com/in/nimna-tharushika-kandauda-arachchige-98543a316',
    roles: ['Product Specialist', 'Logistics Specialist'] },
  '245d4442cba5': { id: 'ed', name: 'ED', full: 'Expansions Development', lcvp: 'Anupam Hettiarachchi', phone: '+94 77 570 4011', linkedin: 'https://www.linkedin.com/in/anupam-hettiarachchi-433459221',
    roles: ['Expansions Specialist', 'Operations Specialist', 'MX Specialist', 'BD & Finance Specialist'] },
  '3c12025215de': { id: 'tm', name: 'TM', full: 'Talent Management', lcvp: 'Tuvini Ranchagoda', phone: '+94 76 467 9438', linkedin: 'https://www.linkedin.com/in/tuvini-ranchagoda-891a63332',
    roles: ['HR Manager', 'Member Engagement TL', 'Talent & MXP TL', 'Content Strategist', 'Campaign TL'] },
}

function me() {
  const email = Session.getEffectiveUser().getEmail().toLowerCase()
  const code = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, email).slice(0, 6).map(b => ((b + 256) % 256).toString(16).padStart(2, '0')).join('')
  return { email, fn: LCVPS[code] }
}

/** Runs every 5 minutes. One email per person and role, so sending the form twice does not send two emails. */
function check() {
  const { email, fn } = me(), lock = LockService.getUserLock()
  if (!fn || !lock.tryLock(1000)) return
  try {
    const store = PropertiesService.getUserProperties(), token = signIn()
    const from = { from: [{ collectionId: 'applications' }], where: { fieldFilter: { field: { fieldPath: 'first_choice' }, op: 'EQUAL', value: { stringValue: fn.name } } } }
    // Counting costs one read however many applications there are, so everything is only loaded when the count changes, and once an hour.
    const count = database(token, 'runAggregationQuery', { structuredAggregationQuery: { structuredQuery: from, aggregations: [{ alias: 'n', count: {} }] } })[0].result.aggregateFields.n.integerValue
    const now = count + ' at ' + new Date().toISOString().slice(0, 13)
    if (store.getProperty('checked') === now) return
    // What was already sent, here or with the button in /admin. The dashboard shows it.
    let marked = new Set()
    try { marked = new Set(database(token, 'runQuery', { structuredQuery: { ...from, from: [{ collectionId: 'emails' }] } }).filter(r => r.document).map(r => r.document.name.split('/').pop())) } catch (e) { console.error(e) }
    let waiting = 0
    for (const { document } of database(token, 'runQuery', { structuredQuery: from })) {
      const id = document && document.name.split('/').pop()
      if (!id || marked.has(id)) continue
      const a = Object.fromEntries(Object.entries(document.fields).map(([k, v]) => [k, v.stringValue || '']))
      const to = a.email.trim().toLowerCase(), role = fn.roles.includes(a.role) ? a.role : ''
      if (!/^[\w.+%-]+@[\w-]+(\.[\w-]+)+$/.test(to)) continue // anything else could reach more than one person
      const key = `${to}|${role}`
      if (store.getProperty(key)) { mark(token, id, fn, email); continue }
      if (MailApp.getRemainingDailyQuota() < 1) { waiting++; continue } // sent tomorrow
      try {
        send(to, a.name, fn, role)
        store.setProperty(key, new Date().toISOString())
        mark(token, id, fn, email)
      } catch (e) { waiting++; console.error(e) }
    }
    if (!waiting) store.setProperty('checked', now)
  } finally { lock.releaseLock() }
}

/** Tells the dashboard that this applicant has the email. If that fails, the email has still been sent. */
function mark(token, id, fn, by) {
  const name = `projects/${PROJECT}/databases/(default)/documents/emails/${id}`
  try {
    database(token, 'commit', { writes: [{ update: { name, fields: { first_choice: { stringValue: fn.name }, by: { stringValue: by } } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }] })
  } catch (e) { console.error(e) }
}

/** Swaps this LCVP's Google sign-in for a Firebase one, as /admin does. */
function signIn() {
  return post(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${API_KEY}`,
    { postBody: `id_token=${ScriptApp.getIdentityToken()}&providerId=google.com`, requestUri: 'http://localhost', returnSecureToken: true }).idToken
}
const database = (token, action, query) => post(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents:${action}`, query, { Authorization: 'Bearer ' + token })
function post(url, body, headers = {}) {
  const r = UrlFetchApp.fetch(url, { method: 'post', contentType: 'application/json', headers, payload: JSON.stringify(body), muteHttpExceptions: true })
  if (r.getResponseCode() !== 200) throw Error(r.getContentText().slice(0, 500))
  return JSON.parse(r.getContentText())
}

function send(to, name, fn, role) {
  const { subject, text, html } = letter(name, fn, role)
  MailApp.sendEmail(to, subject, text, { htmlBody: html, name: fn.lcvp })
}

// An exact copy of public/email/letter.js.
function letter(name, fn, role) {
  const site = 'https://summer-lb-applications-site.vercel.app', interviews = '1st to 7th January'
  // Applicants type their own name, so only letters go into the email.
  const first = (name.trim().split(/\s+/)[0] || '').replace(/[^\p{L}\p{M}'-]/gu, '').slice(0, 30) || 'there'
  const safe = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const title = fn.id === 'mkt' ? 'Marketing' : fn.full // the site calls Marketing by its team name
  const tel = fn.phone.replace(/[^\d+]/g, '')
  const lines = [`Thank you for applying to join the Leadership Body. We have received your application for ${fn.name}${role ? ` (${role})` : ''}.`,
    `The next step is your interview. Interviews run from ${interviews}, and I will contact you to set your time.`]
  const p = 'margin:0 0 18px;font-size:16px;line-height:1.55;color:#1d1d1f', a = 'color:#0066cc;text-decoration:underline'
  return {
    subject: `We received your application for ${fn.name}`,
    text: [`Hi ${first},`, ...lines, 'See you at the interview!', `Best regards,\n${fn.lcvp}\nLocal Committee Vice President\n${title}\nTerm 27.28\nAIESEC in University of Sri Jayewardenepura\nMobile: ${fn.phone}\nLinkedIn: ${fn.linkedin}\nWebsite: www.aiesec.lk`].join('\n\n'),
    html: `<!DOCTYPE html><html lang="en"><body style="margin:0;padding:0;background:#f5f5f7">
<div style="display:none;max-height:0;overflow:hidden">Thank you for applying. Interviews run from ${interviews}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f7"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:18px;overflow:hidden;font-family:Inter,'Helvetica Neue',Helvetica,Arial,sans-serif">
<tr><td><img src="${site}/email/header.jpg" width="600" alt="AIESEC in USJ. Step up. Leadership Body, Summer 27.28" style="display:block;width:100%;height:auto;border:0"></td></tr>
<tr><td style="padding:36px 36px 8px">
<h1 style="margin:0 0 22px;font-size:26px;line-height:1.2;letter-spacing:-.02em;color:#1d1d1f">We received your application.</h1>
<p style="${p}">Hi ${safe(first)},</p>
${lines.map(l => `<p style="${p}">${safe(l)}</p>`).join('\n')}
<p style="${p}">See you at the interview!</p>
</td></tr>
<tr><td style="padding:8px 36px 36px;font-size:14px;line-height:1.6;color:#1d1d1f">
<p style="margin:0 0 12px;font-size:16px">Best regards,</p>
<b style="font-size:18px;color:#037ef3">${safe(fn.lcvp)}</b><br>Local Committee Vice President<br>${safe(title)}<br>Term 27.28<br><span style="color:#037ef3">AIESEC in University of Sri Jayewardenepura</span><br>
<img src="${site}/email/aiesec.png" width="190" alt="AIESEC" style="display:block;width:190px;height:auto;margin:14px 0 10px;border:0">
Mobile: <a href="tel:${tel}" style="${a}">${fn.phone}</a><br>LinkedIn: <a href="${fn.linkedin}" style="${a}">${safe(fn.lcvp)}</a><br>Website: <a href="https://www.aiesec.lk" style="${a}">www.aiesec.lk</a>
</td></tr></table></td></tr></table></body></html>`,
  }
}

// The page each LCVP opens once.
function doGet() {
  const { email, fn } = me()
  const page = fn ? `<h1>Thank-you emails for ${fn.name.replace('&', '&amp;')}</h1><p>When someone applies for your function, they get an email from <b>${email}</b> within about 5 minutes.</p><p id="s"></p>
<button onclick="go('sample')">Send me a sample</button> <button onclick="go('turnOn')">Turn on</button> <button onclick="go('turnOff')">Turn off</button>
<script>const s=t=>document.getElementById('s').textContent=t;function go(f){s('One moment…');google.script.run.withSuccessHandler(s).withFailureHandler(e=>s('That did not work: '+e.message))[f]()}go('status')</script>`
    : '<h1>Use your AIESEC account</h1><p>This page is for the 15 LCVPs. Sign in to Google with your aiesec.net account and open it again.</p>'
  return HtmlService.createHtmlOutput(`<style>body{font:17px/1.5 system-ui,sans-serif;max-width:560px;margin:60px auto;padding:0 20px;color:#1d1d1f}button{font:inherit;padding:10px 18px;border:1px solid #0071e3;border-radius:22px;background:#fff;color:#0066cc;cursor:pointer;margin:4px 0}#s{font-weight:600;min-height:1.5em}</style>${page}`)
    .setTitle('Leadership Body emails').addMetaTag('viewport', 'width=device-width, initial-scale=1')
}
const mine = () => ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'check')
function status() { return mine().length ? 'Automatic emails are ON.' : 'Automatic emails are OFF.' }
function sample() {
  const { email, fn } = me()
  send(email, fn.lcvp, fn, fn.roles[0])
  return `Sample sent to ${email}.`
}
function turnOn() {
  signIn() // stops here with the reason if Firebase does not accept this script yet
  if (!mine().length) ScriptApp.newTrigger('check').timeBased().everyMinutes(5).create()
  return status()
}
function turnOff() { mine().forEach(t => ScriptApp.deleteTrigger(t)); return status() }

/** For the setup: run this once in the editor and copy the ID it logs into Firebase (see emails/README.md). */
function clientId() { console.log(JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(ScriptApp.getIdentityToken().split('.')[1])).getDataAsString()).aud) }
