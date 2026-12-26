import { photo } from './asset'
import { productPath, products } from './data/products'
import { servicePath, services } from './data/services'
import { solutionPath, solutions } from './data/site'

/** The photograph a page opens with. The other pages open with drawings. */
export const heroes: Record<string, string> = {
  ...Object.fromEntries(products.map((p) => [productPath(p), p.photo])),
  ...Object.fromEntries(services.map((s) => [servicePath(s), s.hero ?? s.photo])),
  ...Object.fromEntries(solutions.map((s) => [solutionPath(s), s.hero])),
}

const done = new Set<string>()
/** Fetches the opening photograph of the page behind a link, as soon as a visitor points at it or touches it. */
export function warm(e: Event) {
  const link = (e.target as Element | null)?.closest?.('a[href]')
  const path = link?.getAttribute('href')?.replace(/^#/, '').replace(/[?#].*$/, '').replace(/(.)\/$/, '$1')
  const name = path && heroes[path]
  if (!name || done.has(name)) return
  done.add(name)
  const cut = matchMedia('(orientation: portrait)').matches ? 'tall' : matchMedia('(max-width: 1100px)').matches ? 'sm' : undefined
  new Image().src = photo(name, cut)
}
