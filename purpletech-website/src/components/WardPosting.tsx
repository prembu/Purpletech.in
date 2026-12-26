import { useState } from 'react'
import { Link } from 'react-router'
import { room, rules, starts, stations, wards } from '../data/ward-posting'
import { Sim, Slider, type Entry } from './Sim'

const stages: [string, string][] = [['Posting', 'Dean’s office'], ['Attendance', 'Department'], ['Logbook', 'Student'], ['Assessment', 'Faculty'], ['Record', 'Academic section']]
type Skill = '' | 'sent' | 'back' | 'ok'
const noSkills: Skill[] = ['', '', '', '', '']
const fresh = { at: 0, ward: 0, start: -1, missed: [] as number[], extra: 0, skills: noSkills, returned: false, marks: [7, 4, 8], repeated: false }

/** The visitor takes a third-year student through one posting, from the rota to the finished record. */
export function WardPosting() {
  const [s, setS] = useState(fresh)
  const put = (change: Partial<typeof fresh>) => setS((old) => ({ ...old, ...change }))
  const w = wards[s.ward]
  const present = rules.days - s.missed.length + s.extra
  const enough = present >= rules.attend
  const done = s.skills.filter((x) => x === 'ok').length
  const weak = s.marks.findIndex((m) => m < rules.station)
  const skill = (i: number, to: Skill) => put({ skills: s.skills.map((x, n) => (n === i ? to : x)), ...(to === 'back' ? { returned: true } : {}) })

  const log: Entry[] = []
  const add = (by: Entry['by'], text: string) => log.push({ by, text })
  if (s.at > 0) { add('you', `Chose ${w.name} from ${starts[s.start]}`); add('system', `Told ${w.guide} and ${w.ward}`); add('system', 'Added 24 ward days to the student’s calendar') }
  if (s.missed.length) add('system', `Noted ${s.missed.length} missed ${s.missed.length === 1 ? 'day' : 'days'}`)
  if (s.extra) { add('you', 'Asked for make-up days'); add('system', `Found ${s.extra} free ${s.extra === 1 ? 'day' : 'days'} with a later batch`) }
  if (s.at > 1) add('system', `Confirmed attendance at ${present} of ${rules.days} days`)
  s.skills.forEach((x, i) => { if (x === 'sent') add('you', `Logged: ${w.skills[i]}`); if (x === 'ok') add('you', `Confirmed as faculty: ${w.skills[i]}`) })
  if (s.returned) add('system', 'Sent the faculty note back to the student')
  if (s.at > 2) add('system', 'Opened the practical assessment, because the logbook is ready')
  if (s.repeated) add('system', 'Booked a repeat for one station only')
  if (s.at > 3) { add('you', 'Signed off the assessment'); add('system', 'Closed the posting'); add('system', 'Added attendance, logbook and marks to the inspection file') }
  const you = log.filter((e) => e.by === 'you').length

  const card = (
    <div className="id-card">
      <div><b>Arjun Nair</b><span>MBBS, third year</span></div>
      <dl>
        <div><dt>Posting</dt><dd>{s.at > 0 ? w.name : 'Not yet'}</dd></div>
        <div><dt>Guide</dt><dd>{s.at > 0 ? w.guide : 'Not yet'}</dd></div>
        <div><dt>Attendance</dt><dd>{s.at > 0 ? `${present} of ${rules.days}` : 'Not yet'}</dd></div>
        <div><dt>Skills</dt><dd>{s.at > 1 ? `${done} confirmed` : 'Not yet'}</dd></div>
        <div><dt>Assessment</dt><dd>{s.at > 3 ? 'Passed' : 'Not yet'}</dd></div>
        <div><dt>Record</dt><dd>{s.at > 3 ? 'Closed' : 'Open'}</dd></div>
      </dl>
    </div>
  )

  return (
    <Sim title="Clinical training" stages={stages} at={s.at} log={log} aside={card}
      onStage={(i) => put(i === 0 ? fresh : { at: i, ...(i < 2 ? { skills: noSkills, returned: false } : {}), ...(i < 3 ? { marks: fresh.marks, repeated: false } : {}) })}
      note="A sample college with invented people and rules. Yours follows your own departments, skills lists and requirements.">
      {s.at === 0 && <>
        <h2>Send Arjun to a ward</h2>
        <p>Pick a department. The system already knows how many students each ward can take.</p>
        <div className="chips" role="group" aria-label="Department">{wards.map((x, i) => <button key={x.name} aria-pressed={i === s.ward} onClick={() => put({ ward: i })}>{x.name}<small>{x.ward}, {x.guide}</small></button>)}</div>
        <ul className="seats">{starts.map((d, i) => {
          const free = room - w.taken[i]
          return <li key={d} className={free ? 'is-open' : ''}><span><b>From {d}</b><small>{w.taken[i]} of {room} places taken</small></span>
            {free ? <button className="btn btn-small" onClick={() => put({ start: i, at: 1 })}>Post him here</button> : <em>Ward is full</em>}</li>
        })}</ul>
      </>}

      {s.at === 1 && <>
        <h2>Four weeks on the ward. Tap any day he misses.</h2>
        <div className="ward-days" role="group" aria-label="Ward days">{Array.from({ length: rules.days }, (_, i) => {
          const off = s.missed.includes(i)
          return <button key={i} aria-pressed={off} aria-label={`Day ${i + 1}, ${off ? 'missed' : 'present'}`} onClick={() => put({ extra: 0, missed: off ? s.missed.filter((n) => n !== i) : [...s.missed, i] })}>{i + 1}</button>
        })}</div>
        {enough
          ? <p className="fine" role="status">{present} of {rules.days} days{s.extra ? `, with ${s.extra} made up` : ''}. He needs {rules.attend}. {!s.missed.length && 'Try missing a week.'}</p>
          : <div className="notice"><p><b>{present} days is not enough.</b> It shows today, while there is still time to make it up.</p><button className="btn btn-small" onClick={() => put({ extra: rules.attend - present })}>Find make-up days</button></div>}
        <button className="btn" disabled={!enough} onClick={() => put({ at: 2 })}>Confirm the attendance</button>
      </>}

      {s.at === 2 && <>
        <h2>Fill in the logbook, then switch sides</h2>
        <p>Log a skill as Arjun. Then confirm it as {w.guide}, or send it back.</p>
        <ul className="doors-sign">{w.skills.map((x, i) => {
          const at = s.skills[i]
          return <li key={x} className={at === 'ok' ? 'is-set' : ''}>
            <span><b>{x}</b><small>{at === 'ok' ? `Confirmed by ${w.guide}` : at === 'sent' ? `Waiting for ${w.guide}` : at === 'back' ? 'Sent back: add what you learned' : 'Not logged yet'}</small></span>
            {at === 'sent' ? <span className="duo"><button className="btn btn-small" aria-label={`Confirm ${x}`} onClick={() => skill(i, 'ok')}>Confirm</button><button className="btn btn-small btn-outline" aria-label={`Send back ${x}`} onClick={() => skill(i, 'back')}>Send back</button></span>
              : at !== 'ok' && <button className="btn btn-small btn-outline" aria-label={`${at ? 'Log again' : 'Log'} ${x}`} onClick={() => skill(i, 'sent')}>{at ? 'Log it again' : 'Log it'}</button>}
          </li>
        })}</ul>
        <p className="fine" role="status">{done < rules.skills ? `${done} of ${rules.skills} needed skills confirmed` : `${done} confirmed. The assessment can open.`}</p>
        <button className="btn" disabled={done < rules.skills} onClick={() => put({ at: 3 })}>Go to the assessment</button>
      </>}

      {s.at === 3 && <>
        <h2>You are the examiner. Mark three stations.</h2>
        {stations.map((x, i) => <Slider key={x} label={x} min={0} max={10} value={s.marks[i]} show={`${s.marks[i]} of 10`} set={(v) => put({ marks: s.marks.map((m, n) => (n === i ? v : m)) })} />)}
        {weak >= 0
          ? <div className="notice"><p><b>{stations[weak]} is below {rules.station}.</b> He repeats that station, not the whole exam.</p><button className="btn btn-small" onClick={() => put({ repeated: true, marks: s.marks.map((m, n) => (n === weak ? 7 : m)) })}>Repeat this station</button></div>
          : <p className="fine">All three stations are passed.</p>}
        <button className="btn" disabled={weak >= 0} onClick={() => put({ at: 4 })}>Sign it off</button>
      </>}

      {s.at === 4 && <>
        <h2>The posting is closed, and the proof is ready</h2>
        <dl className="slip"><div><dt>Posting</dt><dd>{w.name}</dd></div><div><dt>Attendance</dt><dd>{present} of {rules.days}</dd></div><div><dt>Skills</dt><dd>{done} confirmed</dd></div><div><dt>Marks</dt><dd>{s.marks.reduce((a, b) => a + b)} of 30</dd></div></dl>
        <div className="score"><p><b>{log.length - you}</b>steps ran by themselves</p><p><b>{you}</b>needed a person</p></div>
        <p>When an inspection asks what Arjun did on the ward, the answer is already in one place.</p>
        <div className="actions"><Link className="btn" to="/contact?about=medical-college-digitalization">Show me this for my college</Link><button className="btn btn-outline" onClick={() => setS(fresh)}>Try another ward</button></div>
      </>}
    </Sim>
  )
}
