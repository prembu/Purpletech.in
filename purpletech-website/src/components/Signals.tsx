import { useState } from 'react'

interface Level { from: number; name: string; text: string; tells: string[] }

/** Tick what happened and see at what point the system calls somebody. */
export function Signals({ id, title, text, signs, levels }: { id: string; title: string; text: string; signs: [string, number][]; levels: Level[] }) {
  const [on, setOn] = useState<number[]>([])
  const sum = on.reduce((n, i) => n + signs[i][1], 0)
  const all = signs.reduce((n, [, w]) => n + w, 0)
  const at = levels.filter((l) => sum >= l.from).length - 1
  const now = levels[at]
  return (
    <section className="section wrap" id={id}>
      <div className="head"><h2>{title}</h2><p>{text}</p></div>
      <div className="signals">
        <div className="signals-in">
          {signs.map(([name], i) => <label className="tick" key={name}><input type="checkbox" checked={on.includes(i)} onChange={() => setOn(on.includes(i) ? on.filter((n) => n !== i) : [...on, i])} /><span><b>{name}</b></span></label>)}
        </div>
        <div className="signals-out">
          <div className="gauge" aria-hidden="true"><i style={{ width: `${(sum / all) * 100}%` }} />{levels.slice(1).map((l) => <b key={l.name} style={{ left: `${(l.from / all) * 100}%` }} />)}</div>
          <div role="status" key={at}><h3>{now.name}</h3><p>{now.text}</p><p className="tells">Who hears about it: <b>{now.tells.join(', ')}</b></p></div>
          <p className="fine">The points in this sample are invented. You set your own, and a person always makes the decision.</p>
        </div>
      </div>
    </section>
  )
}
