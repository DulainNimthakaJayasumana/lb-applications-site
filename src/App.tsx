import { Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import Hero from '@/components/ui/perspective-tunnel-hero'
import { Bookshelf } from '@/components/ui/beui-bookshelf'
import Team from '@/components/ui/shadcn-studio-team-section-01'
import ApplyForm, { startWith } from './ApplyForm'
import Booklet from './Booklet'
import { bookletOf, daysLeft, FNS, markRead, OFFICE, SITE, type Fn } from './site'

const CLOTH = ['#ffffff', '#1d1d1f', '#b9d6f8', '#037ef3']
const OFFICES = ['fo', 'bo'] as const
const TM = FNS.find(f => f.id === 'tm')!
const CONTACTS = [{ ...SITE.lcp, role: 'LCP' }, { ...TM, name: TM.lcvp, role: 'LCVP TM' }]
const LIGHT = { backgroundImage: 'url("light.webp")' } // set here because the build breaks this link when a folder name has brackets
const days = daysLeft()
const deadline = days < 0 ? 'Applications are closed.' : days === 0 ? 'Applications close tonight.' : `${days} ${days === 1 ? 'day' : 'days'} left to apply.`

function useMedia(query: string) {
  const [on, set] = useState(() => matchMedia(query).matches)
  useEffect(() => { const m = matchMedia(query), f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [query])
  return on
}

const WhatsApp = ({ phone }: { phone: string }) => <a href={`https://wa.me/${phone.replace(/\D/g, '')}`} target="_blank" rel="noopener">WhatsApp {phone}</a>

function Tile({ f }: { f: Fn }) {
  return <li id={f.id} className="tile">
    <h4>{f.name}</h4>
    <p className="full">{f.full}</p>
    <p>{f.about}</p>
    {f.roles && <p className="fine">Open roles: {f.roles.map(r => r.name + (r.places > 1 ? ` (${r.places})` : '')).join(', ')}</p>}
    <p className="lead"><b>{f.lcvp}</b><span>LCVP {f.name}</span>
      {f.phone && <WhatsApp phone={f.phone} />}</p>
    <p className="links">{bookletOf(f.id) && <a href={`#read-${f.id}`} aria-label={`Open the ${f.name} booklet`}>Open the booklet</a>}
      <a href="#apply" data-fn={f.id} aria-label={`Apply for ${f.name}`}>Apply</a></p>
  </li>
}

function Shelf() {
  const narrow = useMedia('(max-width:820px)')
  const [open, setOpen] = useState<string | null>(null)
  const [sound, setSound] = useState(false)
  const f = FNS.find(f => f.id === open)
  const rows = narrow ? OFFICES.map(o => FNS.filter(f => f.office === o)) : [FNS]
  return <section id="booklets" className="band grey">
    <div className="wrap">
      <h2>The booklets.</h2>
      <p className="sub">Roles, skills and dates for each function. Read yours before you apply.</p>
      {rows.map((row, r) => <div className="shelf" key={r}>
        <Bookshelf value={open} onValueChange={setOpen} sound={sound} height={narrow ? 236 : 360} coverRatio={640 / 720} gap={narrow ? 2 : 4}
          labels={{ label: rows.length > 1 ? OFFICE[row[0].office] + ' booklets' : 'Booklets' }}
          books={row.map(f => ({ id: f.id, title: f.name, color: CLOTH[FNS.indexOf(f) % CLOTH.length], coverImage: `covers/${f.id}.webp`, thickness: narrow ? 36 : 43 }))} />
        <div className="plank" />
      </div>)}
      <div className="pulled" aria-live="polite">{f && <div key={f.id} className="swap">
        <h3>{f.name}</h3>
        <p>{bookletOf(f.id) ? `${f.lcvp}, LCVP ${f.name}` : 'This booklet is coming soon.'}</p>
        <div className="row">{bookletOf(f.id) && <a className="btn quiet" href={`#read-${f.id}`}>Open the booklet</a>}<a className="btn" href="#apply" data-fn={f.id}>Apply for {f.name}</a></div>
      </div>}</div>
      <button className="mute" onClick={() => setSound(!sound)} aria-pressed={sound}>{sound ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}Shelf sounds {sound ? 'on' : 'off'}</button>
    </div>
  </section>
}

export default function App() {
  const [hash, setHash] = useState(location.hash)
  const openedHere = useRef(false)
  const reading = hash.startsWith('#read-') ? FNS.find(f => bookletOf(f.id) && '#read-' + f.id === hash) : undefined
  const modal = hash === '#apply' || !!reading

  useEffect(() => {
    // The page is drawn after the browser looked for the link's target, so go there now.
    if (/^#[\w-]+$/.test(location.hash)) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    const route = () => setHash(location.hash)
    addEventListener('hashchange', route)
    return () => removeEventListener('hashchange', route)
  }, [])
  useEffect(() => { document.documentElement.classList.toggle('modal', modal) }, [modal])

  // The form and booklets are places (#apply, #read-mkt), so the phone's Back button closes them and the links can be shared.
  const close = () => { if (openedHere.current) { openedHere.current = false; history.back() } else location.hash = 'home' }
  const click = (e: MouseEvent) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href="#apply"],a[href^="#read-"]')
    if (!a) return
    if (a.dataset.fn) startWith(a.dataset.fn)
    if (a.dataset.fn && a.closest('.tile')) markRead(a.dataset.fn) // Apply on a function's own box goes straight to the form
    if (reading) { e.preventDefault(); location.replace(a.hash) } // swap the booklet for the form, so Back leaves both
    else openedHere.current = true
  }

  return <div onClick={click}>
    <a className="skip" href="#functions">Skip to the functions</a>
    <div inert={modal}>
      <header><div>
        <a className="logo" href="#home"><img src="logo.png" alt="AIESEC in USJ, home" width="60" height="31" /></a>
        <nav aria-label="Main"><a href="#functions">Functions</a><a href="#booklets">Booklets</a><a href="#timeline">Timeline</a><a href="#team">Executive Board</a></nav>
        <a className="btn small" href="#apply">Apply</a>
      </div></header>

      <main>
        <Hero id="home" style={LIGHT} images={SITE.photos.length ? SITE.photos.map(p => 'photos/' + p) : FNS.map(f => `covers/${f.id}.webp`)}>
          <p className="eyebrow">Leadership Body, Summer 27.28</p>
          <h1>Step up.</h1>
          <p className="sub">Six months. Fifteen functions. One team at AIESEC in USJ.</p>
          <div className="row"><a className="btn quiet" href="#booklets">Read the booklets</a><a className="btn" href="#apply">Apply now</a></div>
          <p className="fine">{deadline}</p>
        </Hero>

        <section className="statement" aria-label="What you will do"><p><span>Lead a team.</span> <span>Own a function.</span> <span>Shape what AIESEC in USJ does next.</span></p></section>

        <section id="functions" className="band">
          <div className="wrap">
            <h2>Find your function.</h2>
            {OFFICES.map(o => <div key={o} className="office"><h3>{OFFICE[o]}</h3><ul className="tiles">{FNS.filter(f => f.office === o).map(f => <Tile key={f.id} f={f} />)}</ul></div>)}
          </div>
        </section>

        <Shelf />

        <section id="timeline" className="band ink">
          <div className="wrap">
            <h2>Four dates to remember.</h2>
            <ol className="dates">{SITE.timeline.map(t => <li key={t.date}><b>{t.date.split(/(\d+)(st|nd|rd|th)/).map((s, i) => i % 3 === 2 ? <sup key={i}>{s}</sup> : s)}</b><h3>{t.what}</h3><p>{t.more}</p></li>)}</ol>
          </div>
        </section>

        <section id="team" className="band grey">
          <div className="wrap">
            <h2>Meet the Executive Board.</h2>
            <p className="sub">Click on a person to go to their LinkedIn.</p>
            <Team className="mt-14" teamMembers={[{ ...SITE.lcp, role: 'LCP' }, ...FNS.map(f => ({ name: f.lcvp, role: 'LCVP ' + f.name, image: f.photo, href: f.linkedin }))]} />
          </div>
        </section>

        <section className="closing" style={LIGHT}>
          <h2>Ready when you are.</h2>
          <p className="sub">One question at a time. Your answers are saved on your device as you go.</p>
          <div className="row"><a className="btn quiet" href="#booklets">Read the booklets</a><a className="btn" href="#apply">Apply now</a></div>
        </section>
      </main>

      <footer><div className="wrap">
        <div className="foot">
          <div><a className="logo" href="#home"><img src="logo.png" alt="AIESEC in USJ, back to the top" width="360" height="183" /></a><p>Leadership Body applications for Summer 27.28.</p></div>
          <nav aria-labelledby="ft-explore"><h2 id="ft-explore">Explore</h2><a href="#home">Home</a><a href="#functions">Functions</a><a href="#booklets">Booklets</a></nav>
          <nav aria-labelledby="ft-part"><h2 id="ft-part">Take part</h2><a href="#apply">Apply now</a><a href="#timeline">Timeline</a><a href="#team">Executive Board</a></nav>
          <div role="group" aria-labelledby="ft-contact"><h2 id="ft-contact">Contact</h2>{CONTACTS.map(c => <p key={c.role}><b>{c.name}</b>{c.role}
            {c.phone && <WhatsApp phone={c.phone} />}{c.email && <a href={`mailto:${c.email}`}>{c.email}</a>}</p>)}</div>
        </div>
        <div className="legal"><strong>Made with 💙 by EB 27.28</strong></div>
      </div></footer>
    </div>

    {hash === '#apply' && <ApplyForm onClose={close} />}
    {reading && <Booklet key={reading.id} fn={reading} onClose={close} />}
  </div>
}
