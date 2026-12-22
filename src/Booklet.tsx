// The page-flip reader. A wide screen shows each slide as an open spread, a phone shows one slide per page.
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Book, { type BookHandle } from '@/components/ui/book-slider'
import { bookletOf, hasRead, markRead, type Fn } from './site'

const nn = (n: number) => String(n).padStart(2, '0')

export default function Booklet({ fn, onClose }: { fn: Fn; onClose: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null), book = useRef<BookHandle>(null)
  const [slide, setSlide] = useState(0) // 0 is the cover, shared by both layouts
  const [size, setSize] = useState([innerWidth, innerHeight])
  const dir = `booklets/${fn.id}/`, text = bookletOf(fn.id)

  useEffect(() => {
    dlg.current!.showModal()
    const resize = () => setSize([innerWidth, innerHeight])
    addEventListener('resize', resize)
    return () => removeEventListener('resize', resize)
  }, [])

  const [w, h] = size, single = w < 700
  const [side, above] = h <= 560 ? [200, 16] : single ? [24, 200] : [150, 236] // room kept for the controls, which sit beside the book on a sideways phone
  const wide = Math.floor(Math.min(w - side, (h - above) * 16 / 9, 1500) / 2) * 2
  const high = Math.round(wide * 9 / 16)
  const last = text.length - 1 // slide 1 is the cover, so the inside runs from slide 2
  const img = (n: number, side: 'L' | 'R') => <img src={`${dir}${nn(n)}${side}.webp`} alt="" draggable={false} />
  const inside = Array.from({ length: last }, (_, i) => i + 2)
  const pages = single
    ? [1, ...inside].map(n => <>{img(n, 'L')}{img(n, 'R')}</>)
    : [<img src={`covers/${fn.id}.webp`} alt="" draggable={false} />, ...inside.flatMap(n => [img(n, 'L'), img(n, 'R')]), <div className="back"><img src="logo.png" alt="" draggable={false} /></div>]
  const end = single ? last : last + 1
  const words = text[slide]
  const [done, setDone] = useState(hasRead(fn.id))
  useEffect(() => { if (slide >= last) { markRead(fn.id); setDone(true) } }, [slide, last, fn.id])

  return (
    <dialog ref={dlg} id="reader" aria-label={`${fn.name} booklet`} onCancel={e => { e.preventDefault(); onClose() }}
      onKeyDown={e => { if (e.key === 'ArrowRight') book.current?.pageFlip()?.flipNext(); if (e.key === 'ArrowLeft') book.current?.pageFlip()?.flipPrev() }}>
      <div className="reader-top">
        <h2>{fn.name}</h2>
        {done ? <a className="btn main" href="#apply" data-fn={fn.id}>Apply now</a> : <span className="fine">Read to the last page to apply</span>}
        <button className="btn square" onClick={onClose} aria-label="Close the booklet"><X aria-hidden /></button>
      </div>
      <div className="reader-stage">
        <div className="spread" style={{ width: wide, height: high, transform: single || (slide > 0 && slide < end) ? 'none' : `translateX(${slide ? 25 : -25}%)` }}>
          <Book key={`${wide}-${single}`} ref={book} pages={pages} width={single ? wide : wide / 2} height={high} single={single}
            startPage={single ? Math.min(slide, last) : Math.max(0, slide * 2 - 1)} onPage={p => setSlide(single ? p : Math.ceil(p / 2))} />
        </div>
        <div className="reader-nav">
          <button className="btn square" onClick={() => book.current?.pageFlip()?.flipPrev()} disabled={!slide} aria-label="Previous page"><ChevronLeft aria-hidden /></button>
          <span aria-live="polite">{slide === 0 ? 'Cover' : slide > last ? 'Back cover' : `Page ${slide} of ${last}`}</span>
          <button className="btn square" onClick={() => book.current?.pageFlip()?.flipNext()} disabled={slide >= end} aria-label="Next page"><ChevronRight aria-hidden /></button>
        </div>
        {!!words?.length && slide > 0 && <details className="words" open={single}><summary>Read this page as text</summary>{words.map((p, i) => <p key={i}>{p}</p>)}</details>}
      </div>
    </dialog>
  )
}
