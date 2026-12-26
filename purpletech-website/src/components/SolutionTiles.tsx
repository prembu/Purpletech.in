import { Link } from 'react-router'
import type { HomeItem } from '../data/home'
import { Photo } from './Photo'
import { Robot } from './Robot'

/** Photograph cards. The first two solutions are larger. */
export const SolutionTiles = ({ items }: { items: HomeItem[] }) => (
  <ul className="sols">
    {items.map((s) => <li key={s.name}><Link to={s.to}><Photo name={s.photo} /><b>{s.name}</b><span>{s.text}</span></Link></li>)}
    <li className="sols-ask"><Link to="/contact"><b>Something else?</b><span>Tell us the process, and we will build around it</span><Robot /></Link></li>
  </ul>
)
