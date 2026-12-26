import { Link } from 'react-router'
import { Closing } from '../components/Closing'
import { PageHero } from '../components/PageHero'
import { Photo } from '../components/Photo'
import { solutionPath, solutions } from '../data/site'
import { worlds } from '../data/worlds'

export const Solutions = () => (
  <>
    <PageHero world={worlds.solutions} title="Solutions" text="Complete systems that run an organization’s processes for you, from the first request to the final report." />
    <section className="features">
      {solutions.map((s) => (
        <article className={`feature world is-${worlds[s.slug].colour}`} key={s.slug}>
          <Link className="feature-art" to={solutionPath(s)} tabIndex={-1} aria-hidden="true"><Photo name={s.hero} small className="fill" /></Link>
          <div>
            <h2>{s.name}</h2>
            <p>{s.summary}</p>
            <ul className="ticks">{s.areas.slice(0, 6).map((a) => <li key={a.name}>{a.name}</li>)}</ul>
            <Link className="btn btn-world" to={solutionPath(s)}>Explore {s.name}</Link>
          </div>
        </article>
      ))}
    </section>
    <Closing title="Not sure which one fits?" text="Tell us what your organization does and where work gets stuck. We will suggest a starting point." />
  </>
)
