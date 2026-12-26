import { useEffect, useRef, useState } from 'react'
import { story } from '../data/automation'
import { Photo } from './Photo'

/** How much larger each photograph is than the one inside it. */
const STEP = 6
const last = story.length - 1

/** Rest on each photograph for a while, then fall into the next one. */
const ease = (p: number) => {
  const i = Math.min(Math.floor(p), last - 1)
  const t = Math.min(Math.max((p - i - 0.22) / 0.7, 0), 1)
  return i + t * t * (3 - 2 * t)
}

/** A scroll story in which every photograph holds the next one, so the visitor falls from picture to picture. */
export function Dive() {
  const root = useRef<HTMLElement>(null)
  const [live, setLive] = useState(false)
  /** The photographs lie inside each other, so all of them are fetched together, a little before the visitor gets here. */
  const [near, setNear] = useState(false)
  useEffect(() => { setLive(!matchMedia('(prefers-reduced-motion: reduce)').matches) }, [])
  useEffect(() => {
    const coming = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); coming.disconnect() } }, { rootMargin: '150% 0px' })
    coming.observe(root.current!)
    return () => coming.disconnect()
  }, [])
  useEffect(() => {
    if (!live) return
    const el = root.current!
    const layers = [...el.querySelectorAll<HTMLElement>('.dive-photo')]
    const words = [...el.querySelectorAll<HTMLElement>('.dive-words')]
    let frame = 0, now = 0
    const wanted = () => Math.min(Math.max(-el.getBoundingClientRect().top / (el.offsetHeight - innerHeight), 0), 1) * last
    const paint = () => {
      const at = ease(now)
      layers.forEach((layer, i) => {
        const gap = at - i
        const shown = gap > -2 && gap < 1
        layer.style.visibility = shown ? 'visible' : 'hidden'
        if (!shown) return
        const scale = STEP ** gap
        layer.style.transform = `scale(${scale})`
        // Corners look the same size at any scale and are gone once the photograph fills the screen.
        layer.style.borderRadius = gap < 0 ? `${Math.min(-gap * 4, 1) * 22 / scale}px` : '0'
      })
      words.forEach((w, i) => {
        const show = Math.max(0, 1 - Math.max(0, Math.abs(at - i) - 0.06) / 0.2)
        w.style.opacity = String(show)
        w.style.visibility = show > 0.02 ? 'visible' : 'hidden'
        w.style.transform = `translateY(${(i - at) * 90}px)`
      })
    }
    const loop = () => {
      const gap = wanted() - now
      now = Math.abs(gap) < 0.0005 ? now + gap : now + gap * 0.16
      paint()
      frame = requestAnimationFrame(loop)
    }
    now = wanted()
    paint()
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame)
      if (e.isIntersecting) frame = requestAnimationFrame(loop)
    })
    seen.observe(el)
    return () => { seen.disconnect(); cancelAnimationFrame(frame) }
  }, [live])

  return (
    <section ref={root} className={live ? 'dive is-live' : 'dive'} aria-label="How an automated process runs" data-tone="dark">
      <div className="dive-stage">
        {story.map((s, i) => (
          <div className="dive-step" key={s.photo}>
            <div className="dive-photo" style={live ? { zIndex: i } : undefined}><Photo name={s.photo} eager={live && near} /></div>
            <div className="dive-words"><div className="wrap"><h2>{s.name}</h2><p className="lead">{s.text}</p></div></div>
          </div>
        ))}
      </div>
    </section>
  )
}
