import { Link } from 'react-router'
import { asset } from '../asset'
import { categories } from '../data/products'
import { servicePath, services } from '../data/services'
import { sections, site, solutionPath, solutions, type Section } from '../data/site'
import { Walk } from './Walk'

const lists: Record<Section, { name: string; links: [to: string, name: string][] }> = {
  products: { name: 'Products', links: categories.map((c) => [`/products/${c.id}`, c.name]) },
  services: { name: 'Services', links: services.map((s) => [servicePath(s), s.name]) },
  solutions: { name: 'Solutions', links: solutions.map((s) => [solutionPath(s), s.name]) },
}

export const Footer = () => (
  <footer className="footer" data-tone="dark">
    <div className="footer-in">
      <div className="footer-brand">
        <img src={asset('logo-plain.webp')} alt="PurpleTech" width="1600" height="575" loading="lazy" decoding="async" />
        <p>Process automation and AI for companies, campuses and hospitals.</p>
        <ul>
          <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
          <li><a href={`https://wa.me/${site.whatsapp}`}>WhatsApp {site.phone}</a></li>
        </ul>
      </div>
      {sections.map((id) => <div key={id}><h2><Link to={`/${id}`}>{lists[id].name}</Link></h2><ul>{lists[id].links.map(([to, name]) => <li key={to}><Link to={to}>{name}</Link></li>)}</ul></div>)}
      <div><h2>Company</h2><ul>
        <li><Link to="/about">About</Link></li>
        <li><Link to="/contact">Book a demo</Link></li>
        <li><a href={`mailto:${site.infoEmail}`}>{site.infoEmail}</a></li>
      </ul></div>
    </div>
    <Walk />
    <div className="footer-end">
      <p suppressHydrationWarning>{new Date().getFullYear()} © PurpleTech</p>
      <p>{site.locations.join(', ')}</p>
      <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top</button>
    </div>
  </footer>
)
