// The application form: one question per screen, saved on this device after every keystroke.
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { daysLeft, FNS, SITE, type Question } from './site'

// The photo is only asked for once there is somewhere to send it.
const ALL = SITE.questions.filter(q => q.type !== 'photo' || SITE.photoUpload), KEY = 'usj-lb-2728', PHOTO = KEY + '-photo'
type Draft = { id: string; at: number; a: Record<string, string> }
const fresh = (): Draft => ({ id: Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''), at: 0, a: {} })
const load = (): Draft => { try { const d = JSON.parse(localStorage.getItem(KEY)!); if (d?.id && d.a) return d } catch { /* private mode or damaged */ } return fresh() }
const save = (d: Draft) => { try { localStorage.setItem(KEY, JSON.stringify(d)) } catch { /* private mode */ } }

// The photo is stored apart from the answers, so a full device can never stop the answers from being saved.
const loadPhoto = () => { try { return localStorage.getItem(PHOTO) || '' } catch { return '' } }
const savePhoto = (p: string) => { try { localStorage.removeItem(PHOTO); if (p) localStorage.setItem(PHOTO, p) } catch { /* full or private mode: kept until the form closes */ } }

/** A photo from the device as a JPEG of at most 1600 pixels, so it uploads quickly on mobile data. */
async function shrink(file: File) {
  const img = new Image(), url = URL.createObjectURL(file)
  try {
    img.src = url
    await img.decode()
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas')
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k))
    const g = c.getContext('2d')!
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height) // behind see-through PNGs
    g.drawImage(img, 0, 0, c.width, c.height)
    const jpeg = c.toDataURL('image/jpeg', 0.88)
    if (!jpeg.startsWith('data:image/jpeg')) throw Error('no JPEG')
    return jpeg
  } finally { URL.revokeObjectURL(url) }
}

/** Puts a function into the draft, dropping answers that only made sense for another one. */
const choose = (a: Draft['a'], fn: string): Draft['a'] => a.first_choice === fn ? a : { ...a, first_choice: fn, role: '' }

/** Called by the Apply buttons on a function, so the first question is already answered. */
export function startWith(fn: string) {
  const d = load()
  save({ ...d, a: choose(d.a, fn), at: d.at || 1 })
}

const fnOf = (id?: string) => FNS.find(f => f.id === id)
/** The questions for this applicant: some are only for one office. */
const questionsFor = (a: Draft['a']) => ALL.filter(q => !q.only || q.only === fnOf(a.first_choice)?.office)
const hasKeyboard = matchMedia('(hover:hover) and (pointer:fine)').matches

export default function ApplyForm({ onClose }: { onClose: () => void }) {
  const [draft, setDraft] = useState(load)
  const [photo, setPhoto] = useState(loadPhoto)
  const [reading, setReading] = useState(false)
  const [error, setError] = useState('')
  const [back, setBack] = useState(false)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const dlg = useRef<HTMLDialogElement>(null), form = useRef<HTMLFormElement>(null), timer = useRef(0)
  const busy = useRef(false) // state updates too late to stop a double click
  const { a } = draft, QS = questionsFor(a), n = QS.length, at = Math.min(Math.max(0, draft.at | 0), n), q = QS[at] as Question | undefined

  const words = (s = '') => s.replace('{name}', () => (a.name || '').trim().split(/\s+/)[0] || 'there').replace('{fn}', () => fnOf(a.first_choice)?.name || 'this function')
  const optionsOf = (q: Question): [string, string][] =>
    q.type === 'function' ? FNS.map(f => [f.id, f.name])
    : q.type === 'role' ? (fnOf(a.first_choice)?.roles || []).map(r => [r.name, r.name])
    : (q.options || []).map(o => [o, o])
  const shown = (q: Question) => q.type === 'function' ? fnOf(a[q.id])?.name || '' : a[q.id] || ''

  const picked = (q: Question) => q.type === 'multi' ? (a[q.id] || '').split(', ') : [a[q.id] || '']

  /** The problem with an answer in words, or '' when it is fine. */
  function problem(q: Question) {
    if (q.type === 'photo') return photo || !q.required ? '' : 'Please add your photo.'
    const v = (a[q.id] || '').trim()
    if (!v) return !q.required ? '' : optionsOf(q).length ? q.type === 'multi' ? 'Please choose at least one.' : 'Please choose one.' : 'Please fill this in.'
    if (q.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'That email address looks incomplete.'
    if (q.type === 'tel' && !/^\+?\d{9,15}$/.test(v.replace(/[\s()-]/g, ''))) return 'Please enter the full phone number.'
    if (q.type === 'url' && !/^https?:\/\/[^\s.]+\.\S+$/i.test(v)) return 'Please paste the full link, starting with https://'
    return ''
  }

  /** A new application, with its own id, that keeps the answers about the person and asks the rest again. */
  function another() {
    update({ ...fresh(), a: Object.fromEntries(['name', 'email', 'phone', 'faculty', 'year', 'current_role', 'front_office', 'back_office', 'cv'].map(k => [k, a[k] || ''])) })
    savePhoto(photo)
    setSent(false)
  }
  async function addPhoto(file?: File) {
    if (!file) return
    setReading(true); setError('')
    try { const p = await shrink(file); savePhoto(p); setPhoto(p) }
    catch (e) { console.error(e); setError('We could not open that photo. Please try a JPG or PNG.') }
    finally { setReading(false) }
  }
  const update = (d: Draft) => { save(d); setDraft(d) }
  function goTo(to: number) { clearTimeout(timer.current); setError(''); setBack(to < at); update({ ...draft, at: to }) }
  function next() { const m = problem(q!); if (m) setError(m); else goTo(at + 1) }
  function pick(q: Question, v: string) {
    if (q.type === 'multi') { // stays on the question, because more than one can be chosen
      const on = picked(q)
      update({ ...draft, a: { ...a, [q.id]: q.options!.filter(o => o === v ? !on.includes(o) : on.includes(o)).join(', ') } })
      return setError('')
    }
    const off = !q.required && a[q.id] === v // a second click on an optional choice clears it
    const d = { ...draft, a: q.id === 'first_choice' ? choose(a, v) : { ...a, [q.id]: off ? '' : v } }
    update(d); setError(''); setBack(false)
    clearTimeout(timer.current)
    if (!off) timer.current = window.setTimeout(() => update({ ...d, at: at + 1 }), 320)
  }

  /** Sends the photo to photos/Code.gs. Plain text, because Apps Script cannot answer the check browsers make before sending JSON. */
  async function sendPhoto() {
    try {
      const r = await fetch(SITE.photoUpload!, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: AbortSignal.timeout(90_000),
        body: JSON.stringify({ id: draft.id, name: a.name, fn: fnOf(a.first_choice)?.name, role: a.role, photo: photo.split(',')[1] }),
      })
      const { ok, error } = await r.json()
      if (!ok) throw Error(error)
      return true
    } catch (e) { console.error(e); return false }
  }

  async function send() {
    if (busy.current) return
    const bad = QS.findIndex(problem)
    if (bad >= 0) { goTo(bad); return setError(problem(QS[bad])) }
    const el = form.current!.elements as unknown as Record<string, HTMLInputElement>
    if (!el.agree.checked) return setError('Please tick the box so we can process your application.')
    if (daysLeft() < 0) return setError('Applications are closed, so nothing was sent.')
    const { projectId, apiKey } = SITE.firebase
    if (!projectId) return setError('This form is not connected yet, so nothing was sent. Your answers are saved on this device.')
    busy.current = true; setSending(true); setError('')
    try {
      if (el.website.value) throw Error('hidden field filled in') // people cannot see it, so this is a bot
      // One plain request to Firestore, so the page does not have to load Firebase's own library.
      const db = `projects/${projectId}/databases/(default)/documents`
      const fields = Object.fromEntries(QS.filter(q => q.type !== 'photo').map(q => [q.id, { stringValue: shown(q).trim() }]))
      const r = await fetch(`https://firestore.googleapis.com/v1/${db}:commit?key=${apiKey}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ writes: [{ update: { name: `${db}/applications/${draft.id}`, fields }, updateTransforms: [{ fieldPath: 'sent_at', setToServerValue: 'REQUEST_TIME' }] }] }),
      })
      if (!r.ok) throw Error(`${r.status} ${await r.text()}`)
      // After the application, so a problem with Drive can never lose an application. Sending again replaces both.
      if (SITE.photoUpload && photo && !await sendPhoto()) return setError('Your application is saved, but your photo did not upload. Please check your connection and try again.')
      try { localStorage.removeItem(KEY); localStorage.removeItem(PHOTO) } catch { /* private mode */ }
      setSent(true)
    } catch (e) {
      console.error(e)
      setError('We could not confirm that your application was saved. Check your connection and try again. Sending twice will not create a duplicate.')
    } finally { busy.current = false; setSending(false) }
  }

  // Covers every way in: an Apply link, a choice in the form, or an old draft.
  useLayoutEffect(() => {
    dlg.current!.showModal()
    return () => clearTimeout(timer.current)
  }, [])
  useLayoutEffect(() => { // before the new question is shown, so the first letter typed is never lost
    const f = form.current!
    f.scrollTop = 0
    ;(f.querySelector<HTMLElement>('[data-field]') || f.querySelector<HTMLElement>('h2'))?.focus({ preventScroll: true })
  }, [at, sent])

  let body: ReactNode
  if (sent) body = <>
    <h2 tabIndex={-1}>Your application is in. Good luck, {words('{name}')}!</h2>
    <p className="hint">We saved your application for {words('{fn}')}. The team will contact you on {a.phone} or {a.email}.</p>
    <p className="hint">Want to join another function too? Send a separate application for it. Your contact details are already filled in.</p>
    <div className="go"><button className="btn main" type="button" data-do="close" onClick={onClose}>Back to the site</button>
      <button className="btn" type="button" data-do="another" onClick={another}>Apply for another function</button></div>
  </>
  else if (!q) body = <>
    <h2 tabIndex={-1}>Check your answers</h2>
    <ul className="review">{QS.map((q, k) => <li key={q.id}><b>{words(q.label)}</b>{q.type === 'photo' && photo ? <img src={photo} alt="Your photo" /> : <p>{shown(q) || 'No answer'}</p>}
      <button type="button" disabled={sending} aria-label={`Edit: ${words(q.label)}`} onClick={() => goTo(k)}>Edit</button></li>)}</ul>
    <label className="agree"><input type="checkbox" id="agree" name="agree" /> AIESEC in USJ can use these answers and contact me about my application.</label>
    <label className="trap" aria-hidden="true">Website<input id="website" name="website" tabIndex={-1} autoComplete="off" /></label>
    <p className="err" id="err" role="alert">{error}</p>
    <div className="go"><button className="btn main" id="send" disabled={sending}>{sending ? 'Sending…' : error ? 'Try again' : 'Send application'}</button>
      <button className="btn" type="button" disabled={sending} onClick={() => goTo(at - 1)}>Back</button></div>
  </>
  else {
    const v = a[q.id] || '', opts = optionsOf(q), open = q.type === 'role' && !opts.length
    const hint = open ? 'Type the role you want. If you are open to any, say so.' : words(q.hint)
    const field = {
      'data-field': true, id: 'f-' + q.id, 'aria-labelledby': 'ql', 'aria-describedby': 'err', autoComplete: q.auto || 'off', placeholder: q.place, value: v,
      onChange: (e: { target: { value: string } }) => { update({ ...draft, a: { ...a, [q.id]: e.target.value } }); setError('') },
    }
    body = <>
      <h2 id="ql" tabIndex={-1}>{words(q.label)}</h2>
      {hint && <p className="hint">{hint}</p>}
      {opts.length ? <div className={'opts' + (opts.length > 6 ? ' many' : '')} role="group" aria-labelledby="ql">
        {opts.map(([id, t]) => <button key={id} type="button" className="opt" data-v={id} aria-pressed={picked(q).includes(id)} onClick={() => pick(q, id)}>
          <span>{t}</span></button>)}
      </div>
        : q.type === 'photo' ? <label className="photo">
          {photo && <img src={photo} alt="Your photo" />}
          <span>{reading ? 'Opening your photo…' : photo ? 'Choose a different photo' : 'Choose a photo'}</span>
          <input data-field type="file" id={'f-' + q.id} accept="image/*" disabled={reading} aria-describedby="err"
            onChange={e => { addPhoto(e.target.files?.[0]); e.target.value = '' }} />
        </label>
        : q.type === 'long' ? <textarea {...field} maxLength={3000} />
        : <input {...field} type={q.type === 'role' ? 'text' : q.type} maxLength={300} />}
      <p className="err" id="err" role="alert">{error}</p>
      <div className="go"><button className="btn main" disabled={reading}>{q.required || v ? 'Next' : 'Skip'}</button>
        {at > 0 && <button className="btn" type="button" onClick={() => goTo(at - 1)}>Back</button>}
        {hasKeyboard && !opts.length && q.type !== 'photo' && <small>{q.type === 'long' ? 'or press Ctrl + Enter' : 'or press Enter'}</small>}</div>
    </>
  }

  return (
    <dialog ref={dlg} id="form" aria-label="Leadership Body application" onCancel={e => { e.preventDefault(); onClose() }}
      onKeyDown={e => {
        const t = e.target as HTMLElement
        if (t.matches('textarea') && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); next() }
      }}>
      <div id="panel">
        <div className="top">
          <div className="bar" aria-hidden="true"><i style={{ width: `${(sent ? 1 : at / n) * 100}%` }} /></div>
          <span id="count" aria-live="polite">{sent ? '' : q ? `${at + 1} of ${n}` : 'Review'}</span>
          <button className="x" id="close" type="button" aria-label="Close the form. Your answers stay saved on this device." onClick={onClose}>×</button>
        </div>
        <form id="q" ref={form} noValidate className={back ? 'back' : ''} onSubmit={e => { e.preventDefault(); if (sent) return; if (q) next(); else send() }}>
          <div key={sent ? 'sent' : at}>{body}</div>
        </form>
      </div>
    </dialog>
  )
}
