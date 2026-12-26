import type { ReactNode } from 'react'
import { isDark, type World } from '../data/worlds'
import { Art } from './Art'
import { Photo } from './Photo'
import { Swing } from './Swing'
import { Things } from './Things'

interface Props {
  world: World
  title: string
  text: string
  above?: ReactNode
  children?: ReactNode
  /** With a photograph the page opens with the picture on one side. Without one, the title fills the screen. */
  photo?: string
  /** Drawn over the photograph. */
  light?: ReactNode
}

/** The top of an inner page: one flat colour, giant letters and a few things from that world. */
export const PageHero = ({ world, title, text, above, children, photo, light }: Props) => (
  <section className={`page-hero world is-${world.colour}${photo ? ' has-photo' : ''}`} data-tone={isDark(world) ? 'dark' : 'light'}>
    {photo ? (
      <>
        <div className="page-hero-photo"><Photo name={photo} eager />{light}</div>
        <div className="page-hero-words">
          {above}<h1>{title}</h1><p className="lead">{text}</p>{children}
          <div className="page-hero-row" aria-hidden="true">{world.things.slice(1, 5).map((t) => <Art key={t} name={t} />)}</div>
        </div>
      </>
    ) : (
      <><Things world={world} /><div className="page-hero-words">{above}<Swing as="h1">{title}</Swing><p className="lead">{text}</p>{children}</div></>
    )}
  </section>
)
