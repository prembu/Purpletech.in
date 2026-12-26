import { useState } from 'react'
import { Link } from 'react-router'
import type { Scenario } from '../data/types'
import { Sim, type Entry } from './Sim'

/** A sample process in which the visitor makes the decisions and the system does the rest. */
export function ProcessDesk({ scenario, about }: { scenario: Scenario; about: string }) {
  const { turns } = scenario
  const [at, setAt] = useState(0)
  const [picks, setPicks] = useState<number[]>([])
  const [refused, setRefused] = useState(-1)
  const turn = turns[at]
  const picked = turn?.choices[picks[at]]
  const said = turn?.choices[refused] ?? picked

  const log: Entry[] = turns.flatMap((x, i) => {
    const c = x.choices[picks[i]]
    return c ? [{ by: 'you' as const, text: `${x.name}: ${c.label}` }, ...c.auto.map((text) => ({ by: 'system' as const, text }))] : []
  })
  const you = log.filter((e) => e.by === 'you').length
  const go = (i: number) => { setRefused(-1); setPicks(picks.slice(0, i + 1)); setAt(i) }
  const choose = (i: number) => {
    if (turn.choices[i].stop) return setRefused(i)
    setRefused(-1)
    setPicks([...picks.slice(0, at), i])
  }

  return (
    <Sim title={scenario.title} stages={[...turns.map((x): [string, string] => [x.name, x.owner]), ['Done', 'Everyone']]} at={at} onStage={go} log={log} note={scenario.note}>
      {turn ? (
        <>
          <h2>{turn.ask}</h2>
          <p>{turn.text}</p>
          <div className="picks">
            {turn.choices.map((c, i) => (
              <button key={c.label} className={`pick${picks[at] === i && refused < 0 ? ' is-picked' : ''}${refused === i ? ' is-wrong' : ''}`} aria-pressed={picks[at] === i} onClick={() => choose(i)}><b>{c.label}</b><small>{c.note}</small></button>
            ))}
          </div>
          <p className={`reply${said ? ' is-on' : ''}${refused >= 0 ? ' is-stop' : ''}`} role="status">{said ? <><b>{refused >= 0 ? 'Not this way' : 'Done'}</b>{said.then}</> : 'Choose one to see what happens.'}</p>
          <button className="btn" disabled={!picked || refused >= 0} onClick={() => { setRefused(-1); setAt(at + 1) }}>{at + 1 < turns.length ? `Next: ${turns[at + 1].name.toLowerCase()}` : 'See the result'}</button>
        </>
      ) : (
        <>
          <h2>{scenario.end}</h2>
          <div className="score"><p><b>{log.length - you}</b>steps ran by themselves</p><p><b>{you}</b>were yours</p></div>
          <p>{scenario.endText}</p>
          <div className="actions"><Link className="btn" to={`/contact?about=${about}`}>Show me this with our process</Link><button className="btn btn-outline" onClick={() => { setPicks([]); setRefused(-1); setAt(0) }}>Try other choices</button></div>
        </>
      )}
    </Sim>
  )
}
