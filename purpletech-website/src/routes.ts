import { categories, productPath, products } from './data/products'
import { servicePath, services } from './data/services'
import { solutionPath, solutions } from './data/site'

export const paths = [
  '/', '/solutions', ...solutions.map(solutionPath),
  '/products', ...categories.map((c) => `/products/${c.id}`), ...products.map(productPath),
  '/services', ...services.map(servicePath), '/about', '/contact',
]

/** Addresses from earlier versions of the site, and where they lead now. */
export const oldPaths: Record<string, string> = {
  '/product': '/solutions/e-business-suite',
  ...Object.fromEntries(['base', 'advanced', 'pro', 'pro-max', 'pro-max-ultra'].map((e) => [`/product/${e}`, '/solutions/e-business-suite#automation'])),
  '/industries': '/solutions/e-business-suite#industries',
  '/request': '/contact',
  ...Object.fromEntries(['library-digitalization', 'digital-education', 'smart-learning'].map((s) => [`/solutions/${s}`, '/solutions/university-digitalization'])),
  ...Object.fromEntries(['conference-room', 'auditorium'].map((s) => [`/solutions/${s}`, '/solutions'])),
  ...Object.fromEntries(['audio-video-broadcasting', 'multimedia-animation'].map((s) => [`/solutions/${s}`, '/solutions/digital-marketing'])),
  '/solutions/security-surveillance': '/solutions/police-automation',
  '/products/education/engineering-college-management': '/products/education/college-institute-management',
  ...Object.fromEntries(['smart-learning-cms', 'online-examination-system', 'entrance-exam-admission-system', 'library-management-system'].map((p) => [`/products/education/${p}`, '/products/education/university-automation-software'])),
  '/products/medical': '/products/health',
  ...Object.fromEntries(['medical-college-management', 'hospital-management-system'].map((p) => [`/products/medical/${p}`, `/products/health/${p}`])),
  '/products/medical/bioinformatics-mis': '/products/health',
  '/products/corporate/account-management-system': '/products/corporate/erp-software',
}

export function pageMeta(path: string): { title: string; description: string } {
  const end = ' | PurpleTech'
  const solution = solutions.find((s) => solutionPath(s) === path)
  if (solution) return { title: solution.name + end, description: solution.summary }
  const service = services.find((s) => servicePath(s) === path)
  if (service) return { title: service.name + end, description: service.text }
  const product = products.find((p) => productPath(p) === path)
  if (product) return { title: product.name + end, description: product.short }
  const category = categories.find((c) => `/products/${c.id}` === path)
  if (category) return { title: `${category.name} products${end}`, description: category.text }
  switch (path) {
    case '/': return { title: 'PurpleTech | Process automation and AI for your business', description: 'PurpleTech automates business processes with software and AI. See our products, services and solutions, from websites with AI to E-Business Suite.' }
    case '/solutions': return { title: 'Solutions' + end, description: 'E-Business Suite, University Digitalization, Medical College Digitalization, Digital Marketing and Police Automation.' }
    case '/products': return { title: 'Products' + end, description: 'Education, health and corporate software from PurpleTech.' }
    case '/services': return { title: 'Services' + end, description: 'Websites with AI, applications with AI, digital marketing with CMS, process automation, and rollout and support.' }
    case '/about': return { title: 'About' + end, description: 'PurpleTech works from Canada, India and Dubai on business software and digital services.' }
    case '/contact': return { title: 'Contact' + end, description: 'Book a demo or ask a question. We answer by phone, WhatsApp or email.' }
    default: return { title: 'Page not found' + end, description: 'This page does not exist.' }
  }
}
