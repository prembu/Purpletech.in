import { useEffect, useRef, useState } from 'react'
import { processes, type Doer } from '../data/automation'

const doer: Record<Doer, string> = { ai: 'AI', system: 'Automatic', person: 'Your team' }
const icons: Record<Doer, string> = {
  ai: 'M12 3.5c.7 4.6 3.3 7.2 8 8-4.7.8-7.3 3.4-8 8-.7-4.6-3.3-7.2-8-8 4.7-.8 7.3-3.4 8-8Z',
  system: 'M13.5 3 5 13.5h6L10.5 21 19 10.5h-6Z',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8.5c.6-4 3.5-6 7.5-6s6.9 2 7.5 6',
}

/** A sample process that runs step by step and stops where a person has to decide. */
export function AutoRun() {
  const root = useRef<HTMLDivElement>(null)
  const [chosen, setChosen] = useState(0)
  /** The step being worked on. -1 means it has not started. */
  const [at, setAt] = useState(-1)
  const p = processes[chosen]
  const finished = at >= p.steps.length
  const waiting = p.steps[at]?.by === 'person'

  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      setAt((a) => Math.max(a, 0))
      seen.disconnect()
    }, { threshold: 0.35 })
    seen.observe(root.current!)
    return () => seen.disconnect()
  }, [])
  useEffect(() => {
    if (at < 0 || finished || waiting) return
    const timer = setTimeout(() => setAt((a) => a + 1), 1300)
    return () => clearTimeout(timer)
  }, [at, chosen])

  return (
    <div className="run" ref={root}>
      <div className="run-pick" role="group" aria-label="Choose a process">
        {processes.map((x, i) => <button key={x.id} aria-pressed={i === chosen} onClick={() => { setChosen(i); setAt(0) }}>{x.name}</button>)}
      </div>
      <div className="run-body">
        <div className="run-flow">
          <p className="run-start">{p.start}</p>
          <ol key={p.id}>
            {p.steps.map((s, i) => (
              <li key={s.does} className={`by-${s.by}${i < at ? ' is-done' : i === at ? ' is-now' : ''}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[s.by]} /></svg>
                <div>
                  <span>{doer[s.by]}</span>
                  <b>{s.does}</b>
                  <small>{i < at ? s.result : i === at ? (s.by === 'person' ? 'Waiting for one tap' : 'Working') : 'Next'}</small>
                </div>
                {i === at && s.ask && <button className="btn btn-light btn-small" onClick={() => setAt(at + 1)}>{s.ask}</button>}
              </li>
            ))}
          </ol>
          <div className="run-end" role="status">{finished && <><p>{p.done}</p><button className="btn btn-line btn-small" onClick={() => setAt(0)}>Run it again</button></>}</div>
        </div>
        <div className="run-hand">
          <h3>The same work by hand</h3>
          <ul>{p.byHand.map((h, i) => <li key={h} className={i < at ? 'is-gone' : ''}>{h}</li>)}</ul>
        </div>
      </div>
      <p className="run-note">Sample processes, to show how it feels. Yours is built around your own rules.</p>
    </div>
  )
}
