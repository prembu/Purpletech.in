import { useEffect, useRef, useState } from 'react'
import { useFrames } from '../useFrames'
import { Art, type Drawing } from './Art'

const PILES: Drawing[] = ['invoice', 'clip', 'box']
/** Degrees that the world turns each second, and between two piles. */
const SPEED = 5.2, SPACE = 13

/** The robot walks along the edge of the world. Space, or the button, makes it jump over the paperwork. */
export function Walk() {
  const root = useRef<HTMLDivElement>(null)
  const [cleared, setCleared] = useState(0)
  const [started, setStarted] = useState(false)
  const game = useRef({ turn: 0, high: 0, rise: 0, passed: 0, seen: false, last: -1 })
  const jump = () => {
    const g = game.current
    setStarted(true)
    if (g.high === 0) g.rise = 1
  }
  useFrames(root, (_, dt) => {
    const g = game.current, el = root.current!
    g.turn += dt * SPEED
    if (g.rise || g.high > 0) {
      g.high = Math.max(0, g.high + g.rise * dt * 620)
      g.rise -= dt * 3.1
      if (g.high === 0) g.rise = 0
    }
    el.querySelector<HTMLElement>('.walker')!.style.transform = `translateY(${-g.high}px)`
    el.classList.toggle('is-up', g.high > 0)
    el.querySelectorAll<HTMLElement>('.pile').forEach((pile, i) => {
      const angle = ((((i * SPACE - g.turn) % (SPACE * PILES.length)) + SPACE * PILES.length) % (SPACE * PILES.length)) - SPACE
      pile.style.transform = `rotate(${angle}deg)`
      if (Math.abs(angle) < 0.25 && g.last !== i) {
        g.last = i
        if (g.high > 46) setCleared((n) => n + 1)
        else if (g.passed++ >= 0) { setCleared(0); el.classList.remove('is-bumped'); void el.offsetWidth; el.classList.add('is-bumped') }
      }
    })
  })
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => { game.current.seen = e.isIntersecting }, { threshold: 0.6 })
    seen.observe(root.current!)
    const key = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || !game.current.seen || (e.target as Element).closest('a, button, input, select, textarea, summary')) return
      e.preventDefault()
      jump()
    }
    document.addEventListener('keydown', key)
    return () => { seen.disconnect(); document.removeEventListener('keydown', key) }
  }, [])
  return (
    <div ref={root} className="walk">
      <i className="walk-cloud" aria-hidden="true"><Art name="cloud" /></i><i className="walk-cloud" aria-hidden="true"><Art name="cloud" /></i>
      <div className="walk-world" aria-hidden="true">{PILES.map((p) => <i className="pile" key={p}><Art name={p} /></i>)}</div>
      <Walker />
      <div className="walk-play"><button className="btn btn-gold" onClick={jump}><span className="for-wide">Press Space to jump</span><span className="for-narrow">Jump</span></button><p aria-live="polite">{started && cleared > 0 ? `Paperwork cleared: ${cleared}` : 'Help the robot clear the paperwork'}</p></div>
    </div>
  )
}

const night = '#0b1c45', blue = '#1d56d8', gold = '#f7b84f', amber = '#e08a24', ice = '#cfdffb'
const Leg = ({ back }: { back?: boolean }) => (
  <g className={back ? 'leg is-back' : 'leg'}><path d="M200 330v92" stroke={back ? '#1746b4' : blue} strokeWidth="50" strokeLinecap="round" /><g className="shin"><path d="M200 422v84" stroke={back ? '#1746b4' : blue} strokeWidth="42" strokeLinecap="round" /><path d="M176 498h66q30 6 32 36h-98z" fill={night} /></g></g>
)
const Arm = ({ back }: { back?: boolean }) => <g className={back ? 'arm is-back' : 'arm'}><path d="M196 214q-14 58 34 88" fill="none" stroke={back ? '#1746b4' : blue} strokeWidth="32" strokeLinecap="round" /><circle cx="238" cy="308" r="22" fill={amber} /></g>
const Walker = () => (
  <svg className="walker" viewBox="0 0 400 540" aria-hidden="true">
    <Arm back /><Leg back /><Leg />
    <g className="torso">
      <path d="M146 180h108q22 0 25 24l13 126q2 34-32 34H140q-34 0-32-34l13-126q3-24 25-24z" fill="#fff" /><path d="M232 180h22q22 0 25 24l13 126q2 34-32 34h-30q22-84 2-184z" fill={ice} />
      <rect x="196" y="244" width="66" height="50" rx="14" fill={night} /><path d="M206 270h12l8-12 10 22 7-10h10" fill="none" stroke={gold} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M210 40V16" stroke={night} strokeWidth="8" strokeLinecap="round" /><circle cx="210" cy="10" r="11" fill={gold} />
      <rect x="118" y="38" width="184" height="138" rx="46" fill="#fff" /><rect x="112" y="84" width="26" height="46" rx="12" fill={blue} />
      <rect x="164" y="64" width="142" height="86" rx="34" fill={night} /><g fill="none" stroke={gold} strokeWidth="9" strokeLinecap="round"><path d="M194 106q12-20 24 0M250 106q12-20 24 0" /></g><path d="M222 126q14 13 28 0" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
    </g>
    <Arm />
  </svg>
)
