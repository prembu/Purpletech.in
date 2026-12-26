import { useEffect, useState } from 'react'
import { Photo } from '../components/Photo'
import { Slider } from '../components/Sim'
import { branches, controls, editions, handled, industries, orderPath, request, roles } from '../data/suite'

export function SuiteOrderPath() {
  const [at, setAt] = useState(0)
  const [running, setRunning] = useState(false)
  const [problem, setProblem] = useState(false)
  const last = orderPath.length - 1
  useEffect(() => {
    if (!running) return
    if (at === last) { setRunning(false); return }
    const t = setTimeout(() => setAt(at + 1), 750)
    return () => clearTimeout(t)
  }, [running, at])
  const open = (i: number) => { setAt(i); setRunning(false); setProblem(false) }
  const o = orderPath[at]
  return (
    <section className="section wrap" id="order-path">
      <div className="head"><h2>Run a large order, then break it</h2><p>For larger groups, an order can pass through fourteen steps. Watch it run, then cause a problem at any step and see who gets called.</p></div>
      <div className="track">
        <ol>{orderPath.map((x, i) => (
          <li key={x.step} className={i < at ? 'is-done' : ''}><button aria-current={i === at ? 'step' : undefined} onClick={() => open(i)}><i>{i + 1}</i>{x.step}</button></li>
        ))}</ol>
        <div className={problem ? 'track-now is-problem' : 'track-now'} aria-live={running ? 'off' : 'polite'}>
          <small>Step {at + 1} of {orderPath.length}, {o.owner}</small>
          <h3>{o.step}</h3>
          {problem ? <p><b>{o.person}.</b> The order stops here. Now with: {o.owner}. Nothing after this step moves until a person decides.</p> : <p>The system hands over: {o.result[0].toLowerCase() + o.result.slice(1)}.</p>}
          <div className="actions">
            {problem
              ? <button className="btn btn-light" onClick={() => { setProblem(false); if (at < last) { setAt(at + 1); setRunning(true) } }}>Decide and carry on</button>
              : <><button className="btn btn-light" onClick={() => { if (at === last) setAt(0); setRunning(!running) }}>{running ? 'Pause' : at === last ? 'Run it again' : at ? 'Carry on' : 'Run the order'}</button>
                <button className="btn btn-line" onClick={() => { setRunning(false); setProblem(true) }}>Cause a problem here</button></>}
          </div>
        </div>
      </div>
      <details className="all-steps"><summary>See all fourteen steps as a table</summary>
        <table className="path">
          <thead><tr><th>Step</th><th>Owner</th><th>What it produces</th><th>A person steps in when</th></tr></thead>
          <tbody>{orderPath.map((x) => <tr key={x.step}><th scope="row">{x.step}</th><td data-l="Owner">{x.owner}</td><td data-l="Produces">{x.result}</td><td data-l="Stops when">{x.person}</td></tr>)}</tbody>
        </table>
      </details>
    </section>
  )
}

export function SuiteAutomation() {
  const [at, setAt] = useState(2)
  const e = editions[at]
  const own = handled[at].filter(([by]) => by === 'system').length
  return (
    <section className="section tint" id="automation">
      <div className="wrap">
        <div className="head"><h2>Choose how much runs by itself</h2><p>Every edition has the same core CRM and ERP. Move between them and watch the same request being handled.</p></div>
        <div className="levels" role="group" aria-label="Edition">
          {editions.map((x, i) => <button key={x.name} aria-pressed={i === at} onClick={() => setAt(i)}><i className={i <= at ? 'on' : ''} /><b>{x.name}</b><span>{x.lead}</span></button>)}
        </div>
        <div className="level-now">
          <div><h3>{e.name}</h3><p>{e.adds}.</p><p><b>{e.decides}.</b></p><p className="count" aria-live="polite">{own} of 4 steps run by themselves</p></div>
          <div>
            <p className="request">{request}</p>
            <ol key={at}>{handled[at].map(([by, text]) => <li key={text} className={`by-${by}`}><span>{by === 'system' ? 'Automatic' : 'Your team'}</span>{text}</li>)}</ol>
          </div>
        </div>
      </div>
    </section>
  )
}

const core = ['Customers', 'Orders', 'Stock', 'Finance', 'People']
export function SuiteIndustries() {
  const [at, setAt] = useState(0)
  return (
    <section className="section wrap" id="industries">
      <div className="head"><h2>Pick your industry</h2><p>The core stays the same. We add the records and steps your sector needs.</p></div>
      <div className="chips" role="group" aria-label="Industry">{industries.map((x, i) => <button key={x.name} aria-pressed={i === at} onClick={() => setAt(i)}>{x.name}</button>)}</div>
      {industries.map((x, i) => (
        <div className="fit" key={x.name} hidden={i !== at}>
          <div><h3>Always there</h3><ul>{core.map((c) => <li key={c}>{c}</li>)}</ul></div>
          <div className="fit-new">{i === at && <Photo name={x.photo} />}<h3>Added for {x.name.toLowerCase()}</h3><ul>{x.items.split(', ').map((t) => <li key={t}>{t[0].toUpperCase() + t.slice(1)}</li>)}</ul></div>
        </div>
      ))}
    </section>
  )
}

export function SuiteControls() {
  const [role, setRole] = useState(0)
  const [limit, setLimit] = useState(10)
  const [ask, setAsk] = useState(15)
  const r = roles[role]
  return (
    <section className="section wrap" id="control">
      <div className="head"><h2>You decide who can do what</h2><p>Try both rules. They are the ones most companies set first.</p></div>
      <div className="rules">
        <div>
          <h3>Who sees which branch</h3>
          <div className="chips" role="group" aria-label="Role">{roles.map((x, i) => <button key={x.name} aria-pressed={i === role} onClick={() => setRole(i)}>{x.name}</button>)}</div>
          <ul className="access">{branches.map((b, i) => <li key={b} className={r.sees.includes(i) ? 'is-open' : ''}><b>{b}</b><span>{r.sees.includes(i) ? 'Open' : 'Locked'}</span></li>)}</ul>
          <p className="fine" aria-live="polite">{r.text}</p>
        </div>
        <div>
          <h3>What needs approval</h3>
          <Slider label="Your limit" min={0} max={30} value={limit} set={setLimit} show={`${limit}%`} />
          <Slider label="Discount a salesperson asks for" min={0} max={30} value={ask} set={setAsk} show={`${ask}%`} />
          <p className={ask > limit ? 'verdict is-wait' : 'verdict'} aria-live="polite">{ask > limit ? <><b>Waits for a manager</b>{ask}% is above your {limit}% limit.</> : <><b>Goes straight through</b>{ask}% is within your {limit}% limit.</>}</p>
        </div>
      </div>
      <dl className="four">{controls.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </section>
  )
}
