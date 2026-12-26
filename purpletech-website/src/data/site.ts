import { suite } from './suite'
import { university } from './university'
import { digitalMarketing } from './marketing'
import { medical } from './medical'
import { police } from './police'
import type { Solution } from './types'

export const site = {
  whatsapp: '917827858686',
  phone: '+91 78278 58686',
  email: 'hello@purpletech.in',
  infoEmail: 'info@purpletech.ca',
  locations: ['Canada', 'India', 'Dubai'],
}

/** The order here is the order on the site. */
export const solutions: Solution[] = [suite, university, medical, digitalMarketing, police]
export const solutionPath = (s: Solution) => `/solutions/${s.slug}`

/** The three main sections, in the order used by the menu, the home page, the footer and the enquiry form. */
export const sections = ['products', 'services', 'solutions'] as const
export type Section = (typeof sections)[number]
