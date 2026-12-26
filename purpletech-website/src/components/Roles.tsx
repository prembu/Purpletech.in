import { useState } from 'react'
import type { Role } from '../data/types'

/** Who the product is for: choose a role and compare the work before and after. */
export function Roles({ roles }: { roles: Role[] }) {
  const [at, setAt] = useState(0)
  const [after, setAfter] = useState(true)
  return (
    <div className="roles">
      <div className="roles-who" role="group" aria-label="Choose a role">{roles.map(([who], i) => <button key={who} aria-pressed={i === at} onClick={() => setAt(i)}>{who}</button>)}</div>
      <div className={after ? 'roles-card is-after' : 'roles-card'}>
        <div className="switch" role="group" aria-label="Compare"><button aria-pressed={!after} onClick={() => setAfter(false)}>Today</button><button aria-pressed={after} onClick={() => setAfter(true)}>With the system</button></div>
        {/* Every role stays in the page, so search engines can read it. */}
        {roles.map(([who, today, then], i) => (
          <div key={who} hidden={i !== at}>
            <h3>{who}</h3>
            <p hidden={after}>{today}</p>
            <p hidden={!after}>{then}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
