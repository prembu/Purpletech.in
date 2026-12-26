import { useState } from 'react'
import { photo } from '../asset'

const drafts = [
  { title: 'The rain is coming. Is your roof ready?', text: 'Book a free roof check this week. We bring the ladder.' },
  { title: 'One hour now, or a bucket in the hall later', text: 'Our team checks your roof before the first storm.' },
  { title: 'Sleep through the storm', text: 'A roof check takes an hour and lasts the whole season.' },
]
const pictures = ['towers', 'team', 'desk']
const channels = ['Website', 'Email', 'WhatsApp', 'Social media'] as const
type Channel = (typeof channels)[number]

/** A small content system: one text goes out to several channels once a person has approved it. */
export function ContentDesk() {
  const [draft, setDraft] = useState(0)
  const [title, setTitle] = useState(drafts[0].title)
  const [text, setText] = useState(drafts[0].text)
  const [picture, setPicture] = useState(pictures[0])
  const [on, setOn] = useState<Channel[]>(['Website', 'WhatsApp'])
  const [live, setLive] = useState(false)

  /** Every edit needs a new approval. */
  const edit = (apply: () => void) => { apply(); setLive(false) }
  const suggest = () => edit(() => {
    const next = (draft + 1) % drafts.length
    setDraft(next)
    setTitle(drafts[next].title)
    setText(drafts[next].text)
  })
  const shown = channels.filter((c) => on.includes(c))
  const ready = title.trim() !== '' && shown.length > 0

  return (
    <figure className="window desk">
      <div className="window-bar"><i /><i /><i /><span>Content desk</span></div>
      <div className="desk-body">
        <div className="desk-form">
          <h2>Write it once</h2>
          <label htmlFor="desk-title">Headline</label>
          <input id="desk-title" value={title} maxLength={70} onChange={(e) => edit(() => setTitle(e.target.value))} />
          <label htmlFor="desk-text">Text</label>
          <textarea id="desk-text" rows={3} value={text} maxLength={160} onChange={(e) => edit(() => setText(e.target.value))} />
          <button className="btn btn-outline btn-small" onClick={suggest}>Let AI suggest another</button>
          <fieldset>
            <legend>Picture</legend>
            <div className="desk-pictures">{pictures.map((p, i) => <button key={p} aria-label={`Picture ${i + 1}`} aria-pressed={p === picture} onClick={() => edit(() => setPicture(p))}><img src={photo(p, 'sm')} alt="" /></button>)}</div>
          </fieldset>
          <fieldset>
            <legend>Where should it go?</legend>
            <div className="chips">{channels.map((c) => <button key={c} aria-pressed={on.includes(c)} onClick={() => edit(() => setOn(on.includes(c) ? on.filter((x) => x !== c) : [...on, c]))}>{c}</button>)}</div>
          </fieldset>
          <button className="btn" disabled={!ready || live} onClick={() => setLive(true)}>{live ? 'Published' : 'Approve and publish'}</button>
          <p className="desk-say" role="status">{live ? `Now on ${shown.join(', ')}. Every answer will arrive in one inbox.` : ready ? 'A draft. Nobody outside can see it yet.' : 'Add a headline and choose at least one place.'}</p>
        </div>
        <div className="desk-views">
          {shown.map((c) => (
            <article key={c} className={`desk-view is-${c.split(' ')[0].toLowerCase()}`}>
              <h3>{c}<span>{live ? 'Live' : 'Draft'}</span></h3>
              <div><img src={photo(picture, 'sm')} alt="" /><b>{title}</b><p>{text}</p></div>
            </article>
          ))}
          {!shown.length && <p>Choose a place to see it there.</p>}
        </div>
      </div>
      <figcaption>A sample roofing company. Change the words yourself and watch every channel follow.</figcaption>
    </figure>
  )
}
