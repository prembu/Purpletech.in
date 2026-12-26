/** The curves reach past both edges, because letters that run off their curve disappear. */
const curves = [
  (y: number, w: number) => `M${-0.3 * w} ${y + w * 0.073}Q${w * 0.36} ${y - w * 0.07} ${w * 1.3} ${y + w * 0.008}`,
  (y: number, w: number) => `M${-0.3 * w} ${y - w * 0.038}Q${w * 0.56} ${y + w * 0.06} ${w * 1.3} ${y - w * 0.022}`,
  (y: number, w: number) => `M${-0.3 * w} ${y - w * 0.005}Q${w * 0.5} ${y - w * 0.03} ${w * 1.3} ${y + w * 0.06}`,
]
const arch = (y: number, w: number) => `M${-0.1 * w} ${y + w * 0.077}Q${w / 2} ${y - w * 0.088} ${w * 1.1} ${y + w * 0.077}`

/** Splits words over lines of about the same length. */
export function lines(text: string, most: number): string[] {
  const words = text.split(' ')
  const goal = text.length / Math.max(1, Math.ceil(text.length / most))
  const out: string[] = []
  for (const word of words) {
    const now = out[out.length - 1]
    if (now !== undefined && now.length + word.length / 2 < goal) out[out.length - 1] = `${now} ${word}`
    else out.push(word)
  }
  return out
}

const Drawn = ({ text, most, width, className }: { text: string; most: number; width: number; className: string }) => {
  const rows = lines(text, most)
  const longest = Math.max(...rows.map((r) => r.length))
  const size = Math.min(width * (rows.length === 1 ? 0.24 : 0.17), (width - 50) / (longest * 0.67))
  const step = size * (width < 900 ? 1.16 : 1.06)
  const top = size * 1.02 + 30
  return (
    <svg className={className} viewBox={`0 0 ${width} ${Math.round(top + step * (rows.length - 1) + size * 0.3 + 50)}`} style={{ fontSize: size }}>
      {rows.map((row, i) => {
        const id = `swing-${className}-${text.replace(/\W+/g, '')}-${i}`
        const x = rows.length === 1 ? 50 : [48, 52.5, 49][i % 3]
        return <g key={id} className="swing-row"><path id={id} d={(rows.length === 1 ? arch : curves[i % 3])(top + step * i, width)} fill="none" /><text><textPath href={`#${id}`} startOffset={`${x}%`} textAnchor="middle">{row}</textPath></text></g>
      })}
    </svg>
  )
}

/** A heading in giant letters that swing. Screen readers and search engines get the plain words. */
export const Swing = ({ as: Tag = 'h2', children }: { as?: 'h1' | 'h2'; children: string }) => (
  <Tag className="swing" aria-label={children}>
    <span className="sr">{children}</span>
    <span aria-hidden="true"><Drawn text={children} most={17} width={1200} className="for-wide" /><Drawn text={children} most={11} width={600} className="for-narrow" /></span>
  </Tag>
)

/** One word across the whole screen. */
export const Word = ({ children }: { children: string }) => <h2 className="word" style={{ '--letters': children.length } as React.CSSProperties}>{children}</h2>
