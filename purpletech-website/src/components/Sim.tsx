import { useEffect, useRef, type ReactNode } from 'react'

export interface Entry { by: 'system' | 'you'; text: string }
interface Props {
  title: string
  stages: [name: string, owner: string][]
  at: number
  onStage: (i: number) => void
  log: Entry[]
  note: string
  /** Shown above the log. */
  aside?: ReactNode
  children: ReactNode
}

/** The frame around a sample process that visitors work through themselves. */
export function Sim({ title, stages, at, onStage, log, note, aside, children }: Props) {
  const strip = useRef<HTMLOListElement>(null)
  const main = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  // On phones the steps scroll sideways, so keep the current one in view.
  useEffect(() => {
    const ol = strip.current!
    const li = ol.children[Math.min(at, stages.length - 1)] as HTMLElement
    ol.scrollTo({ left: li.offsetLeft - ol.offsetLeft - (ol.clientWidth - li.clientWidth) / 2 })
    if (first.current) { first.current = false; return }
    main.current!.focus({ preventScroll: true })
    // A new step starts at its heading, also when the last one ended further down.
    const box = main.current!.closest('figure')!
    if (box.getBoundingClientRect().top < 60) box.scrollIntoView()
  }, [at])
  return (
    <figure className="window sim">
      <div className="window-bar"><i /><i /><i /><span>{title}</span></div>
      <div className="window-body">
        <ol className="stages" ref={strip}>
          {stages.map(([name, owner], i) => (
            <li key={name}>
              <button className={i < at ? 'is-done' : ''} aria-current={i === at ? 'step' : undefined} disabled={i > at} onClick={() => onStage(i)}>
                <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" /><path d="m6.5 10.3 2.4 2.4 4.8-5.2" /></svg>
                <span><b>{name}</b><small>{owner}</small></span>
              </button>
            </li>
          ))}
        </ol>
        <div className="sim-main" ref={main} tabIndex={-1} key={at}>{children}</div>
        <div className="sim-side">
          {aside}
          <h3>What happened</h3>
          <ul className="sim-log" aria-live="polite" tabIndex={0} aria-label="What happened, newest first">
            {[...log].reverse().map((e) => <li key={e.text} className={`by-${e.by}`}><span>{e.by === 'you' ? 'You' : 'Automatic'}</span>{e.text}</li>)}
          </ul>
        </div>
      </div>
      <figcaption>{note}</figcaption>
    </figure>
  )
}

export function Slider({ label, value, set, min, max, step = 1, show }: { label: string; value: number; set: (v: number) => void; min: number; max: number; step?: number; show: string }) {
  return (
    <label className="slide">
      <span>{label}<b>{show}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={show} onChange={(e) => set(+e.target.value)} style={{ '--at': `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties} />
    </label>
  )
}
