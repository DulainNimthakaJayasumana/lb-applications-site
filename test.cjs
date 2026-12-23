// Checks that firestore.rules matches the questions and deadline in public/config.js. Run: npm test
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const win = {}; vm.runInNewContext(fs.readFileSync(__dirname + '/public/config.js', 'utf8'), { window: win });
const { closes } = win.SITE, questions = win.SITE.questions.filter(q => q.type !== 'photo'), // photos go to Drive, not the database
  rules = fs.readFileSync(__dirname + '/firestore.rules', 'utf8');
const list = name => JSON.parse(rules.match(new RegExp(`function ${name}\\(\\) \\{ return (\\[.*?\\]);`))[1].replace(/'/g, '"'));
const ids = need => [...questions.filter(q => !!(q.required && !q.only) === need).map(q => q.id)].sort();
assert.deepEqual(list('required').sort(), ids(true), 'required questions');
assert.deepEqual(list('optional').sort(), ids(false), 'optional questions');
for (const q of ids(true)) assert.ok(rules.includes(`filled(d, '${q}')`), q);
for (const q of ids(false)) assert.ok(rules.includes(`maybe(d, '${q}')`), q);
const midnight = Date.parse(closes + 'T00:00:00+05:30') + 864e5;
assert.equal(+rules.match(/timestamp\.value\((\d+)\)/)[1], midnight, 'deadline in firestore.rules should be ' + midnight);
// The rules name functions exactly as the site does. The private copy is only on the owner's computer.
const names = win.SITE.functions.map(f => f.name);
for (const file of ['firestore.rules', 'firestore.private.rules'].filter(f => fs.existsSync(__dirname + '/' + f))) {
  const seen = [...fs.readFileSync(__dirname + '/' + file, 'utf8').matchAll(/'[^'\s]+@[^'\s]+': '([^']+)'/g)].map(m => m[1]);
  assert.ok(seen.length && seen.every(n => n === 'all' || names.includes(n)), file + ' names an unknown function');
}
// The email script carries its own copy of the LCVPs' details.
const mail = fs.readFileSync(__dirname + '/emails/Code.gs', 'utf8'), box = {}; vm.runInNewContext(mail + ';out.L = LCVPS', { out: box });
const words = fs.readFileSync(__dirname + '/public/email/letter.js', 'utf8');
assert.ok(mail.includes(words.slice(words.indexOf('function letter'))), 'emails/Code.gs needs the newest public/email/letter.js');
const pickOut = f => ({ id: f.id, name: f.name, full: f.full, lcvp: f.lcvp, phone: f.phone, linkedin: f.linkedin, roles: f.roles.map(r => r.name || r) });
assert.equal(JSON.stringify(Object.values(box.L).map(pickOut)), JSON.stringify(win.SITE.functions.map(pickOut)), 'emails/Code.gs and public/config.js differ');
assert.ok(words.includes(`'${win.SITE.timeline.find(t => t.what === 'Interviews').date}uary'`), 'interview dates in public/email/letter.js');
// The photo script stops at the same deadline, and never carries the real folder, because this repository is public.
const photos = fs.readFileSync(__dirname + '/photos/Code.gs', 'utf8');
assert.ok(photos.includes(`CLOSES = '${closes}'`), 'deadline in photos/Code.gs');
assert.ok(photos.includes("FOLDER = 'PASTE-THE-FOLDER-ID-HERE'"), 'keep the real folder ID out of photos/Code.gs');
{ // Runs the photo script with stand-ins for Google's services.
  const files = [], store = {};
  const file = (name, i) => ({ name, trashed: false, getId: () => 'f' + i, setTrashed(t) { this.trashed = t } });
  const box = vm.createContext({
    console: { error() {} },
    ContentService: { MimeType: {}, createTextOutput: t => ({ setMimeType: () => t }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => store[k] ?? null, setProperty: (k, v) => { store[k] = v } }) },
    Utilities: { base64Decode: s => [...new Int8Array(Buffer.from(s, 'base64'))], newBlob: (bytes, type, name) => ({ name }) },
    DriveApp: { getFolderById: () => ({ createFile: b => { const f = file(b.name, files.length); files.push(f); return f } }), getFileById: id => files[+id.slice(1)] },
  });
  vm.runInContext(photos, box);
  const good = { id: 'a'.repeat(32), name: 'Nethmi Perera', fn: 'Marketing', role: 'Art Director', photo: Buffer.from([255, 216, 255, 224, 1]).toString('base64') };
  const post = (more, before = true) => { box.isOpen = () => before; return JSON.parse(box.doPost({ postData: { contents: JSON.stringify({ ...good, ...more }) } })).ok };
  assert.ok(vm.runInContext('isOpen(Date.parse("2027-01-01T23:59:00+05:30")) && !isOpen(Date.parse("2027-01-02T02:00:00+05:30"))', box), 'photo deadline');
  assert.ok(post()); assert.equal(files[0].name, 'Nethmi Perera - Art Director, Marketing.jpg');
  assert.ok(post({ role: 'Content Lead' })); assert.ok(files[0].trashed && !files[1].trashed, 'sending again replaces the photo');
  assert.ok(post({ id: 'b'.repeat(32), name: 'A/B\n<c>' })); assert.equal(files[2].name, 'A B c - Art Director, Marketing.jpg');
  for (const bad of [{ id: 'x' }, { name: '' }, { role: '' }, { photo: 'AAAA' }, { photo: 'x'.repeat(5e6) }]) assert.ok(!post(bad), JSON.stringify(bad).slice(0, 40));
  assert.ok(!post({}, false), 'closed'); assert.equal(files.length, 3);
}
console.log('ok');
