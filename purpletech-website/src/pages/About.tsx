import { Closing } from '../components/Closing'
import { PageHero } from '../components/PageHero'
import { Photo } from '../components/Photo'
import { worlds } from '../data/worlds'

export const About = () => (
  <>
    <PageHero world={worlds.about} title="We started with how people work" text="PurpleTech began in 2022 as an HR consulting firm. We kept asking the same questions: who makes a decision, who acts on it, and where does the team lose time?" />
    <section className="scatter">
      <Photo name="team" small className="p1" /><Photo name="office" small className="p2" /><Photo name="reception" small className="p3" /><Photo name="meeting" small className="p4" />
      <h2>The answers became software</h2>
    </section>
    <section className="wrap about">
      <div className="about-text">
        <p>Today our core work is process automation and AI. We take the steps a team repeats every day and let software do them, so people can give their time to customers, students and patients. We still begin a project the same way, by talking to the people involved in a real transaction and following it from start to finish.</p>
        <p>We work from Canada, India and Dubai. Each office manages its own work, and leadership sees progress across all three. Our software is made for organizations that run the same way.</p>
      </div>
    </section>
    <Closing title="Tell us where your team loses time" text="We will listen first, then show you what could change." />
  </>
)
