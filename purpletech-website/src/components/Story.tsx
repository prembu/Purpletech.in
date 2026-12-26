import { useEffect, useRef, useState } from 'react'

/** A short story that moves on by itself once it is seen, or by tapping a step. */
export function Story({ steps }: { steps: { who: string; does: string }[] }) {
  const root = useRef<HTMLOListElement>(null)
  const [at, setAt] = useState(-1)
  const [seen, setSeen] = useState(false)
  const [held, setHeld] = useState(false)
  useEffect(() => {
    const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); eye.disconnect() } }, { threshold: 0.4 })
    eye.observe(root.current!)
    return () => eye.disconnect()
  }, [])
  useEffect(() => {
    if (!seen || held || at >= steps.length - 1) return
    const t = setTimeout(() => setAt(at + 1), at < 0 ? 300 : 2400)
    return () => clearTimeout(t)
  }, [seen, held, at])
  return (
    <ol className="story" ref={root}>
      {steps.map((x, i) => (
        <li key={x.does} className={i === at ? 'is-now' : i < at ? 'is-done' : ''}>
          <button aria-current={i === at ? 'step' : undefined} onClick={() => { setHeld(true); setAt(i) }}><b>{x.who}</b><span>{x.does}</span></button>
        </li>
      ))}
    </ol>
  )
}
