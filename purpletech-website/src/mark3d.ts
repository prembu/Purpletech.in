/** The PurpleTech mark as a solid block, drawn flat like the illustrations. No WebGL: it is on screen at once, on any device. */
type P2 = [number, number]
type P3 = [number, number, number]

const arc = (cx: number, cy: number, r: number, from: number, to: number, n: number): P2[] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] })
const quarter = Math.PI / 2
/** The outlines of `public/mark.svg`, moved so that its middle is at 0, 0. */
const middle: P2 = [366.5, 411.5]
const moved = (points: P2[]) => points.map(([x, y]): P2 => [x - middle[0], y - middle[1]])
const bowl = moved([[63, 62], ...arc(416, 316, 254, -quarter, 1.367, 34), [365, 621], [365, 467], ...arc(416, 315, 152, quarter, -quarter, 26), [163, 163]])
const stem = moved([[163, 264], ...arc(416, 315, 51, -quarter, quarter, 14), [265, 366], [265, 680], [163, 738]])
/** Height and width of the mark in its own units. */
export const markSize = { width: 607, height: 700 }
const DEPTH = 170
const FAR = 3000

export interface MarkColours { bowl: string; stem: string }
export const onLight: MarkColours = { bowl: '#bc90db', stem: '#5a0fae' }
export const onDark: MarkColours = { bowl: '#c9a4e4', stem: '#ffffff' }

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
/** Darker for amounts below 1, towards white above. */
const shade = (hex: string, amount: number) => `rgb(${rgb(hex).map((v) => Math.round(amount < 1 ? v * amount : v + (255 - v) * (amount - 1))).join(' ')})`

const area = (p: P2[]) => p.reduce((sum, [x, y], i) => { const [nx, ny] = p[(i + 1) % p.length]; return sum + x * ny - nx * y }, 0)

/** Draws the mark in the middle of the canvas. Angles are in radians, `scale` is in pixels per unit. */
export function drawMark(ctx: CanvasRenderingContext2D, size: number, scale: number, [pitch, yaw, roll]: P3, colours: MarkColours) {
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(pitch), Math.sin(pitch), Math.cos(yaw), Math.sin(yaw), Math.cos(roll), Math.sin(roll)]
  const turn = ([x, y, z]: P3): P3 => {
    const [x1, y1] = [x * cz - y * sz, x * sz + y * cz]
    const [x2, z2] = [x1 * cy + z * sy, -x1 * sy + z * cy]
    return [x2, y1 * cx - z2 * sx, y1 * sx + z2 * cx]
  }
  const onScreen = ([x, y, z]: P3): P2 => { const k = (scale * FAR) / (FAR - z); return [size / 2 + x * k, size / 2 + y * k] }
  const fill = (points: P2[], colour: string) => {
    ctx.beginPath()
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.closePath()
    ctx.fillStyle = ctx.strokeStyle = colour
    ctx.fill()
    ctx.stroke() // closes the hairline gaps between neighbours
  }
  ctx.clearRect(0, 0, size, size)
  ctx.lineWidth = 0.8
  ctx.lineJoin = 'round'
  const sides: { z: number; points: P2[]; colour: string }[] = []
  const caps: [P2[], string][] = []
  for (const [outline, colour] of [[bowl, colours.bowl], [stem, colours.stem]] as const) {
    const front = outline.map(([x, y]) => turn([x, y, DEPTH / 2]))
    const back = outline.map(([x, y]) => turn([x, y, -DEPTH / 2]))
    const [f, b] = [front.map(onScreen), back.map(onScreen)]
    const round = Math.sign(area(outline))
    if (area(f) * round > 0) caps.push([f, colour])
    else caps.push([b, shade(colour, 0.86)])
    outline.forEach(([x, y], i) => {
      const n = (i + 1) % outline.length
      const points = [f[n], f[i], b[i], b[n]]
      if (area(points) * round <= 0) return
      const [nx, ny] = [outline[n][1] - y, x - outline[n][0]]
      const long = Math.hypot(nx, ny) || 1
      const [lx, ly, lz] = turn([(nx / long) * round, (ny / long) * round, 0])
      const light = lx * -0.45 + ly * -0.75 + lz * 0.35
      sides.push({ z: front[i][2] + front[n][2] + back[i][2] + back[n][2], points, colour: shade(colour, 0.66 + light * 0.26) })
    })
  }
  sides.sort((a, b) => a.z - b.z).forEach((s) => fill(s.points, s.colour))
  caps.forEach(([points, colour]) => fill(points, colour))
}
