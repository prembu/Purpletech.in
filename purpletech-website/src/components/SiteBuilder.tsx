import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { photo } from '../asset'
import { changes, sampleSites, type Change, type SampleSite } from '../data/site-builder'

/** How long the assistant "types" before it answers. */
const TYPING = 900
/** The part of the sample website that each request changes. */
const places: Record<Change | 'chat', string> = { short: '.mini-title', dark: '.mini-top', hours: '.mini-hours', form: '.mini-form', chat: '.mini-chat' }

/** The sample website itself. It lays itself out by its own width, so it shows real phone and computer versions. */
function MiniSite({ site, made, asked, typing }: { site: SampleSite; made: Change[]; asked?: SampleSite['chat'][number]; typing: boolean }) {
  return (
    <div className={made.includes('dark') ? 'mini is-dark' : 'mini'}>
      <div className="mini-bar"><b>{site.name}</b><span>{site.menu.map((m) => <i key={m}>{m}</i>)}</span></div>
      <div className="mini-top">
        <img src={photo(site.photo, 'sm')} alt="" />
        <p className="mini-title" key={String(made.includes('short'))}>{made.includes('short') ? site.short : site.title}</p>
        <p>{site.text}</p>
        <span className="mini-btn">{site.button}</span>
      </div>
      <ul className="mini-cards">{site.cards.map(([name, text]) => <li key={name}><b>{name}</b>{text}</li>)}</ul>
      {made.includes('hours') && <dl className="mini-hours">{site.hours.map(([day, time]) => <div key={day}><dt>{day}</dt><dd>{time}</dd></div>)}</dl>}
      {made.includes('form') && (
        <div className="mini-form"><b>{site.form.title}</b>{site.form.fields.map((f) => <span key={f}>{f}</span>)}<span className="mini-btn">{site.form.button}</span></div>
      )}
      <div className="mini-chat" role="log" aria-label="Assistant on the sample website">
        <b>Ask {site.name}</b>
        <p>Hello. What can I do for you?</p>
        {asked && <p className="is-visitor" key={asked.ask}>{asked.ask}</p>}
        {asked && (typing ? <p className="is-typing" aria-label="The assistant is typing"><i /><i /><i /></p> : <p>{asked.answer}</p>)}
      </div>
    </div>
  )
}

/** Visitors choose a business, ask the AI for changes and talk to the finished website. */
export function SiteBuilder({ about }: { about: string }) {
  const [chosen, setChosen] = useState(0)
  const [made, setMade] = useState<Change[]>([])
  const [question, setQuestion] = useState(-1)
  const [typing, setTyping] = useState(false)
  const [phone, setPhone] = useState(false)
  /** On phones the buttons stand below the website, so the changed part comes back into view. */
  const view = useRef<HTMLDivElement>(null)
  const [look, setLook] = useState<{ at: keyof typeof places }>()
  const site = sampleSites[chosen]
  const asked = site.chat[question]

  useEffect(() => {
    if (!typing) return
    const timer = setTimeout(() => setTyping(false), TYPING)
    return () => clearTimeout(timer)
  }, [typing, question, chosen])

  useEffect(() => {
    if (!look || !matchMedia('(max-width: 860px)').matches) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    view.current?.querySelector(places[look.at])?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' })
  }, [look])

  const choose = (i: number) => { setChosen(i); setQuestion(-1); setTyping(false) }
  const change = (id: Change) => { setMade(made.includes(id) ? made.filter((c) => c !== id) : [...made, id]); setLook({ at: id }) }
  const ask = (i: number) => { setQuestion(i); setTyping(true); setLook({ at: 'chat' }) }

  return (
    <figure className="window builder">
      <div className="window-bar"><i /><i /><i /><span>{site.address}</span>
        <div className="builder-size" role="group" aria-label="Screen size">
          <button aria-pressed={!phone} onClick={() => setPhone(false)}>Computer</button>
          <button aria-pressed={phone} onClick={() => setPhone(true)}>Phone</button>
        </div>
      </div>
      <div className="builder-body">
        <div className="builder-kind">
          <h2>What do you run?</h2>
          <div className="chips" role="group" aria-label="Kind of business">{sampleSites.map((s, i) => <button key={s.kind} aria-pressed={i === chosen} onClick={() => choose(i)}>{s.kind}</button>)}</div>
        </div>
        <div ref={view} className={phone ? 'builder-view is-phone' : 'builder-view'}><MiniSite key={site.name} site={site} made={made} asked={asked} typing={typing} /></div>
        <div className="builder-ask">
          <h3>Tell the AI what to change</h3>
          <div className="builder-list">{changes.map(([id, text]) => <button key={id} aria-pressed={made.includes(id)} onClick={() => change(id)}>{text}</button>)}</div>
          <h3>Ask it something as a visitor</h3>
          <div className="builder-list">{site.chat.map((c, i) => <button key={c.ask} aria-pressed={i === question} onClick={() => ask(i)}>{c.ask}</button>)}</div>
          <p className="builder-team" role="status"><b>What your team receives</b>{asked && !typing ? asked.team : 'Nothing yet. Ask the website a question.'}</p>
          <Link className="btn" to={`/contact?about=${about}`}>Build mine</Link>
        </div>
      </div>
      <figcaption>Invented businesses. Answers here are samples; on your website they come from your own approved content.</figcaption>
    </figure>
  )
}
