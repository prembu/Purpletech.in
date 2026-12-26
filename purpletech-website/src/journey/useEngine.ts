import { useEffect, type RefObject } from 'react'
import { medical } from '../data/medical'
import { categories, products } from '../data/products'
import { suite } from '../data/suite'
import { university } from '../data/university'
import type { Engine } from './engine'

/** The names on the glass panes of the flight. */
export const content = {
  company: suite.flow!,
  campus: university.flow!,
  medical: medical.areas.map((a): [string, string] => [a.name, a.items[0][0]]),
  products: products.map((p): [string, string] => [p.name, categories.find((c) => c.id === p.category)!.name]),
}

interface Options {
  from: number
  speed?: number
  onMove?: (chapter: number) => void
  /** Called when the page can follow the flight. The picture itself is still being prepared. */
  onStart?: (engine: Engine) => void
  /** Called once the first frame is on screen. */
  onReady?: () => void
}

/** Loads the 3D scene after the page is readable. People who prefer less motion keep the still images. */
export function useEngine(canvas: RefObject<HTMLCanvasElement | null>, options: Options) {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let engine: Engine | undefined
    let gone = false
    const cleanup: (() => void)[] = []
    const begin = async () => {
      const [{ createEngine }] = await Promise.all([import('./engine'), document.fonts.load('600 54px "Host Grotesk Variable"').catch(() => null)])
      const el = canvas.current
      if (gone || !el) return
      engine = createEngine(el, content, options)
      const current = engine
      options.onStart?.(current)
      // It rests until most of the screen belongs to it, so nothing else on the page has to share the graphics chip.
      const seen = new IntersectionObserver(([e]) => (e.isIntersecting ? current.start() : current.stop()), { rootMargin: '0px 0px -70% 0px' })
      seen.observe(el)
      const size = new ResizeObserver(() => current.resize())
      size.observe(el)
      const lost = (e: Event) => { e.preventDefault(); current.stop(); el.classList.remove('is-ready') }
      el.addEventListener('webglcontextlost', lost)
      cleanup.push(() => { seen.disconnect(); size.disconnect(); el.removeEventListener('webglcontextlost', lost) })
      await current.prepare()
      if (gone) return
      el.classList.add('is-ready')
      options.onReady?.()
    }
    begin().catch(() => {}) // No WebGL: the still images stay.
    return () => {
      gone = true
      cleanup.forEach((f) => f())
      engine?.destroy()
    }
  }, [])
}
