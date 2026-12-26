import { photo } from '../asset'
import { blurs } from '../data/blurs'

interface Props {
  name: string
  /** For the picture a page opens with: it is fetched before anything else. All others wait until they are almost in view. */
  eager?: boolean
  /** For cards and other small places: always the small cut. */
  small?: boolean
  className?: string
}

/** A photograph with an upright version for phones. Decorative: the words next to it carry the meaning. */
export const Photo = ({ name, eager, small, className }: Props) => (
  <picture>
    {!small && <source media="(orientation: portrait)" srcSet={photo(name, 'tall')} />}
    {!small && <source media="(max-width: 1100px)" srcSet={photo(name, 'sm')} />}
    <img
      className={className}
      src={photo(name, small ? 'sm' : undefined)}
      style={{ background: `url(data:image/webp;base64,${blurs[name]}) center / cover` }}
      alt=""
      loading={eager ? undefined : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
    />
  </picture>
)
