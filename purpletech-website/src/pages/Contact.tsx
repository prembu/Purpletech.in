import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { categories, products } from '../data/products'
import { services } from '../data/services'
import { Robot } from '../components/Robot'
import { sections, site, solutions, type Section } from '../data/site'

/** Everything a visitor can ask about. The address of this page names one of them by its slug. */
const topics: { slug: string; name: string; parts: string[] }[] = [
  ...products.map((p) => ({ slug: p.slug, name: p.name, parts: p.covers.map(([name]) => name) })),
  ...services.map((s) => ({ slug: s.slug, name: s.name, parts: s.items.map(([name]) => name) })),
  ...solutions.map((s) => ({ slug: s.slug, name: s.name, parts: s.areas.map((a) => a.name) })),
]
const options: Record<Section, { label: string; names: string[] }[]> = {
  products: categories.map((c) => ({ label: `${c.name} products`, names: products.filter((p) => p.category === c.id).map((p) => p.name) })),
  services: [{ label: 'Services', names: services.map((s) => s.name) }],
  solutions: [{ label: 'Solutions', names: solutions.map((s) => s.name) }],
}
const empty = { name: '', organization: '', email: '', phone: '', about: '', message: '', website: '' }
type Field = keyof typeof empty
type State = 'open' | 'sending' | 'sent' | 'failed' | 'busy' | 'draft'
const labels: Partial<Record<Field, string>> = { name: 'Your name', email: 'Email', phone: 'Phone or WhatsApp', organization: 'Organization' }

export function Contact() {
  const [params] = useSearchParams()
  const [form, setForm] = useState(empty)
  const [state, setState] = useState<State>('open')
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const formRef = useRef<HTMLFormElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)
  const topic = topics.find((t) => t.slug === params.get('about'))
  const about = topic?.name
  // Parts ticked on another page arrive as numbers.
  const parts = topic?.parts ?? []
  const plan = (params.get('plan') ?? '').split('.').flatMap((n) => (n && parts[+n] ? [parts[+n]] : [])).join(', ')
  useEffect(() => { if (about) setForm((f) => ({ ...f, about, message: f.message || (plan && `I would like to start with: ${plan}.`) })) }, [about, plan])
  useEffect(() => { formRef.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus() }, [errors])
  useEffect(() => { if (state === 'sent') doneRef.current?.focus() }, [state])
  const set = (key: Field) => ({ id: `f-${key}`, value: form[key], onChange: (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value }) })
  const line = (key: Field, autoComplete: string, type = 'text') => (
    <div>
      <label htmlFor={`f-${key}`}>{labels[key]}</label>
      <input {...set(key)} type={type} autoComplete={autoComplete} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `e-${key}` : undefined} />
      {errors[key] && <p className="form-error" id={`e-${key}`}>{errors[key]}</p>}
    </div>
  )
  const send = async (e: FormEvent) => {
    e.preventDefault()
    if (state === 'sending') return
    if (import.meta.env.MODE === 'preview') return setState('draft')
    setState('sending')
    setErrors({})
    try {
      const res = await fetch('/api/enquiry.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const data: { ok: boolean; errors?: Partial<Record<Field, string>> } = await res.json()
      if (data.errors) setErrors(data.errors)
      setState(data.ok ? 'sent' : data.errors ? 'open' : res.status === 429 ? 'busy' : 'failed')
    } catch {
      setState('failed')
    }
  }
  const text = [
    `Hello PurpleTech, I would like to book a demo${form.about ? ` of ${form.about}` : ''}.`,
    form.name && `Name: ${form.name}`, form.organization && `Organization: ${form.organization}`, form.email && `Email: ${form.email}`, form.phone && `Phone: ${form.phone}`, form.message,
  ].filter(Boolean).join('\n')
  const whatsapp = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`
  const subject = `Demo request${form.about ? `: ${form.about}` : ''}`
  const email = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`
  return (
    <section className="wrap page-head section-end contact">
      <div>
        <h1>Book a demo</h1>
        <p className="lead">Tell us what you want to see. We will write or call to agree a time.</p>
        <dl className="rows">
          <div><dt>WhatsApp</dt><dd><a href={`https://wa.me/${site.whatsapp}`}>{site.phone}</a></dd></div>
          <div><dt>Email</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a><br /><a href={`mailto:${site.infoEmail}`}>{site.infoEmail}</a></dd></div>
          <div><dt>Where we work</dt><dd>{site.locations.join(', ')}</dd></div>
        </dl>
        <Robot className="contact-robot" />
      </div>
      {state === 'sent' ? (
        <div className="form-done" ref={doneRef} tabIndex={-1}>
          <h2>Enquiry sent</h2>
          <p>Thank you, {form.name.trim()}. We will answer by {form.email && form.phone ? 'email or phone' : form.email ? 'email' : 'phone'}.</p>
          <div className="actions"><button className="btn btn-outline" type="button" onClick={() => { setForm(empty); setState('open') }}>Send another enquiry</button></div>
        </div>
      ) : <form ref={formRef} onSubmit={send} noValidate>
        {line('name', 'name')}
        <div className="form-two">{line('email', 'email', 'email')}{line('phone', 'tel', 'tel')}</div>
        <label htmlFor="f-organization">{labels.organization}</label><input {...set('organization')} autoComplete="organization" />
        <div className="form-trap" aria-hidden="true"><label htmlFor="f-website">Leave this empty</label><input {...set('website')} tabIndex={-1} autoComplete="off" /></div>
        <label htmlFor="f-about">I am interested in</label>
        <select {...set('about')}>
          <option value="">Choose one, or leave open</option>
          {sections.flatMap((id) => options[id]).map((o) => <optgroup key={o.label} label={o.label}>{o.names.map((name) => <option key={name}>{name}</option>)}</optgroup>)}
        </select>
        <label htmlFor="f-message">What should we show you?</label><textarea {...set('message')} rows={5} />
        <div className="actions">
          <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Send enquiry'}</button>
          <a className="btn btn-outline" href={whatsapp}>Send by WhatsApp instead</a>
        </div>
        <p className="form-note" role="status">
          {state === 'failed' && <>The enquiry was not sent. Check your connection and try again, or <a href={email}>send it from your email app</a>. What you wrote is still here.</>}
          {state === 'busy' && <>We already have several enquiries from you. For anything more, <a href={whatsapp}>write to us on WhatsApp</a>.</>}
          {state === 'draft' && 'This is a preview, so nothing was sent. The form sends once the site is on your hosting.'}
        </p>
      </form>}
    </section>
  )
}
