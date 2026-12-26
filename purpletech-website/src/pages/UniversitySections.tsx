import { useState } from 'react'
import { Link } from 'react-router'
import { photo } from '../asset'
import { campus, matrix, matrixStages } from '../data/university'

export function OfficeMatrix() {
  const [at, setAt] = useState(0)
  const busy = matrix.filter((r) => r.cells[at]).length
  return (
    <section className="section wrap" id="offices">
      <div className="head"><h2>Every office, one student</h2><p>Move through the years. The offices that work on the student’s record light up.</p></div>
      <div className="years" role="group" aria-label="Stage">{matrixStages.map((s, i) => <button key={s} aria-pressed={i === at} className={i < at ? 'is-done' : ''} onClick={() => setAt(i)}>{s}</button>)}</div>
      <div className="offices">
        {matrix.map((r) => <div key={r.office} className={r.cells[at] ? 'is-on' : ''}><b>{r.office}</b><span>{r.cells[at] ?? 'Not needed at this stage'}</span></div>)}
        <p aria-live="polite"><b>{busy}</b>offices at work, on one record</p>
      </div>
      <details className="all-steps"><summary>See every office and stage as a table</summary>
        <div className="scroll" tabIndex={0} role="region" aria-label="Offices by stage">
          <table className="matrix">
            <thead><tr><td />{matrixStages.map((s) => <th key={s} scope="col">{s}</th>)}</tr></thead>
            <tbody>{matrix.map((r) => <tr key={r.office}><th scope="row">{r.office}</th>{r.cells.map((c, i) => <td key={i} className={c ? 'on' : ''}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </details>
    </section>
  )
}

export function CampusRooms() {
  const [at, setAt] = useState(0)
  return (
    <section className="section tint" id="campus">
      <div className="wrap">
        <div className="head"><h2>Walk around the campus</h2><p>Software needs rooms, screens and a reliable network. Tap a building to see what we can plan with you. See <Link to="/services">all services</Link>.</p></div>
        <div className="plan-map" role="group" aria-label="Campus plan">
          {campus.map((c, i) => <button key={c.name} aria-pressed={i === at} onClick={() => setAt(i)}><img src={photo(c.photo, 'sm')} alt="" loading="lazy" /><b>{c.name}</b></button>)}
          <div className="plan-info" aria-live="polite"><h3>{campus[at].name}</h3><p>{campus[at].text}</p></div>
        </div>
      </div>
    </section>
  )
}
