import { useEffect, useRef, type RefObject } from 'react'

/** Runs `paint` on every frame while the element is on screen. People who prefer less motion get no frames at all. */
export function useFrames(element: RefObject<HTMLElement | null>, paint: (seconds: number, step: number) => void, on = true) {
  const latest = useRef(paint)
  latest.current = paint
  useEffect(() => {
    if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0, last = 0
    const loop = (t: number) => {
      latest.current(t / 1000, Math.min((t - last) / 1000, 0.05))
      last = t
      frame = requestAnimationFrame(loop)
    }
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame)
      if (e.isIntersecting) frame = requestAnimationFrame((t) => { last = t; loop(t) })
      // A jump down the page leaves no frame to finish on, so the last picture is painted here.
      else latest.current(performance.now() / 1000, 0)
    })
    seen.observe(element.current!)
    return () => { seen.disconnect(); cancelAnimationFrame(frame) }
  }, [on])
}
