import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent, type RefObject } from 'react'

const REST = 4500

/**
 * Slides that move by themselves, by touch, by mouse and by a sideways swipe on a trackpad.
 * While a finger pulls, `--drag` on the element holds the distance in pixels and `pull` tells it as a share of the width.
 */
export function useSlides(element: RefObject<HTMLElement | null>, count: number, pull: (share: number) => void, turned: (by: number) => void) {
  const [{ index, last, by }, setAt] = useState<{ index: number; last: number | null; by: number }>({ index: 0, last: null, by: 1 })
  const held = useRef(false)
  const hand = useRef({ id: -1, x: 0, time: 0, moved: false })
  const step = useCallback((n: number) => {
    if (!n) return
    setAt((s) => ({ index: (s.index + n + count) % count, last: s.index, by: Math.sign(n) }))
    turned(Math.sign(n))
  }, [])
  const drag = (x: number) => {
    element.current!.style.setProperty('--drag', `${x}px`)
    pull(x / element.current!.offsetWidth)
  }

  // By itself, as long as the first screen is in view and nobody is holding it.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => {
      const el = element.current!
      const away = el.getBoundingClientRect().top < -40 || document.hidden || scrollY > innerHeight * 0.15
      if (!away && !held.current && !el.querySelector(':focus-visible, .btn:hover')) step(1)
    }, REST)
    return () => clearInterval(timer)
  }, [index])

  // A sideways swipe on a trackpad. One swipe sends many events, so the next one counts only after a short silence.
  useEffect(() => {
    const el = element.current!
    let sum = 0, used = false, quiet = 0
    const swipe = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      clearTimeout(quiet)
      quiet = window.setTimeout(() => { sum = 0; used = false }, 160)
      sum += e.deltaX
      if (used || Math.abs(sum) < 40) return
      used = true
      step(Math.sign(sum))
    }
    el.addEventListener('wheel', swipe, { passive: false })
    return () => { el.removeEventListener('wheel', swipe); clearTimeout(quiet) }
  }, [])

  const end = (e: PointerEvent, turn: boolean) => {
    const h = hand.current
    if (e.pointerId !== h.id) return
    h.id = -1
    held.current = false
    element.current!.classList.remove('is-held')
    drag(0)
    const x = e.clientX - h.x
    const fast = Math.abs(x) / Math.max(e.timeStamp - h.time, 1) > 0.4
    if (turn && h.moved && Math.abs(x) > (fast ? 24 : 70)) step(x < 0 ? 1 : -1)
  }
  const hands = {
    onPointerDown: (e: PointerEvent) => {
      if (!e.isPrimary || e.button) return
      hand.current = { id: e.pointerId, x: e.clientX, time: e.timeStamp, moved: false }
      held.current = true
    },
    onPointerMove: (e: PointerEvent) => {
      const h = hand.current
      if (e.pointerId !== h.id) return
      const x = e.clientX - h.x
      if (!h.moved && Math.abs(x) > 8) {
        h.moved = true
        element.current!.setPointerCapture(h.id)
        element.current!.classList.add('is-held')
      }
      if (h.moved) drag(x)
    },
    onPointerUp: (e: PointerEvent) => end(e, true),
    // The browser takes over when the finger scrolls up or down.
    onPointerCancel: (e: PointerEvent) => end(e, false),
    // A swipe that starts on the button must not open its page.
    onClickCapture: (e: MouseEvent) => { if (hand.current.moved) { e.preventDefault(); e.stopPropagation(); hand.current.moved = false } },
  }
  return { index, last, by, hands, show: (i: number) => { if (i !== index) step(i - index) } }
}
