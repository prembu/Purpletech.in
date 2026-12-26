import { Link, useParams } from 'react-router'
import { Closing } from '../components/Closing'
import { Explorer } from '../components/Explorer'
import { HeroLight } from '../components/HeroLight'
import { Arrow } from '../components/Opening'
import { PageHero } from '../components/PageHero'
import { Photo } from '../components/Photo'
import { ProductList } from '../components/ProductList'
import { Story } from '../components/Story'
import { products } from '../data/products'
import { solutionPath, solutions } from '../data/site'
import { worlds } from '../data/worlds'
import { NotFound } from './NotFound'
import { parts } from './solutionParts'

export function SolutionPage() {
  const { slug } = useParams()
  const index = solutions.findIndex((s) => s.slug === slug)
  const s = solutions[index]
  if (!s) return <NotFound />
  const next = solutions[(index + 1) % solutions.length]
  const before = solutions[(index + solutions.length - 1) % solutions.length]
  const extra = parts[s.slug]
  const related = s.related.flatMap((r) => products.filter((p) => p.slug === r))
  const links = [['try', 'Try it'], ...extra.before.map(([id, t]) => [id, t]), ['modules', 'What it covers'], ['example', 'Example'], ...extra.after.map(([id, t]) => [id, t]), ['rollout', 'Rollout'], ['questions', 'Questions']]
  return (
    <>
      <div key={s.slug}>
        <PageHero world={worlds[s.slug]} photo={s.hero} light={<HeroLight kind={s.light} />} title={s.name} text={s.summary}>
          <div className="actions">
            <Link className="btn btn-world" to={`/contact?about=${s.slug}`}>Book a demo</Link>
            <a className="btn btn-light" href="#try">Try it yourself</a>
          </div>
          <div className="page-hero-turn">
            <Link className="round" to={solutionPath(before)} aria-label={`Previous solution: ${before.name}`}><Arrow back /></Link>
            <Link className="round" to={solutionPath(next)} aria-label={`Next solution: ${next.name}`}><Arrow /></Link>
          </div>
        </PageHero>
      </div>
      <div className="wrap try" id="try"><div key={s.slug}>{extra.first}</div></div>
      <nav className="toc" aria-label="On this page"><div className="wrap">{links.map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}</div></nav>
      <section className="section wrap statement"><div><Photo name={s.view} /><p>{s.intro}</p></div></section>
      {extra.before.map(([, , node]) => node)}
      <section className="section wrap" id="modules">
        <div className="head"><h2>What it covers</h2><p>Start with the areas you need. The rest can join later and use the same records.</p></div>
        <Explorer key={s.slug} areas={s.areas} about={s.slug} />
      </section>
      <section data-tone="dark" className="section night" id="example">
        <div className="wrap example">
          <div><h2>{s.example.title}</h2><p>{s.example.intro}</p></div>
          <Story key={s.slug} steps={s.example.steps} />
        </div>
      </section>
      {extra.after.map(([, , node]) => node)}
      <section className="section wrap" id="rollout">
        <div className="head"><h2>{s.slug === 'university-digitalization' ? 'A roadmap in phases' : 'How we roll it out'}</h2></div>
        <ol className="rollout">{s.rollout.map((r) => <li key={r.name}><h3>{r.name}</h3><p>{r.text}</p></li>)}</ol>
      </section>
      <section className="section wrap questions" id="questions">
        <h2>Questions</h2>
        <div>{s.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </section>
      <section className="section tint">
        <div className="wrap"><div className="head"><h2>Related products</h2><p>Parts of this solution you can also start with on their own.</p></div><ProductList items={related} /></div>
      </section>
      <Closing about={s.slug} title={`See ${s.name} with your own process`} text="Tell us how it works today. We will prepare the demo around it." />
    </>
  )
}
