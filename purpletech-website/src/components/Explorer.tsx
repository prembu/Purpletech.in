import { Fragment, useId, useState } from 'react'
import { Link } from 'react-router'
import type { ModuleArea } from '../data/types'

/** Two columns on desktop, an accordion on phones. Every panel stays in the page for search engines. */
export function Explorer({ areas, about }: { areas: ModuleArea[]; about: string }) {
  const [open, setOpen] = useState(0)
  const [plan, setPlan] = useState<number[]>([])
  const toggle = (i: number) => setPlan(plan.includes(i) ? plan.filter((n) => n !== i) : [...plan, i].sort((a, b) => a - b))
  const id = useId()
  return (
    <>
    <div className="explorer">
      {areas.map((a, i) => (
        <Fragment key={a.name}>
          <button aria-expanded={open === i} aria-controls={`${id}${i}`} onClick={() => setOpen(i)}>{a.name}{plan.includes(i) && <i className="in-plan"> In your plan</i>}</button>
          <div id={`${id}${i}`} className="explorer-panel" hidden={open !== i} style={{ gridRow: `1 / span ${areas.length + 1}` }}>
            <h3>{a.name}</h3>
            <p>{a.summary}</p>
            <button className={plan.includes(i) ? 'btn btn-small' : 'btn btn-small btn-outline'} aria-pressed={plan.includes(i)} onClick={() => toggle(i)}>{plan.includes(i) ? 'Remove from your plan' : 'Add to your plan'}</button>
            <dl>{a.items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </div>
        </Fragment>
      ))}
    </div>
    <div className="plan" aria-live="polite">
      <div><b>{plan.length ? `Your plan has ${plan.length} ${plan.length === 1 ? 'area' : 'areas'}` : 'Build your own plan'}</b><p>{plan.length ? plan.map((i) => areas[i].name).join(', ') : 'Open an area, add the ones you need, and send us the list.'}</p></div>
      {plan.length > 0 && <Link className="btn" to={`/contact?about=${about}&plan=${plan.join('.')}`}>Ask for a demo of this plan</Link>}
    </div>
    </>
  )
}
