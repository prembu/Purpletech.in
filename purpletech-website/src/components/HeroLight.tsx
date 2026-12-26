import { useEffect, useRef } from 'react'
import { paint } from '../light'
import type { Light } from '../data/types'

/** Moving light over the photograph at the top of a solution page. Each solution has its own drawing. */
export function HeroLight({ kind }: { kind: Light }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current!
    const c = el.getContext('2d')
    if (!c) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0, last = 0, clock = 0
    const draw = () => {
      const w = el.clientWidth, h = el.clientHeight, scale = Math.min(devicePixelRatio, 2)
      if (el.width !== Math.round(w * scale) || el.height !== Math.round(h * scale)) { el.width = Math.round(w * scale); el.height = Math.round(h * scale) }
      c.setTransform(scale, 0, 0, scale, 0, 0)
      c.clearRect(0, 0, w, h)
      // Keep clear of the words: they stand on the left on wide screens and at the bottom on phones.
      const upright = w < 861
      paint(kind, c, upright ? { x: 0, y: 70, w, h: innerHeight * 0.52 - 96 } : { x: w * 0.42, y: 90, w: w * 0.58, h: h * 0.62 }, clock)
    }
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      const gap = now - last
      if (gap < 30) return
      last = now
      clock += Math.min(gap, 100) / 1000
      draw()
    }
    if (still) {
      clock = 6
      draw()
      addEventListener('resize', draw)
      return () => removeEventListener('resize', draw)
    }
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame)
      if (e.isIntersecting) frame = requestAnimationFrame(loop)
    })
    seen.observe(el)
    return () => { seen.disconnect(); cancelAnimationFrame(frame) }
  }, [kind])
  return <canvas ref={canvas} className="hero-light" aria-hidden="true" />
}
