import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { asset } from '../asset'
import { categories, productPath, products } from '../data/products'
import { servicePath, services } from '../data/services'
import { sections, solutionPath, solutions, type Section } from '../data/site'

interface Menu { name: string; all: string; wide: 1 | 3; groups: { name?: string; to?: string; links: { to: string; name: string; text?: string }[] }[] }
const menus: Record<Section, Menu> = {
  products: { name: 'Products', all: 'All products', wide: 3, groups: categories.map((c) => ({ name: c.name, to: `/products/${c.id}`, links: products.filter((p) => p.category === c.id).map((p) => ({ to: productPath(p), name: p.name })) })) },
  services: { name: 'Services', all: 'All services', wide: 1, groups: [{ links: services.map((s) => ({ to: servicePath(s), name: s.name, text: s.short })) }] },
  solutions: { name: 'Solutions', all: 'All solutions', wide: 1, groups: [{ links: solutions.map((s) => ({ to: solutionPath(s), name: s.name, text: s.menu })) }] },
}

export function Header() {
  const [dark, setDark] = useState(false)
  /** Once the page moves, the logo and the menu share a solid bar. */
  const [bar, setBar] = useState(false)
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState<Section | null>(null)
  const nav = useRef<HTMLElement>(null)
  const { pathname, hash } = useLocation()
  // Following a link closes the menu, so it folds away over the new page.
  useEffect(() => { setOpen(false); setMenu(null) }, [pathname, hash])
  // Without the bar, at the top of a page, the logo is white over dark colours.
  useEffect(() => {
    const check = () => {
      setBar(scrollY > 16)
      const under = [...document.querySelectorAll<HTMLElement>('[data-tone]')].find((s) => {
        const r = s.getBoundingClientRect()
        return r.top < 46 && r.bottom > 52
      })
      setDark(under?.dataset.tone === 'dark')
    }
    check()
    const look = new MutationObserver(check)
    look.observe(document.getElementById('main')!, { subtree: true, childList: true, attributeFilter: ['data-tone'] })
    window.addEventListener('scroll', check, { passive: true })
    return () => { look.disconnect(); window.removeEventListener('scroll', check) }
  }, [pathname])
  // The page behind the open menu stays still.
  useEffect(() => {
    document.documentElement.classList.toggle('is-held', open)
    return () => document.documentElement.classList.remove('is-held')
  }, [open])
  useEffect(() => {
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key !== 'Escape' : nav.current?.contains(e.target as Node)) return
      setMenu(null)
      if (e instanceof KeyboardEvent) setOpen(false)
    }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', close)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', close)
    }
  }, [])
  return (
    <header className={`header${open ? '' : bar ? ' is-bar' : dark ? ' is-over' : ''}`}>
      <div className="header-in">
        <Link to="/" className="logo" aria-label="PurpleTech home"><img src={asset('logo.webp')} alt="" width="760" height="273" /><img src={asset('logo-white.webp')} alt="" width="760" height="273" /></Link>
        <button className="burger" aria-expanded={open} aria-controls="nav" onClick={() => { setOpen(!open); setMenu(null) }}><i aria-hidden="true" />{open ? 'Close' : 'Menu'}</button>
        <nav id="nav" ref={nav} className={open ? 'nav is-open' : 'nav'} aria-label="Main">
          {sections.map((id) => {
            const m = menus[id]
            return (
              <div className="nav-group" key={id}>
                <NavLink to={`/${id}`}>{m.name}</NavLink>
                <button className="nav-more" aria-expanded={menu === id} aria-label={`Show ${id}`} onClick={() => setMenu(menu === id ? null : id)}>
                  <svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 6 6.5 11 1.5" /></svg>
                </button>
                <div className={`drop drop-${m.wide}${menu === id ? ' is-open' : ''}`} onClick={(e) => (e.target as Element).closest('a') && (setMenu(null), setOpen(false))}>
                  <div className="drop-in">
                    {m.groups.map((g, i) => (
                      <div key={i}>
                        {g.to && <Link className="drop-name" to={g.to}>{g.name}</Link>}
                        <ul>{g.links.map((l) => <li key={l.to}><Link to={l.to}><b>{l.name}</b>{l.text && <span>{l.text}</span>}</Link></li>)}</ul>
                      </div>
                    ))}
                    <Link className="drop-all" to={`/${id}`}>{m.all}</Link>
                  </div>
                </div>
              </div>
            )
          })}
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact" className="nav-demo">Book a demo</NavLink>
        </nav>
      </div>
      <div className={open ? 'nav-dim is-open' : 'nav-dim'} onClick={() => setOpen(false)} />
    </header>
  )
}
