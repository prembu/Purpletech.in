import { useEffect, useRef, type ReactNode } from 'react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router'
import { paths } from './routes'

// Draft previews are served from one file, so the page is kept in the hash as a plain name.
const toHash = (path: string) => (path === '/' ? 'home' : path.slice(1).replaceAll('/', '-'))
const fromHash = () => paths.find((p) => toHash(p) === location.hash.slice(1))

function Sync() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const current = useRef(pathname)
  current.current = pathname
  useEffect(() => {
    if (fromHash() !== pathname && !(pathname === '/' && !location.hash)) location.hash = toHash(pathname)
  }, [pathname])
  useEffect(() => {
    const onHash = () => {
      const path = fromHash()
      if (path && path !== current.current) navigate(path)
    }
    // Links within a page scroll without touching the hash, so Back still works.
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest('a[href^="#"]')
      if (!link) return
      e.preventDefault()
      document.getElementById(link.getAttribute('href')!.slice(1))?.scrollIntoView()
    }
    addEventListener('hashchange', onHash)
    document.addEventListener('click', onClick)
    return () => {
      removeEventListener('hashchange', onHash)
      document.removeEventListener('click', onClick)
    }
  }, [navigate])
  return null
}
export const PreviewRouter = ({ children }: { children: ReactNode }) => (
  <MemoryRouter initialEntries={[fromHash() ?? '/']}><Sync />{children}</MemoryRouter>
)
