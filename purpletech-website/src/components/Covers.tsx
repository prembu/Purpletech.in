import { useState } from 'react'
import { Link } from 'react-router'
import type { Pair } from '../data/types'

/** Parts of an offer. Visitors tick what they need and take the list to the contact page. */
export function Covers({ items, about }: { items: Pair[]; about: string }) {
  const [plan, setPlan] = useState<number[]>([])
  const toggle = (i: number) => setPlan(plan.includes(i) ? plan.filter((n) => n !== i) : [...plan, i].sort((a, b) => a - b))
  return (
    <>
      <ul className="covers">
        {items.map(([name, text], i) => (
          <li key={name}><button aria-pressed={plan.includes(i)} onClick={() => toggle(i)}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" /><path d="m6.5 10.3 2.4 2.4 4.8-5.2" /></svg>
            <span><b>{name}</b>{text}</span>
          </button></li>
        ))}
      </ul>
      <div className="plan" aria-live="polite">
        <div><b>{plan.length ? `You chose ${plan.length} of ${items.length}` : 'Choose what you need'}</b><p>{plan.length ? plan.map((i) => items[i][0]).join(', ') : 'Tap the parts that matter to you, and we will prepare the demo around them.'}</p></div>
        {plan.length > 0 && <Link className="btn" to={`/contact?about=${about}&plan=${plan.join('.')}`}>Ask for a demo of these</Link>}
      </div>
    </>
  )
}
