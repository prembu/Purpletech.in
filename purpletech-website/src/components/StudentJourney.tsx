import { useState } from 'react'
import { Link } from 'react-router'
import { credits, days, grade, needed, papers, programmes, subjects } from '../data/student-journey'
import { Sim, Slider, type Entry } from './Sim'

const stages: [string, string][] = [['Apply', 'Admissions'], ['Seat', 'Counselling'], ['Subjects', 'Registrar'], ['Fees', 'Accounts'], ['Exams', 'Exam cell'], ['Degree', 'Registrar']]
const fresh = { at: 0, name: '', prog: 0, papers: [] as number[], rank: 212, campus: '', late: false, picked: [] as number[], said: '', plan: '' as '' | 'full' | 'two', award: false, attend: 68, marks: 74, book: false, second: false }

/** The visitor becomes a sample student and takes one record from application to degree. */
export function StudentJourney() {
  const [s, setS] = useState(fresh)
  const put = (change: Partial<typeof fresh>) => setS((old) => ({ ...old, ...change }))
  const p = programmes[s.prog]
  const name = s.name.trim() || 'Neha Verma'
  const title = (i: number) => subjects[i].name || p.first
  const total = s.picked.reduce((n, i) => n + subjects[i].credits, 0)
  const seat = s.rank <= p.main ? 'Main campus' : s.rank <= p.city ? 'City campus' : ''
  const allowed = s.attend >= needed.attendance
  const passed = s.marks >= needed.marks
  const cleared = s.book && (s.plan === 'full' || s.second)

  const choose = (i: number) => {
    const x = subjects[i]
    if (s.picked.includes(i)) return put({ picked: s.picked.filter((n) => n !== i), said: '' })
    if (x.needs) return put({ said: `${title(i)} opens after you pass ${x.needs}.` })
    const clash = s.picked.find((n) => subjects[n].day === x.day && subjects[n].time === x.time)
    if (clash !== undefined) return put({ said: `${title(i)} clashes with ${title(clash)} on ${days[x.day]} at ${x.time}. Remove one to take the other.` })
    if (total + x.credits > credits.max) return put({ said: `That would pass the limit of ${credits.max} credits.` })
    put({ picked: [...s.picked, i], said: '' })
  }

  const log: Entry[] = []
  const add = (by: Entry['by'], text: string) => log.push({ by, text })
  s.papers.forEach((i) => add('system', `Checked document: ${papers[i]}`))
  if (s.at > 0) { add('you', `Applied for ${p.name}`); add('system', 'Opened one student record for every office') }
  if (s.at > 1) { if (s.late) add('system', 'Offered a seat when one opened in round 2'); add('you', `Accepted a seat at ${s.campus}`); add('system', 'Issued the student number and digital ID') }
  if (s.at > 2) { add('you', `Registered for ${total} credits`); add('system', 'Built the timetable and told the lecturers') }
  if (s.plan) { add('you', s.plan === 'full' ? 'Paid the semester fee' : 'Chose two instalments'); if (s.award) add('system', s.rank <= 300 ? 'Approved the merit scholarship' : 'Sent the scholarship request to the committee'); add('system', 'Issued the receipt') }
  if (s.at > 4) { add('system', 'Released the hall ticket'); add('system', `Published grade ${grade(s.marks)} to the portal`) }
  if (s.second) add('you', 'Paid the second instalment')
  if (s.book) add('you', 'Returned the library book')
  if (s.at > 4 && cleared) add('system', 'Cleared every office and prepared the degree')

  const card = (
    <div className="id-card">
      <div><b>{name}</b><span>{p.name}</span></div>
      <dl>
        <div><dt>Student no.</dt><dd>{s.at > 1 ? `26-${p.code}-0148` : 'Not yet'}</dd></div>
        <div><dt>Campus</dt><dd>{s.at > 1 ? s.campus : 'Not yet'}</dd></div>
        <div><dt>Credits</dt><dd>{s.at > 1 ? total : 'Not yet'}</dd></div>
        <div><dt>Fees</dt><dd>{s.plan === 'full' || s.second ? 'Paid' : s.plan ? 'Half paid' : 'Not yet'}</dd></div>
        <div><dt>Hall ticket</dt><dd>{s.at > 4 || (s.at === 4 && allowed) ? 'Issued' : s.at === 4 ? 'On hold' : 'Not yet'}</dd></div>
        <div><dt>Result</dt><dd>{s.at > 4 ? grade(s.marks) : 'Not yet'}</dd></div>
      </dl>
    </div>
  )

  return (
    <Sim title="Student record" stages={stages} at={s.at} log={log} aside={card}
      onStage={(i) => put({
        at: i, said: '',
        ...(i < 1 ? { papers: [] } : {}), ...(i < 2 ? { campus: '', late: false } : {}), ...(i < 3 ? { picked: i === 2 ? s.picked : [] } : {}),
        ...(i < 4 ? { plan: '' as const, award: false } : {}), book: false, second: false,
      })}
      note="A sample university with invented rules. Yours follows your own ordinances, programmes and approvals.">
      {s.at === 0 && <>
        <h2>You are the student. Apply.</h2>
        <label className="field">Your name<input value={s.name} maxLength={28} placeholder="Neha Verma" autoComplete="off" onChange={(e) => put({ name: e.target.value })} /></label>
        <div className="chips" role="group" aria-label="Programme">{programmes.map((x, i) => <button key={x.code} aria-pressed={i === s.prog} onClick={() => put({ prog: i })}>{x.name}</button>)}</div>
        <p>Tap each document to hand it in.</p>
        <div className="papers">{papers.map((x, i) => <button key={x} aria-pressed={s.papers.includes(i)} disabled={s.papers.includes(i)} onClick={() => put({ papers: [...s.papers, i] })}><b>{x}</b><small>{s.papers.includes(i) ? 'Checked' : 'Tap to upload'}</small></button>)}</div>
        <button className="btn" disabled={s.papers.length < 3} onClick={() => put({ at: 1 })}>Send the application</button>
      </>}

      {s.at === 1 && <>
        <h2>Set your entrance rank and see your seat</h2>
        <Slider label="Entrance rank" min={1} max={1000} value={s.rank} show={String(s.rank)} set={(rank) => put({ rank })} />
        <ul className="seats">{([['Main campus', p.main], ['City campus', p.city]] as const).map(([c, last]) => (
          <li key={c} className={s.rank <= last ? 'is-open' : ''}><span><b>{c}</b><small>Closes at rank {last}</small></span>
            {s.rank <= last ? <button className="btn btn-small" onClick={() => put({ campus: c, late: false, at: 2 })}>Accept</button> : <em>Full for this rank</em>}</li>
        ))}</ul>
        {!seat && <div className="notice"><p><b>No seat in round 1.</b> You keep your place, and the system offers the next one that opens.</p><button className="btn btn-small" onClick={() => put({ campus: 'City campus', late: true, at: 2 })}>Wait for round 2</button></div>}
      </>}

      {s.at === 2 && <>
        <h2>Build your own semester</h2>
        <p>Pick {credits.min} to {credits.max} credits. The system checks clashes and what you need to have passed.</p>
        <div className="chips subjects" role="group" aria-label="Subjects">{subjects.map((x, i) => <button key={title(i)} aria-pressed={s.picked.includes(i)} onClick={() => choose(i)}>{title(i)}<small>{x.credits} credits, {days[x.day]}</small></button>)}</div>
        <div className="week">{days.map((d, n) => <div key={d}><b>{d}</b>{s.picked.filter((i) => subjects[i].day === n).map((i) => <span key={i}>{title(i)}<small>{subjects[i].time}</small></span>)}</div>)}</div>
        <p className={s.said ? 'fine is-stop' : 'fine'} role="status">{s.said || (total < credits.min ? `${total} credits chosen, ${credits.min - total} more to go` : `${total} credits chosen. You can register.`)}</p>
        <button className="btn" disabled={total < credits.min} onClick={() => put({ at: 3, said: '' })}>Register these subjects</button>
      </>}

      {s.at === 3 && <>
        <h2>Choose how to pay</h2>
        <label className="tick"><input type="checkbox" checked={s.award} onChange={(e) => put({ award: e.target.checked })} /><span><b>Ask for the merit scholarship</b><small>{!s.award ? 'Your entrance rank is already on file, so there is no form.' : s.rank <= 300 ? 'Approved. Your rank is within the first 300.' : 'Sent to the committee, because your rank is above 300.'}</small></span></label>
        <div className="picks two">
          <button className="pick" onClick={() => put({ plan: 'full', at: 4 })}><b>Pay in full</b><span>Receipt now, and nothing left to remember.</span></button>
          <button className="pick" onClick={() => put({ plan: 'two', at: 4 })}><b>Two instalments</b><span>The second one gets a reminder on its own.</span></button>
        </div>
      </>}

      {s.at === 4 && <>
        <h2>How did the semester go?</h2>
        <Slider label="Attendance" min={40} max={100} value={s.attend} show={`${s.attend}%`} set={(attend) => put({ attend })} />
        {allowed ? <p className="fine">Above {needed.attendance}%, so the hall ticket is released.</p>
          : <div className="notice"><p><b>Hall ticket on hold.</b> Attendance is below {needed.attendance}%. The mentor was told weeks ago, while there was still time.</p><button className="btn btn-small" onClick={() => put({ attend: 78 })}>Attend extra classes</button></div>}
        <Slider label="Marks" min={0} max={100} value={s.marks} show={`${s.marks}, grade ${grade(s.marks)}`} set={(marks) => put({ marks })} />
        {!passed && <p className="fine is-stop">Below {needed.marks}. A repeat exam is booked. Move the marks up to see it pass.</p>}
        <button className="btn" disabled={!allowed || !passed} onClick={() => put({ at: 5 })}>Publish the result</button>
      </>}

      {s.at === 5 && !cleared && <>
        <h2>Every office has to say yes</h2>
        <ul className="doors-sign">
          <li className="is-set"><span><b>Registrar</b><small>All credits earned</small></span></li>
          <li className={s.plan === 'full' || s.second ? 'is-set' : ''}><span><b>Accounts</b><small>{s.plan === 'full' || s.second ? 'Nothing owed' : 'Second instalment is due'}</small></span>{s.plan === 'two' && !s.second && <button className="btn btn-small" onClick={() => put({ second: true })}>Pay it</button>}</li>
          <li className={s.book ? 'is-set' : ''}><span><b>Library</b><small>{s.book ? 'All books returned' : 'One book is still out'}</small></span>{!s.book && <button className="btn btn-small" onClick={() => put({ book: true })}>Return it</button>}</li>
        </ul>
      </>}

      {s.at === 5 && cleared && <>
        <h2>Congratulations, {name.split(' ')[0]}</h2>
        <div className="degree"><small>Sample certificate</small><b>{name}</b><p>{p.name}, grade {grade(s.marks)}</p><span>{s.campus}</span></div>
        <p>Six offices worked on one record, and nobody asked you for the same form twice.</p>
        <div className="actions"><Link className="btn" to="/contact?about=university-digitalization">Show me this for my university</Link><button className="btn btn-outline" onClick={() => setS(fresh)}>Start again</button></div>
      </>}
    </Sim>
  )
}
