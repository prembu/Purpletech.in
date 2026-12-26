import { productPath, products } from './products'
import { services, servicePath } from './services'
import { solutionPath, solutions } from './site'
import { worlds, type World } from './worlds'

export interface HomeItem { name: string; to: string; text: string; photo: string; world: World }

const page = (slug: string) => {
  const s = solutions.find((x) => x.slug === slug)!
  return { name: s.name, to: solutionPath(s), text: s.menu, photo: s.hero, world: worlds[slug] }
}
const automation = services.find((s) => s.slug === 'process-automation')!
const school = products.find((p) => p.slug === 'school-management-system')!

/** The solutions named on the home page, in order. All others stay in the menu and under Solutions. */
export const homeSolutions: HomeItem[] = [
  { ...page('e-business-suite'), world: { ...worlds['e-business-suite'], colour: 'navy' } },
  page('university-digitalization'),
  { name: 'School Digitalization', to: productPath(school), text: 'From admission to report card, with parents informed', photo: school.photo, world: worlds['school-digitalization'] },
  page('medical-college-digitalization'),
  page('digital-marketing'),
]

export interface Slide {
  name: string
  to: string
  world: World
  /** Shown in place of the main headline. */
  title?: string[]
  /** Buttons, when one is not enough. */
  links?: [name: string, to: string][]
}

/** The slides of the first screen. Neighbours should have different colours. */
export const slides: Slide[] = [
  { name: automation.name, to: servicePath(automation), world: { ...worlds['process-automation'], colour: 'sky' } },
  {
    name: 'Apps and CMS websites', to: '/services', world: { colour: 'gold', hat: 'head-set', things: ['cloud', 'phone', 'cursor', 'gear', 'browser'] },
    title: ['Design your app.', 'Launch your CMS website.'],
    links: [['Design my app', '/services/applications-with-ai'], ['Launch my website', '/services/digital-marketing-with-cms']],
  },
  ...homeSolutions,
]
