import { useEffect, useRef, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { slides } from '../data/home'
import { isDark } from '../data/worlds'
import { drawMark, markSize, onDark, onLight } from '../mark3d'
import { useFrames } from '../useFrames'
import { useSlides } from '../useSlides'
import { Things } from './Things'

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const ease = (t: number) => t * t * (3 - 2 * t)
const TURN = Math.PI * 2

/** The first screen: one flat world per slide around the solid P. Scrolling tumbles the P into its place at the start of the flight. */
export function Opening() {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const seat = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const state = useRef({ spin: 0, wanted: 0, pull: 0, x: 0, y: 0, px: 0, py: 0 })
  // The P turns with the finger, and once around with every new slide.
  const { index, last, by, hands, show } = useSlides(stage, slides.length, (share) => { state.current.pull = -share * TURN * 0.6 }, (n) => { state.current.wanted += n * TURN })
  const slide = slides[index]
  const dark = isDark(slide.world)

  /** Puts the P where the page has scrolled to. */
  const paint = (seconds: number, dt: number) => {
    const el = canvas.current!, act = root.current!, s = state.current
    const high = act.offsetHeight / 2
    const at = -act.getBoundingClientRect().top / high
    const place = seat.current!.getBoundingClientRect()
    const goal = document.querySelector('.opening-logo')?.getBoundingClientRect()
    s.spin += (s.wanted + s.pull - s.spin) * (1 - Math.exp(-dt * (s.pull ? 14 : 5)))
    s.x += (s.px - s.x) * (1 - Math.exp(-dt * 6))
    s.y += (s.py - s.y) * (1 - Math.exp(-dt * 6))
    const go = goal ? ease(clamp(at / 0.92)) : 0
    const calm = 1 - go
    const from = { x: place.left + place.width / 2, y: place.top + place.height / 2, scale: place.height / markSize.height }
    // The still logo in the flight fills its box by height or by width, whichever is smaller. The picture is 900 by 1003.
    const fit = goal ? Math.min(goal.width / 900, goal.height / 1003) : 0
    const to = goal ? { x: goal.left + goal.width / 2 - 3.5 * fit, y: goal.top + goal.height / 2 + 0.5 * fit, scale: (998 * fit) / markSize.height } : from
    // The flight waits one screen further down, so its logo is not yet in place while the P travels.
    const down = goal && at < 1 ? document.querySelector('.journey-stage')!.getBoundingClientRect().top : 0
    const mix = (a: number, b: number) => a + (b - a) * go
    const scale = mix(from.scale, to.scale) * (1 - Math.sin(go * Math.PI) * 0.16)
    const size = el.clientWidth
    el.style.transform = `translate(${mix(from.x, to.x) - size / 2}px, ${mix(from.y, to.y - down) - size / 2}px)`
    el.style.opacity = String(clamp((1.94 - at) / 0.14))
    const ctx = el.getContext('2d')!
    const sharp = el.width / size
    const dip = Math.PI * 2 * go
    drawMark(ctx, el.width, scale * sharp, [dip + calm * (-0.16 - s.y * 0.25 + Math.sin(seconds * 0.9) * 0.05), s.spin + calm * (0.42 + s.x * 0.5 + Math.sin(seconds * 0.7) * 0.12) + Math.sin(go * Math.PI) * 0.9, calm * (0.06 + Math.sin(seconds * 0.6) * 0.03) + Math.sin(go * Math.PI) * 0.6], dark && go < 0.5 ? onDark : onLight)
    act.style.setProperty('--at', String(Math.max(0, at)))
  }
  useFrames(root, paint)

  // The first picture, and the only one for people who prefer less motion.
  useEffect(() => {
    const el = canvas.current!
    const size = () => {
      const place = seat.current!.getBoundingClientRect(), goal = document.querySelector('.opening-logo')?.getBoundingClientRect()
      const side = Math.ceil(Math.max(place.height, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.min(goal?.height ?? 0, (goal?.width ?? 0) * 1.12)) * 1.5)
      el.style.width = el.style.height = `${side}px`
      el.width = el.height = Math.round(side * Math.min(devicePixelRatio, 2))
      paint(0, 0)
    }
    size()
    window.addEventListener('resize', size)
    return () => window.removeEventListener('resize', size)
  }, [])
  // Without motion nothing repaints the P, so its colours follow the slide here.
  useEffect(() => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) paint(0, 0) }, [dark])

  return (
    <section ref={root} className="opening-act" aria-label="Welcome" onPointerMove={(e) => { if (e.pointerType === 'mouse') { state.current.px = e.clientX / innerWidth - 0.5; state.current.py = e.clientY / innerHeight - 0.5 } }}>
      <div ref={stage} className={`opening-stage world is-${slide.world.colour}`} data-tone={dark ? 'dark' : 'light'} {...hands}>
        {slides.map((s, i) => (i === index || i === last) && (
          <div key={s.name} className={`opening-slide world is-${s.world.colour}${last === null ? '' : i === index ? ' is-in' : ' is-out'}`} style={{ '--by': by } as CSSProperties}><Things world={s.world} /></div>
        ))}
        <div className="opening-words">
          <h1 className={slide.title ? 'sr' : undefined}>Automate any process in your business</h1>
          {slide.title && <p className="other">{slide.title.map((t) => <span key={t}>{t}</span>)}</p>}
        </div>
        <div ref={seat} className="opening-seat" />
        <div className="opening-pick">
          <div className={slide.links ? 'opening-links is-two' : 'opening-links'}>
            {(slide.links ?? [[slide.name, slide.to]]).map(([name, to], i) => <Link key={i} className="btn btn-world" to={to} draggable={false}><span key={name}>{name}</span></Link>)}
          </div>
          <div className="opening-dots">{slides.map((s, i) => <button key={s.name} aria-label={`Show ${s.name}`} aria-current={i === index} onClick={() => show(i)} />)}</div>
        </div>
      </div>
      <canvas ref={canvas} className="opening-mark" aria-hidden="true" />
    </section>
  )
}

export const Arrow = ({ back }: { back?: boolean }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={back ? 'M20 12H4M10 6l-6 6 6 6' : 'M4 12h16M14 6l6 6-6 6'} /></svg>
