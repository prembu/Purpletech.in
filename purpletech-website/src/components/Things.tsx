import type { World } from '../data/worlds'
import { Art } from './Art'
import { Robot } from './Robot'

/** The robot and the things of one world, spread around the edges. */
export const Things = ({ world, robot = true }: { world: World; robot?: boolean }) => (
  <div className="things" aria-hidden="true">
    {world.things.map((name, i) => <i key={name} className={`thing thing-${i + 1}`}><Art name={name} /></i>)}
    {robot && <i className="thing thing-robot"><Robot hat={world.hat} /></i>}
  </div>
)
