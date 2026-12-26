import { useEffect, useRef } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { About } from './pages/About'
import { Contact } from './pages/Contact'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { ProductPage } from './pages/ProductPage'
import { Products } from './pages/Products'
import { ServicePage } from './pages/ServicePage'
import { Services } from './pages/Services'
import { SolutionPage } from './pages/SolutionPage'
import { Solutions } from './pages/Solutions'
import { pageMeta } from './routes'
import { warm } from './warm'

export function App() {
  const { pathname, hash, key } = useLocation()
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  useEffect(() => {
    document.title = pageMeta(pathname.replace(/(.)\/$/, '$1')).title
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else if (!first.current) {
      window.scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
    }
    first.current = false
  }, [pathname, hash, key])
  useEffect(() => {
    const signs = ['pointerover', 'touchstart', 'focusin'] as const
    signs.forEach((s) => document.addEventListener(s, warm, { passive: true }))
    return () => signs.forEach((s) => document.removeEventListener(s, warm))
  }, [])

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" ref={main} tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/solutions" element={<Solutions />} />
          <Route path="/solutions/:slug" element={<SolutionPage />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:category" element={<Products />} />
          <Route path="/products/:category/:slug" element={<ProductPage />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:slug" element={<ServicePage />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
