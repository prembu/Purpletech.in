import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { servicePath, services } from '../data/services'
import { worlds } from '../data/worlds'
import { useFrames } from '../useFrames'
import { Art } from './Art'
import { Robot } from './Robot'

const last = services.length
/** Rests on each card for a while, then swings to the next one. */
const ease = (p: number) => {
  const i = Math.min(Math.floor(p), last - 1)
  const t = Math.min(Math.max((p - i - 0.2) / 0.6, 0), 1)
  return i + t * t * (3 - 2 * t)
}

/** The services on a large wheel. Each card swings in over the robot and out again. On phones they hang below each other. */
export function Wheel() {
  const root = useRef<HTMLElement>(null)
  const [live, setLive] = useState(false)
  const now = useRef(0)
  useEffect(() => {
    const wide = matchMedia('(min-width: 861px) and (prefers-reduced-motion: no-preference)')
    const set = () => setLive(wide.matches)
    set()
    wide.addEventListener('change', set)
    return () => wide.removeEventListener('change', set)
  }, [])
  useFrames(root, (_, dt) => {
    const el = root.current!
    const wanted = Math.min(Math.max(-el.getBoundingClientRect().top / (el.offsetHeight - innerHeight), 0), 1) * last
    now.current += (wanted - now.current) * (1 - Math.exp(-dt * 9))
    const at = ease(now.current)
    el.querySelectorAll<HTMLElement>('.wheel-item').forEach((item, i) => {
      const gap = i - at
      item.style.transform = `rotate(${gap * 32}deg)`
      item.style.visibility = Math.abs(gap) < 1.6 ? 'visible' : 'hidden'
    })
    el.querySelector<HTMLElement>('.wheel-robot')!.style.rotate = `${Math.sin(at * Math.PI * 2) * 7}deg`
  }, live)
  /** Keyboard users reach a card with Tab, so the wheel turns to it. */
  const turnTo = (i: number) => {
    const el = root.current!
    if (live && Math.abs(now.current - i) > 0.6) window.scrollTo({ top: el.offsetTop + ((el.offsetHeight - innerHeight) * i) / last })
  }
  return (
    <section ref={root} className={live ? 'wheel is-live' : 'wheel'} aria-label="Services">
      <div className="wheel-stage">
        <div className="wheel-item wheel-head"><h2>Services</h2><p>Websites and applications with AI built in, and people who stay with you.</p><Link className="btn" to="/services">All services</Link></div>
        {services.map((s, i) => (
          <div className="wheel-item" key={s.slug}>
            <Link className="hang" to={servicePath(s)} onFocus={(e) => e.target.matches(':focus-visible') && turnTo(i + 1)}>
              <h3>{s.name}</h3>
              <div><p>{s.short}</p><Art name={worlds[s.slug].things[1]} /></div>
            </Link>
          </div>
        ))}
        <Robot pose="lift" className="wheel-robot" />
      </div>
    </section>
  )
}
