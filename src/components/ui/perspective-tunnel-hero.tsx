import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

type Stage = { width: number; height: number; textW: number; textH: number; isMobile: boolean }
const GAP = 26 // clear space around the text, in pixels
type Pointer = { x: MotionValue<number>; y: MotionValue<number> }
const SPRING = { stiffness: 60, damping: 25, mass: 0.5 }

function TunnelCard({ src, index, total, progress, pointer, stage }: { src: string; index: number; total: number; progress: MotionValue<number>; pointer: Pointer; stage: Stage }) {
  const span = Math.min(0.55, 5 / total) // share of the scroll one picture needs to fly past, so about six show at once
  const start = (index / total) * (1 - span)
  const [far, near, eye] = stage.isMobile ? [-1200, 350, 900] : [-1700, 500, 1200]
  const local = useTransform(progress, [start, start + span], [0, 1])
  const z = useTransform(local, [0, 1], [far, near])
  const opacity = useTransform(local, [0, 0.18, 0.82, 0.98], [0, 1, 1, 0])
  const angle = index * 137.5 * (Math.PI / 180) // golden angle: spreads the pictures evenly around the text
  const cos = Math.cos(angle), sin = Math.sin(angle)
  const tilt = (index % 2 ? -1 : 1) * (2 + (index % 5)), lean = Math.abs(tilt) * (Math.PI / 180)
  const width = Math.min(stage.isMobile ? 150 : 250, stage.width * (stage.isMobile ? 0.38 : 0.18), stage.height * 0.28), height = width * 1.25
  const halfW = (width * Math.cos(lean) + height * Math.sin(lean)) / 2, halfH = (height * Math.cos(lean) + width * Math.sin(lean)) / 2
  // Each picture keeps to one side of the text, wherever the screen has room, and moves out as it grows. So it never covers a word.
  const roomBeside = stage.width - stage.textW > 240, roomAbove = stage.height - stage.textH > 240
  const beside = roomBeside && (!roomAbove || Math.abs(cos) > 0.6)
  const transform = useTransform([z, pointer.x, pointer.y], ([depth, px, py]: number[]) => {
    const scale = eye / (eye - depth), pan = stage.isMobile ? 0 : 14, t = (depth - far) / (near - far), drift = 40 * t * t
    const x = beside ? (cos < 0 ? -1 : 1) * (stage.textW / 2 + GAP + halfW * scale + drift) : cos * stage.width * 0.42
    const y = beside ? sin * stage.height * 0.36 : (sin < 0 ? -1 : 1) * (stage.textH / 2 + GAP + halfH * scale + drift)
    return `translate3d(calc(-50% + ${(x - px * pan) / scale}px), calc(-50% + ${(y - py * pan) / scale}px), ${depth}px) rotateZ(${tilt}deg)`
  })
  return <motion.div style={{ width, transform, opacity }} className="absolute left-1/2 top-1/2 aspect-[4/5] overflow-hidden rounded-2xl shadow-2xl shadow-slate-900/20 will-change-transform">
    <img src={src} alt="" draggable={false} className="h-full w-full object-cover" />
  </motion.div>
}

/** Pictures fly past the text as the page scrolls. Scrolling is never blocked, so it also works by touch. */
export default function PerspectiveTunnelHero({ images, id, style, children }: { images: string[]; id: string; style?: CSSProperties; children: ReactNode }) {
  const section = useRef<HTMLElement>(null), text = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion() ?? false
  const [stage, setStage] = useState<Stage>({ width: innerWidth, height: innerHeight, textW: innerWidth, textH: innerHeight / 2, isMobile: innerWidth < 768 })
  useEffect(() => {
    const el = section.current!.firstElementChild!, words = text.current!
    const seen = new ResizeObserver(() => setStage({ width: el.clientWidth, height: el.clientHeight, textW: words.offsetWidth, textH: words.offsetHeight, isMobile: el.clientWidth < 768 }))
    seen.observe(el); seen.observe(words)
    return () => seen.disconnect()
  }, [])

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 80, damping: 30, restDelta: 0.0001 })
  const still = useMotionValue(0)
  const progress = useTransform(reduce ? still : smooth, [0, 1], [0.3, 1]) // begins part-way in, so the first screen already has pictures

  const rawX = useMotionValue(0), rawY = useMotionValue(0)
  const pointer = { x: useSpring(rawX, SPRING), y: useSpring(rawY, SPRING) }
  useEffect(() => {
    if (reduce) return
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { rawX.set((e.clientX / innerWidth - 0.5) * 2); rawY.set((e.clientY / innerHeight - 0.5) * 2) } }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [reduce, rawX, rawY])

  return <section ref={section} id={id} className="tunnel" style={{ ...style, height: reduce ? '100svh' : '260svh' }}>
    <div className="sticky top-0 flex h-svh items-center justify-center overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ perspective: stage.isMobile ? 900 : 1200 }}>
        <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
          {images.map((src, i) => <TunnelCard key={src} src={src} index={i} total={images.length} progress={progress} pointer={pointer} stage={stage} />)}
        </div>
      </div>
      <div ref={text} className="tunnel-text">{children}</div>
    </div>
  </section>
}
