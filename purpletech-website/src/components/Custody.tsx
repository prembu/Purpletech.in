import { useState } from 'react'
import { custody } from '../data/police'

const start = { to: 'Scene', by: 'Investigating officer', reason: 'Found, photographed and labelled' }

/** The visitor moves one item of evidence. Moves that would break the chain are refused, with the reason. */
export function Custody() {
  const [chain, setChain] = useState([start])
  const [no, setNo] = useState('')
  const now = chain[chain.length - 1].to
  const move = (i: number) => {
    const m = custody[i]
    if (!m.from.includes(now)) return setNo(m.no)
    setNo('')
    setChain([...chain, m])
  }
  return (
    <section className="section wrap" id="evidence">
      <div className="head"><h2>Move a piece of evidence</h2><p>Each handover needs a name and a reason. Try to skip a step, and see what the system says.</p></div>
      <div className="custody">
        <div className="custody-item">
          <svg viewBox="0 0 220 70" aria-hidden="true">{Array.from({ length: 34 }, (_, i) => <rect key={i} x={6 + i * 6.2} y="6" width={i % 5 === 0 ? 4.4 : i % 3 === 0 ? 3 : 1.6} height="58" />)}</svg>
          <b>Item 14, crowbar</b>
          <p>It is now here: <b role="status">{now}</b></p>
          <div className="chips" role="group" aria-label="Move the item to">{custody.map((m, i) => <button key={m.to} disabled={m.to === now} onClick={() => move(i)}>{m.to}</button>)}</div>
          <p className={`reply is-on${no ? ' is-stop' : ''}`} role="status">{no ? <><b>Not allowed</b>{no}</> : <><b>The chain is complete</b>{chain.length === 1 ? 'One entry so far. Choose where the item goes next.' : `${chain.length} entries, and each one has a name.`}</>}</p>
          {chain.length > 1 && <button className="btn btn-outline btn-small" onClick={() => { setChain([start]); setNo('') }}>Start again</button>}
        </div>
        <ol className="custody-log" tabIndex={0} aria-label="Everyone who had the item">{chain.map((c, i) => <li key={i}><b>{c.to}</b><span>{c.by}</span><small>{c.reason}</small></li>)}</ol>
      </div>
    </section>
  )
}
