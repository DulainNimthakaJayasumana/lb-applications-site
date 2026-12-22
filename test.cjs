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
console.log('ok');
