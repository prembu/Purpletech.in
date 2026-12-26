import type { Drawing } from '../components/Art'
import type { Hat } from '../components/Robot'

/** One flat colour with the things that live in it. The colours come from the silk, the light and the night of the brand. */
export interface World {
  colour: 'sky' | 'gold' | 'ice' | 'royal' | 'navy'
  hat: Hat
  /** The first belongs to the top left, the last to the bottom right. */
  things: [Drawing, Drawing, Drawing, Drawing, Drawing]
}
export const isDark = (w: World) => w.colour === 'royal' || w.colour === 'navy'

export const worlds: Record<string, World> = {
  // Solutions
  'e-business-suite': { colour: 'sky', hat: 'none', things: ['burst', 'invoice', 'truck', 'coin', 'box'] },
  'university-digitalization': { colour: 'gold', hat: 'cap', things: ['cloud', 'campus', 'book', 'medal', 'pencil'] },
  'school-digitalization': { colour: 'royal', hat: 'none', things: ['burst', 'bus', 'bell', 'book', 'pencil'] },
  'medical-college-digitalization': { colour: 'ice', hat: 'doctor', things: ['flower', 'heart', 'clip', 'cross', 'pill'] },
  'digital-marketing': { colour: 'royal', hat: 'head-set', things: ['burst', 'bubble', 'megaphone', 'cursor', 'chart'] },
  'police-automation': { colour: 'navy', hat: 'officer', things: ['cloud', 'shield', 'siren', 'camera', 'clip'] },
  // Services
  'websites-with-ai': { colour: 'sky', hat: 'none', things: ['burst', 'browser', 'cursor', 'bubble', 'phone'] },
  'applications-with-ai': { colour: 'gold', hat: 'head-set', things: ['cloud', 'phone', 'gear', 'bubble', 'browser'] },
  'digital-marketing-with-cms': { colour: 'royal', hat: 'head-set', things: ['burst', 'megaphone', 'bubble', 'chart', 'cursor'] },
  'process-automation': { colour: 'ice', hat: 'none', things: ['flower', 'gear', 'invoice', 'box', 'clip'] },
  'rollout-and-support': { colour: 'gold', hat: 'helmet', things: ['cloud', 'wrench', 'clip', 'gear', 'truck'] },
  // Products, by category
  education: { colour: 'gold', hat: 'cap', things: ['cloud', 'book', 'campus', 'pencil', 'medal'] },
  health: { colour: 'sky', hat: 'doctor', things: ['burst', 'heart', 'pill', 'clip', 'cross'] },
  corporate: { colour: 'royal', hat: 'head-set', things: ['burst', 'chart', 'invoice', 'coin', 'box'] },
  // Pages
  products: { colour: 'gold', hat: 'none', things: ['cloud', 'box', 'book', 'heart', 'chart'] },
  services: { colour: 'sky', hat: 'helmet', things: ['burst', 'browser', 'wrench', 'megaphone', 'gear'] },
  solutions: { colour: 'royal', hat: 'none', things: ['burst', 'campus', 'truck', 'shield', 'heart'] },
  about: { colour: 'gold', hat: 'none', things: ['cloud', 'gear', 'bubble', 'clip', 'plane'] },
}
