import { Link, useParams } from 'react-router'
import { Closing } from '../components/Closing'
import { Covers } from '../components/Covers'
import { PageHero } from '../components/PageHero'
import { Photo } from '../components/Photo'
import { ProductList } from '../components/ProductList'
import { Roles } from '../components/Roles'
import { Story } from '../components/Story'
import { categories, products } from '../data/products'
import { solutionPath, solutions } from '../data/site'
import { worlds } from '../data/worlds'
import { NotFound } from './NotFound'

export function ProductPage() {
  const { category, slug } = useParams()
  const p = products.find((x) => x.slug === slug && x.category === category)
  if (!p) return <NotFound />
  const cat = categories.find((c) => c.id === p.category)!
  const s = solutions.find((x) => x.slug === p.solution)!
  const others = products.filter((x) => x.category === p.category && x !== p).slice(0, 4)
  return (
    <div key={p.slug}>
      <PageHero world={worlds[p.category]} photo={p.photo} title={p.name} text={p.overview} above={<p className="crumbs"><Link to="/products">Products</Link> / <Link to={`/products/${cat.id}`}>{cat.name}</Link></p>}>
        <div className="actions"><Link className="btn btn-world" to={`/contact?about=${p.slug}`}>Book a demo</Link><a className="btn btn-light" href="#who">Who it is for</a></div>
      </PageHero>
      <section className="section wrap" id="who">
        <div className="head"><h2>Who it is for</h2><p>{p.suits}. Choose a role and see what changes in a normal day.</p></div>
        <Roles roles={p.roles} />
      </section>
      <section className="section wrap" id="covers">
        <div className="head"><h2>What it covers</h2><p>Begin with one part and add the others later. They share the same records.</p></div>
        <Covers items={p.covers} about={p.slug} />
      </section>
      <section data-tone="dark" className="section night">
        <div className="wrap example">
          <div><h2>{p.job.title}</h2><p>One job from start to finish, and who does each part.</p></div>
          <Story steps={p.job.steps} />
        </div>
      </section>
      <section className="section wrap questions">
        <h2>Questions</h2>
        <div>{p.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </section>
      <section className="section wrap">
        <Link className="part-of" to={solutionPath(s)}><Photo name={s.hero} small className="fill" /><span>Part of a larger solution</span><b>{s.name}</b><span>{s.summary}</span></Link>
      </section>
      <section className="section tint"><div className="wrap"><div className="head"><h2>Other {cat.name.toLowerCase()} products</h2></div><ProductList items={others} /></div></section>
      <Closing about={p.slug} title={`See ${p.name} with your own data`} text="Send us one real case. We will show you how it would run." />
    </div>
  )
}
