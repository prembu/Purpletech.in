import { Link } from 'react-router'
import { site } from '../data/site'
import { Art } from './Art'
import { Swing } from './Swing'

export const Closing = ({ title, text, about }: { title: string; text: string; about?: string }) => (
  <section className="closing">
    <div className="closing-title">
      <Swing>{title}</Swing>
      <i className="badge" aria-hidden="true"><Art name="flower" /><b>We listen first</b></i>
    </div>
    <div className="closing-words">
      <p className="lead">{text}</p>
      <div className="actions">
        <Link className="btn" to={about ? `/contact?about=${about}` : '/contact'}>Book a demo</Link>
        <a className="btn btn-light" href={`https://wa.me/${site.whatsapp}`}>Message us on WhatsApp</a>
      </div>
    </div>
    <div className="closing-plane" aria-hidden="true"><svg viewBox="0 0 600 300"><path d="M-10 60C120 20 190 60 180 130S70 210 90 130 260 40 420 190 560 230 610 170" /></svg><Art name="plane" /></div>
  </section>
)
