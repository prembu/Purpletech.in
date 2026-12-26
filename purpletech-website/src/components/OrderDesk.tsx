import { useState } from 'react'
import { Link } from 'react-router'
import { bankLines, buyers, limit, stock } from '../data/order-desk'
import { Sim, Slider, type Entry } from './Sim'

const stages: [string, string][] = [['Enquiry', 'Sales'], ['Quote', 'Sales'], ['Stock', 'Warehouse'], ['Delivery', 'Operations'], ['Invoice', 'Finance']]
const fresh = { at: 0, buyer: -1, qty: [0, 0, 0], discount: 5, approved: false, ship: '' as '' | 'split' | 'together', doors: ['', ''] as ('' | 'ok' | 'damaged')[], bank: -1 }

/** A sample order the visitor takes from the first message to a matched payment. */
export function OrderDesk() {
  const [s, setS] = useState(fresh)
  const put = (change: Partial<typeof fresh>) => setS((old) => ({ ...old, ...change }))
  const buyer = buyers[s.buyer]
  const lines = stock.map((p, i) => ({ ...p, i, want: s.qty[i], have: Math.min(s.qty[i], p.free), short: Math.max(0, s.qty[i] - p.free) }))
  const wanted = lines.filter((l) => l.want > 0)
  const short = wanted.filter((l) => l.short > 0)
  const units = wanted.reduce((n, l) => n + l.want, 0)
  const over = s.discount > limit
  const damaged = s.doors.filter((d) => d === 'damaged').length
  const list = (of: typeof wanted, key: 'want' | 'short') => of.map((l) => `${l[key]} ${l[key] === 1 ? l.one : l.many}`).join(', ')
  const paid = bankLines[s.bank]?.right

  const log: Entry[] = []
  const add = (by: Entry['by'], text: string) => log.push({ by, text })
  if (buyer) { add('system', `Read the message from ${buyer.name}`); add('system', 'Opened the customer record and drafted a quote') }
  if (s.at > 1 || (s.at === 1 && s.approved)) { if (over) add('you', `Approved a ${s.discount}% discount as sales manager`) }
  if (s.at > 1) {
    add('system', 'Turned the accepted quote into order SO-2041')
    add('system', short.length ? 'Reserved what is on the shelf' : `Reserved all ${units} units`)
    if (short.length) add('system', `Ordered ${list(short, 'short')} from the supplier`)
    if (s.ship) add('you', s.ship === 'split' ? 'Chose to send two shipments' : 'Chose to wait and send everything together')
  }
  if (s.at > 2) {
    add('system', 'Booked the delivery and told the customer')
    s.doors.forEach((d, i) => d && add('you', d === 'ok' ? `Signed for ${buyer.doors[i]}` : `Reported a damaged item at ${buyer.doors[i]}`))
    if (damaged) add('system', `Sent ${damaged === 1 ? 'a replacement' : `${damaged} replacements`} and kept ${damaged === 1 ? 'it' : 'them'} off the invoice`)
  }
  if (s.at > 3) { add('system', `Made invoice INV-0932 for ${units - damaged} units`); if (paid) { add('you', 'Matched the payment'); add('system', 'Closed the order and updated the reports') } }
  const you = log.filter((e) => e.by === 'you').length

  return (
    <Sim title="Order desk" stages={stages} at={s.at} log={log}
      onStage={(i) => put(i === 0 ? fresh : { at: i, ...(i < 2 ? { approved: false } : {}), ...(i < 3 ? { ship: '', doors: ['', ''] } : {}), ...(i < 4 ? { bank: -1 } : {}) })}
      note="A sample order desk with invented customers and stock. Yours follows your own products and rules.">
      {s.at === 0 && <>
        <h2>Three messages came in. Open one.</h2>
        <div className="picks">{buyers.map((b, i) => (
          <button key={b.name} className="pick" onClick={() => put({ at: 1, buyer: i, qty: b.qty })}><small>{b.by}</small><b>{b.name}</b><span>“{b.says}”</span></button>
        ))}</div>
      </>}

      {s.at === 1 && <>
        <h2>The quote is ready. Change anything.</h2>
        <ul className="lines">{lines.map((l) => (
          <li key={l.many}>
            <span><b>{l.name}</b><small>{l.free} free in stock</small></span>
            <span className="stepper">
              <button aria-label={`Fewer ${l.many}`} disabled={!l.want} onClick={() => put({ approved: false, qty: s.qty.map((q, i) => (i === l.i ? Math.max(0, q - 10) : q)) })}>−</button>
              <output aria-label={l.name}>{l.want}</output>
              <button aria-label={`More ${l.many}`} disabled={l.want >= 200} onClick={() => put({ approved: false, qty: s.qty.map((q, i) => (i === l.i ? q + 10 : q)) })}>+</button>
            </span>
          </li>
        ))}</ul>
        <Slider label="Discount" min={0} max={25} value={s.discount} show={`${s.discount}%`} set={(discount) => put({ discount, approved: false })} />
        {over && !s.approved
          ? <div className="notice"><p><b>This one needs a person.</b> Anything above {limit}% waits for the sales manager. For now, that is you.</p><button className="btn btn-small" onClick={() => put({ approved: true })}>Approve {s.discount}%</button></div>
          : <p className="fine">{over ? 'Approved. The quote can go out.' : `Within the ${limit}% limit, so nobody has to approve it.`}</p>}
        <button className="btn" disabled={!units || (over && !s.approved)} onClick={() => put({ at: 2 })}>Send it. The customer accepts</button>
      </>}

      {s.at === 2 && <>
        <h2>{short.length ? 'Not everything is on the shelf' : 'Everything is on the shelf'}</h2>
        <ul className="bars">{wanted.map((l) => (
          <li key={l.many}>
            <span><b>{l.name}</b><small>{l.short ? `${l.have} reserved, ${l.short} on order` : `${l.have} reserved`}</small></span>
            <i style={{ '--have': `${(l.have / l.want) * 100}%` } as React.CSSProperties} />
          </li>
        ))}</ul>
        {short.length > 0 ? <>
          <p>The system has already ordered {list(short, 'short')} from the supplier, due Friday. How should we deliver?</p>
          <div className="picks two">
            <button className="pick" onClick={() => put({ ship: 'split', at: 3 })}><b>Send two shipments</b><span>What we have goes today. The rest follows on Friday.</span></button>
            <button className="pick" onClick={() => put({ ship: 'together', at: 3 })}><b>Send it all on Friday</b><span>One delivery for everything.</span></button>
          </div>
        </> : <button className="btn" onClick={() => put({ at: 3 })}>Send it out</button>}
      </>}

      {s.at === 3 && <>
        <h2>The van is at the door. You are the customer.</h2>
        <ul className="doors-sign">{buyer.doors.map((d, i) => (
          <li key={d} className={s.doors[i] ? 'is-set' : ''}>
            <span><b>{d}</b><small>{s.doors[i] === 'ok' ? 'Signed, all in order' : s.doors[i] ? 'Signed, one item damaged' : 'Waiting for a signature'}</small></span>
            {!s.doors[i] && <span className="duo">
              <button className="btn btn-small" onClick={() => put({ doors: s.doors.map((x, n) => (n === i ? 'ok' : x)) })}>Sign</button>
              <button className="btn btn-small btn-outline" onClick={() => put({ doors: s.doors.map((x, n) => (n === i ? 'damaged' : x)) })}>One is damaged</button>
            </span>}
          </li>
        ))}</ul>
        <button className="btn" disabled={s.doors.includes('')} onClick={() => put({ at: 4 })}>Go to the invoice</button>
      </>}

      {s.at === 4 && !paid && <>
        <h2>The invoice wrote itself. Which payment is it?</h2>
        <dl className="slip"><div><dt>Invoice</dt><dd>INV-0932</dd></div><div><dt>Customer</dt><dd>{buyer.name}</dd></div><div><dt>Delivered</dt><dd>{units - damaged} units{damaged ? `, ${damaged} replaced` : ''}</dd></div><div><dt>Discount</dt><dd>{s.discount}%</dd></div></dl>
        <div className="picks">{bankLines.map((b, i) => (
          <button key={b.id} className={i === s.bank ? 'pick is-wrong' : 'pick'} onClick={() => put({ bank: i })}><small>Bank line</small><b>{b.right ? `${b.text} ${buyer.name}` : b.text}</b><span>{i === s.bank ? b.why : b.note}</span></button>
        ))}</div>
      </>}

      {s.at === 4 && paid && <>
        <h2>Order closed. Nobody typed it twice.</h2>
        <div className="score"><p><b>{log.length - you}</b>steps ran by themselves</p><p><b>{you}</b>needed you</p></div>
        <p>You took {list(wanted, 'want')} from a message to a matched payment. Your own process would have your products, limits and people in it.</p>
        <div className="actions"><Link className="btn" to="/contact?about=e-business-suite">Show me this for my business</Link><button className="btn btn-outline" onClick={() => setS(fresh)}>Take another order</button></div>
      </>}
    </Sim>
  )
}
