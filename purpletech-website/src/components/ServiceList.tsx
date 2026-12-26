import { Link } from 'react-router'
import { servicePath, type Service } from '../data/services'
import { Photo } from './Photo'

export const ServiceList = ({ items }: { items: Service[] }) => (
  <ul className="plist">
    {items.map((s) => <li key={s.slug}><Link to={servicePath(s)}><i><Photo name={s.photo} small /></i><b>{s.name}</b><span>{s.short}</span></Link></li>)}
  </ul>
)
