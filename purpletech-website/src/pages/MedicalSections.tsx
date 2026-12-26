import { useState } from 'react'
import { batches, departments, draft, months } from '../data/ward-posting'

/** A rota the visitor can repair by hand or hand over to the system. */
export function RotaPlanner() {
  const [rota, setRota] = useState(draft)
  const [byHand, setByHand] = useState(0)
  const [auto, setAuto] = useState(false)
  const crowded = (r: number, c: number) => rota.some((row, i) => i !== r && row[c] === rota[r][c])
  const twice = (r: number, c: number) => rota[r].some((d, i) => i !== c && d === rota[r][c])
  const problems = months.flatMap((m, c) => departments.flatMap((d, k) => {
    const who = batches.filter((_, r) => rota[r][c] === k)
    return who.length > 1 ? [`${m}: ${who.join(' and ')} are both in ${d}`] : []
  })).concat(batches.flatMap((b, r) => {
    const missing = departments.filter((_, k) => !rota[r].includes(k))
    return missing.length ? [`${b} never reaches ${missing.join(' or ')}`] : []
  }))
  const turn = (r: number, c: number) => { setAuto(false); setByHand(byHand + 1); setRota(rota.map((row, i) => row.map((d, n) => (i === r && n === c ? (d + 1) % departments.length : d)))) }
  return (
    <section className="section tint" id="rota">
      <div className="wrap">
        <div className="head"><h2>Plan four months of postings</h2><p>Every batch must visit every department, and a ward can take one batch at a time. Tap a square to change it, or let the system do it.</p></div>
        <div className="rota-plan">
          <div className="scroll" tabIndex={0} role="region" aria-label="Posting rota">
            <table className="rota">
              <thead><tr><td />{months.map((m) => <th key={m} scope="col">{m}</th>)}</tr></thead>
              <tbody>{batches.map((b, r) => (
                <tr key={b}><th scope="row">{b}</th>{months.map((m, c) => {
                  const bad = crowded(r, c) || twice(r, c)
                  return <td key={m}><button className={`dep-${rota[r][c]}${bad ? ' is-bad' : ''}`} aria-label={`${b}, ${m}: ${departments[rota[r][c]]}${bad ? ', clash' : ''}. Change`} onClick={() => turn(r, c)}><span key={rota[r][c]}>{departments[rota[r][c]]}</span></button></td>
                })}</tr>
              ))}</tbody>
            </table>
          </div>
          <div className={problems.length ? 'rota-say' : 'rota-say is-good'} aria-live="polite">
            <b>{problems.length}</b><h3>{problems.length === 1 ? 'clash left' : problems.length ? 'clashes left' : 'clashes'}</h3>
            {problems.length ? <ul>{problems.slice(0, 3).map((p) => <li key={p}>{p}</li>)}</ul> : <p>{auto ? `Planned in one step${byHand ? `, after your ${byHand} ${byHand === 1 ? 'tap' : 'taps'} by hand` : ''}. Now it can go to every batch and ward.` : `You solved it in ${byHand} taps. The system does it in one, for every batch and every year.`}</p>}
            {problems.length > 0
              ? <button className="btn btn-light" onClick={() => { setAuto(true); setRota(batches.map((_, r) => months.map((_, c) => (r + c) % departments.length))) }}>Let the system plan it</button>
              : <button className="btn btn-line" onClick={() => { setRota(draft); setByHand(0); setAuto(false) }}>Start over</button>}
          </div>
        </div>
      </div>
    </section>
  )
}
