import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { AutoRun } from '../components/AutoRun'
import { Closing } from '../components/Closing'
import { Dive } from '../components/Dive'
import { Opening } from '../components/Opening'
import { Robot } from '../components/Robot'
import { SolutionTiles } from '../components/SolutionTiles'
import { Word } from '../components/Swing'
import { Wheel } from '../components/Wheel'
import { departments } from '../data/automation'
import { categories, productPath, products } from '../data/products'
import { sections, type Section } from '../data/site'
import { homeSolutions } from '../data/home'
import { worlds } from '../data/worlds'
import { Journey } from '../journey/Journey'

/** The three main sections. Their order is set in src/data/site.ts. */
const parts: Record<Section, ReactNode> = {
  products: (
    <section key="products" className="big">
      <Word>Products</Word>
      <div className="big-text"><p>Each one takes over a job. Use it on its own, or as part of a solution.</p><Link className="btn" to="/products">All products</Link></div>
      <div className="panels">
        {categories.map((c) => (
          <article key={c.id} className={`world is-${worlds[c.id].colour}`}>
            <h3><Link to={`/products/${c.id}`}>{c.name}</Link></h3>
            <ul>{products.filter((p) => p.category === c.id).map((p) => <li key={p.slug}><Link to={productPath(p)}>{p.name}</Link></li>)}</ul>
            <Robot hat={worlds[c.id].hat} pose="stand" />
          </article>
        ))}
      </div>
    </section>
  ),
  services: <Wheel key="services" />,
  solutions: (
    <section key="solutions" className="big">
      <Word>Solutions</Word>
      <div className="big-text"><p>Complete systems for a whole company, a campus, a school or a hospital.</p><Link className="btn" to="/solutions">All solutions</Link></div>
      <SolutionTiles items={homeSolutions} />
    </section>
  ),
}

export const Home = () => (
  <>
    <Opening />
    <Journey />
    <section className="automate">
      <div className="wrap">
        <div className="head"><h2>If your team does it every day, we can automate it</h2><p>Pick a process and watch it run. It stops only when a person has to decide.</p></div>
        <AutoRun />
        <h3 className="ask">Where could it start in your organization?</h3>
        <dl className="depts">{departments.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <div className="actions"><Link className="btn" to="/contact?about=process-automation">Automate my process</Link><Link className="btn btn-light" to="/services/process-automation">See what AI can do</Link></div>
      </div>
    </section>
    <Dive />
    {sections.map((id) => parts[id])}
    <Closing title="Which process should run by itself first?" text="Tell us in one message. We will come back with questions and a plan." />
  </>
)
