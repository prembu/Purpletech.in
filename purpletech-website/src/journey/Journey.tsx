import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { asset } from '../asset'
import { solutionPath, solutions } from '../data/site'
import type { Engine } from './engine'
import { useEngine } from './useEngine'

const lines: Record<string, string> = {
  'e-business-suite': 'One order comes in. Stock, delivery and invoice follow by themselves.',
  'university-digitalization': 'A student applies once. Admission, fees, timetable and exams move on from there.',
  'medical-college-digitalization': 'Postings, logbooks and hospital records stay up to date while the work happens.',
}
/** The three solutions that have a world of their own in the flight. */
const worlds = solutions.filter((s) => s.art)
const chapters = [
  { name: 'Start', still: '' },
  ...worlds.map((s) => ({ name: s.name, still: s.art })),
  { name: 'Products', still: 'library' },
  { name: 'Finish', still: 'finish' },
]
const last = chapters.length - 1

/** How visible the words are, by their distance from the visitor in chapters. */
const shown = (gap: number) => Math.round(Math.max(0, 1 - Math.max(0, Math.abs(gap) - 0.12) / 0.14) * 100) / 100

/** The home page after its opening: one continuous flight through the logo and past what we build. */
export function Journey() {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const engine = useRef<Engine>(null)
  const words = useRef<HTMLElement[]>(null)
  const stills = useRef<HTMLDivElement>(null)
  const shade = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false)
  const [ready, setReady] = useState(false)
  const [current, setCurrent] = useState(0)
  /** How many of the still pictures are needed so far: the ones reached and the next one. */
  const [reached, setReached] = useState(1)

  /** The flight waits under the opening for one screen, until that has moved away. */
  const travel = () => {
    const el = root.current!
    const wait = window.innerHeight
    return { wait, room: el.offsetHeight - window.innerHeight - wait }
  }
  const wanted = () => {
    const { wait, room } = travel()
    return Math.min(Math.max((-root.current!.getBoundingClientRect().top - wait) / room, 0), 1) * last
  }
  /** Until the scene is ready, one still picture leads into the next. The nearest lies on top. */
  const showStills = (at: number) => {
    for (const [i, el] of ([...(stills.current?.children ?? [])] as HTMLElement[]).entries()) {
      const gap = at - i
      el.style.visibility = gap > -0.95 && gap < 0.6 ? '' : 'hidden'
      el.style.opacity = String(Math.min(1, Math.max(0, (0.6 - gap) / 0.2)))
      // The logo starts at its true size and comes closer quickly, as in the scene.
      el.style.transform = `scale(${1 + (i ? Math.max(0, gap + 1) * 0.12 : Math.max(0, gap) * 1.4)})`
    }
  }
  useEngine(canvas, {
    from: 0,
    speed: 5.5,
    onStart(e) { engine.current = e; setLive(true) },
    onReady() { setReady(true) },
    onMove(at) {
      setCurrent(Math.round(at))
      if (!stills.current?.classList.contains('is-past')) {
        setReached((n) => Math.max(n, Math.min(Math.floor(at) + 2, last)))
        showStills(at)
      }
      words.current ??= [...root.current!.querySelectorAll<HTMLElement>('.chapter')]
      // One shade for all chapters: a layer per chapter, each larger than the screen, is too much for a phone.
      const near = Math.round(at)
      const dark = String(shown(at - near))
      if (shade.current!.style.opacity !== dark) shade.current!.style.opacity = dark
      shade.current!.classList.toggle('is-last', near === last)
      words.current.forEach((el, i) => {
        const gap = Math.round((at - i) * 2000) / 2000
        const show = shown(gap)
        const state = show > 0.02 ? `${gap}` : 'away'
        if (el.dataset.at === state) return
        el.dataset.at = state
        el.style.opacity = String(show)
        el.style.visibility = show > 0.02 ? 'visible' : 'hidden'
        // Words travel past the visitor, like everything else in the scene.
        el.style.transform = `scale(${1 + gap * 0.5})`
      })
    },
  })
  useEffect(() => {
    if (!live) return
    const move = () => { engine.current!.target = wanted() }
    move()
    window.addEventListener('scroll', move, { passive: true })
    return () => window.removeEventListener('scroll', move)
  }, [live])
  const go = (i: number) => {
    const el = root.current!
    const { wait, room } = travel()
    window.scrollTo({ top: el.offsetTop + wait + (room * i) / last, behavior: 'smooth' })
  }

  return (
    <section ref={root} className={live ? 'journey is-live' : 'journey'} aria-label="What PurpleTech builds" data-tone="dark">
      <div className="journey-stage">
        <canvas ref={canvas} className="scene" aria-hidden="true" />
        <div ref={stills} className={ready ? 'stills is-past' : 'stills'} aria-hidden="true">
          <div className="opening">
            <picture>
              <source media="(orientation: portrait)" srcSet={asset('art/start-tall.webp')} />
              <img className="opening-light" src={asset('art/start.webp')} alt="" fetchPriority="high" />
            </picture>
            {/* The logo is on screen from the first moment, exactly where the scene draws it. */}
            <img className="opening-logo" src={asset('art/logo.webp')} alt="" fetchPriority="high" />
          </div>
          {live && chapters.slice(1, reached + 1).map((c, i) => <div className="still" key={c.name} style={{ backgroundImage: `url(${asset(`art/${c.still}.webp`)})`, zIndex: last - i, visibility: 'hidden' }} />)}
        </div>
        <div ref={shade} className="shade" />
        {chapters.map((c, i) => {
          const s = worlds[i - 1]
          return (
            <div className="chapter" key={c.name}>
              {!live && i > 0 && <img className="fill" src={asset(`art/${c.still}.webp`)} alt="" loading="lazy" decoding="async" />}
              <div className="wrap">
                {i === 0 ? (
                  <>
                    <h2>Come inside and see it work</h2>
                    <p className="lead">PurpleTech builds process automation and AI for companies, campuses and hospitals.</p>
                    <button className="enter" onClick={() => go(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M5.5 13 12 19.5 18.500 13" /></svg>Scroll to go inside</button>
                  </>
                ) : s ? (
                  <>
                    <h2>{s.name}</h2>
                    <p className="lead">{lines[s.slug]}</p>
                    <div className="actions"><Link className="btn btn-light" to={solutionPath(s)}>Explore {s.name}</Link></div>
                  </>
                ) : i < last ? (
                  <>
                    <h2>A whole shelf of products</h2>
                    <p className="lead">Education, health and corporate software. Take down one, or let several work together.</p>
                    <div className="actions"><Link className="btn btn-light" to="/products">See all products</Link></div>
                  </>
                ) : (
                  <>
                    <h2>Now bring us yours</h2>
                    <p className="lead">Tell us about the work your team repeats every day. We will show you how it can run by itself.</p>
                    <div className="actions"><Link className="btn btn-light" to="/contact">Book a demo</Link><Link className="btn btn-line" to="/solutions">See all solutions</Link></div>
                  </>
                )}
              </div>
            </div>
          )
        })}
        {live && (
          <nav className="dots" aria-label="Chapters">
            {chapters.map((c, i) => <button key={c.name} aria-label={c.name} aria-current={i === current ? 'step' : undefined} onClick={() => go(i)} />)}
          </nav>
        )}
      </div>
    </section>
  )
}
