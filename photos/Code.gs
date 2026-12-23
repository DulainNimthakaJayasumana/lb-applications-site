// Saves the photo from each application in a Google Drive folder. See photos/README.md.
// The website sends the photo here. This script runs as its owner, so applicants need no access to the folder.
// This file is public on GitHub, so the real folder ID is only in the copy in Apps Script.
const FOLDER = 'PASTE-THE-FOLDER-ID-HERE'
const CLOSES = '2027-01-01' // the same as `closes` in public/config.js

/** An hour longer than the form, for a photo sent in the last minute. */
function isOpen(now) { return now < Date.parse(CLOSES + 'T23:59:59+05:30') + 36e5 }

function doPost(e) {
  try {
    save(JSON.parse(e.postData.contents))
    return reply({ ok: true })
  } catch (err) {
    console.error(err)
    return reply({ ok: false, error: String(err.message || err) })
  }
}
const reply = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)

/** Letters, numbers and simple punctuation only, because applicants type their own name. */
const clean = s => String(s || '').replace(/[^\p{L}\p{M}\p{N}&.,'() -]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 80)

function save({ id, name, fn, role, photo }) {
  if (!isOpen(Date.now())) throw Error('Applications are closed')
  if (!/^[0-9a-f]{32}$/.test(id)) throw Error('Bad id')
  const who = clean(name), what = clean(role), where = clean(fn)
  if (!who || !what || !where) throw Error('Name, role or function is missing')
  if (typeof photo !== 'string' || photo.length > 4e6) throw Error('Photo is missing or too large')
  const bytes = Utilities.base64Decode(photo)
  if ((bytes[0] & 255) !== 255 || (bytes[1] & 255) !== 216 || (bytes[2] & 255) !== 255) throw Error('Not a JPEG')

  const file = DriveApp.getFolderById(FOLDER).createFile(Utilities.newBlob(bytes, 'image/jpeg', `${who} - ${what}, ${where}.jpg`))
  // The id is a secret of the applicant's own device, so only they can replace their photo.
  const store = PropertiesService.getScriptProperties(), old = store.getProperty(id)
  store.setProperty(id, file.getId())
  if (old) try { DriveApp.getFileById(old).setTrashed(true) } catch (err) { console.error(err) }
}

/** For the setup: run this once in the editor to allow access and check the folder. It saves nothing. */
function setup() { console.log('Photos will be saved in: ' + DriveApp.getFolderById(FOLDER).getName()) }
