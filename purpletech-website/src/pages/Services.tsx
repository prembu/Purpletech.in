import { Link } from 'react-router'
import { Closing } from '../components/Closing'
import { PageHero } from '../components/PageHero'
import { Photo } from '../components/Photo'
import { servicePath, services } from '../data/services'
import { worlds } from '../data/worlds'

export const Services = () => (
  <>
    <PageHero world={worlds.services} title="Services" text="Websites and applications with AI, marketing on your own content system, automated processes, and people who bring it all into daily use." />
    <section className="features">
      {services.map((s) => (
        <article className={`feature world is-${worlds[s.slug].colour}`} key={s.slug}>
          <Link className="feature-art" to={servicePath(s)} tabIndex={-1} aria-hidden="true"><Photo name={s.hero ?? s.photo} small className="fill" /></Link>
          <div>
            <h2>{s.name}</h2>
            <p>{s.text}</p>
            <ul className="ticks">{s.items.slice(0, 6).map(([name]) => <li key={name}>{name}</li>)}</ul>
            <Link className="btn btn-world" to={servicePath(s)}>Explore {s.name}</Link>
          </div>
        </article>
      ))}
    </section>
    <Closing title="Have an idea we did not list?" text="If it runs on a screen, we can most likely build it. A short description is enough to start." />
  </>
)
