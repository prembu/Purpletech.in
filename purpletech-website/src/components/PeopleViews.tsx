import { useState } from 'react'

interface Person { who: string; screen: string; can: [string, string][] }

/** One phone, a different screen for each person. */
export function PeopleViews({ people }: { people: Person[] }) {
  const [at, setAt] = useState(0)
  const [done, setDone] = useState<string[]>([])
  return (
    <section className="section wrap" id="people">
      <div className="views">
        <div>
          <h2>Sign in as anyone</h2>
          <p className="lead">Everyone uses the same system and sees the part that is theirs. Pick a person, then tap what they need to do.</p>
          <div className="chips" role="group" aria-label="Person">{people.map((p, i) => <button key={p.who} aria-pressed={i === at} onClick={() => setAt(i)}>{p.who}</button>)}</div>
        </div>
        <div className="phone">
          {people.map((p, i) => (
            <div key={p.who} hidden={i !== at}>
              <p className="phone-top"><span>{p.who}</span><b>{p.screen}</b></p>
              <ul>{p.can.map(([task, answer]) => {
                const ok = done.includes(task)
                return <li key={task}><button aria-pressed={ok} onClick={() => setDone(ok ? done.filter((t) => t !== task) : [...done, task])}><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" /><path d="m6.5 10.3 2.4 2.4 4.8-5.2" /></svg><span><b>{task}</b><small>{ok ? answer : 'Tap to do it'}</small></span></button></li>
              })}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
