import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { AutoRun } from '../components/AutoRun'
import { Closing } from '../components/Closing'
import { ContentDesk } from '../components/ContentDesk'
import { Covers } from '../components/Covers'
import { PageHero } from '../components/PageHero'
import { Photo } from '../components/Photo'
import { ProcessDesk } from '../components/ProcessDesk'
import { ProductList } from '../components/ProductList'
import { ServiceList } from '../components/ServiceList'
import { SiteBuilder } from '../components/SiteBuilder'
import { Story } from '../components/Story'
import { departments } from '../data/automation'
import { products } from '../data/products'
import { applicationTry, rolloutTry } from '../data/service-tries'
import { services } from '../data/services'
import type { Pair } from '../data/types'
import { worlds } from '../data/worlds'
import { NotFound } from './NotFound'

/** What visitors can try on each page, with its heading. */
const tries: Record<string, { head: Pair; node: ReactNode }> = {
  'websites-with-ai': { head: ['Build one now', 'Choose a business, ask for changes and talk to the website. This is how it feels to work with us.'], node: <SiteBuilder about="websites-with-ai" /> },
  'applications-with-ai': { head: ['Plan an app with us', 'Make the choices yourself and see where each one leads.'], node: <ProcessDesk scenario={applicationTry} about="applications-with-ai" /> },
  'digital-marketing-with-cms': { head: ['Write once, publish everywhere', 'This is a small version of the content system we build for you.'], node: <ContentDesk /> },
  'process-automation': { head: ['Watch a process run', 'Pick one. It moves by itself and stops only when a person has to decide.'], node: <AutoRun /> },
  'rollout-and-support': { head: ['Plan a switch with us', 'Make the choices yourself and see where each one leads.'], node: <ProcessDesk scenario={rolloutTry} about="rollout-and-support" /> },
}

/** What AI adds to a website. Shown only on the website page. */
const assistant: Pair[] = [
  ['It answers at night', 'Visitors ask in their own words and get an answer from your content, also when the office is closed.'],
  ['It finds things', 'Search understands “a table for eight” or “fees for the second year”, not only exact words.'],
  ['It takes the next step', 'A visit is held, a quote is requested or an application is started during the conversation.'],
  ['It helps your team write', 'Drafts, shorter versions and translations wait for your approval.'],
]

const WebsiteSections = () => (
  <>
    <section className="section wrap">
      <div className="head"><h2>What the AI does all day</h2><p>A good design brings people in. The assistant makes sure that somebody looks after them.</p></div>
      <dl className="adds">{assistant.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
    </section>
    <section className="section wrap">
      <Link className="part-of" to="/"><Photo name="earth" small className="fill" /><span>An example you already know</span><b>This website</b><span>We made it. The flight on the home page is drawn live in your browser, and every sample on these pages can be tried.</span></Link>
    </section>
  </>
)

const DepartmentSection = () => (
  <section className="section wrap">
    <div className="head"><h2>Where it can start</h2><p>Every department has work that repeats.</p></div>
    <dl className="adds">{departments.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
  </section>
)

export function ServicePage() {
  const { slug } = useParams()
  const s = services.find((x) => x.slug === slug)
  if (!s) return <NotFound />
  const { head, node } = tries[s.slug]
  const related = s.related.flatMap((r) => products.filter((p) => p.slug === r))
  return (
    <div key={s.slug}>
      <PageHero world={worlds[s.slug]} photo={s.hero ?? s.photo} title={s.name} text={s.text} above={<p className="crumbs"><Link to="/services">Services</Link></p>}>
        <div className="actions"><Link className="btn btn-world" to={`/contact?about=${s.slug}`}>Book a demo</Link><a className="btn btn-light" href="#try">Try it yourself</a></div>
      </PageHero>
      <section className="section wrap" id="try">
        <div className="head"><h2>{head[0]}</h2><p>{head[1]}</p></div>
        {node}
      </section>
      {s.slug === 'websites-with-ai' && <WebsiteSections />}
      {s.slug === 'process-automation' && <DepartmentSection />}
      <section className="section wrap" id="covers">
        <div className="head"><h2>{s.offer[0]}</h2><p>{s.offer[1]}</p></div>
        <Covers items={s.items} about={s.slug} />
      </section>
      <section data-tone="dark" className="section night">
        <div className="wrap example">
          <div><h2>How we work together</h2><p>From the first talk to daily use, and who does each part.</p></div>
          <Story steps={s.steps} />
        </div>
      </section>
      <section className="section wrap questions">
        <h2>Questions</h2>
        <div>{s.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </section>
      <section className="section tint"><div className="wrap"><div className="head"><h2>Products that go well with it</h2></div><ProductList items={related} /></div></section>
      <section className="section wrap"><div className="head"><h2>Other services</h2></div><ServiceList items={services.filter((x) => x !== s)} /></section>
      <Closing about={s.slug} title="Tell us what you have in mind" text="A few lines are enough. We will come back with questions and a first idea." />
    </div>
  )
}
