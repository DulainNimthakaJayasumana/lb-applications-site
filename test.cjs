// Checks that firestore.rules matches the questions and deadline in public/config.js. Run: npm test
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const win = {}; vm.runInNewContext(fs.readFileSync(__dirname + '/public/config.js', 'utf8'), { window: win });
const { questions, closes } = win.SITE, rules = fs.readFileSync(__dirname + '/firestore.rules', 'utf8');
const list = name => JSON.parse(rules.match(new RegExp(`function ${name}\\(\\) \\{ return (\\[.*?\\]);`))[1].replace(/'/g, '"'));
const ids = need => [...questions.filter(q => !!q.required === need).map(q => q.id)].sort();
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
console.log('ok');
