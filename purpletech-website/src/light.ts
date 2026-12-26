import type { Light } from './data/types'

interface Box { x: number; y: number; w: number; h: number }
type C = CanvasRenderingContext2D

const GOLD = '242,178,74', SKY = '125,176,255', WHITE = '255,255,255'
const ink = (rgb: string, a: number) => `rgba(${rgb},${Math.max(0, Math.min(1, a))})`
/** The same "random" number for the same seed, so a drawing keeps its shape. */
const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s) }
const ease = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x) }

function glow(c: C, x: number, y: number, r: number, rgb: string, a: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, ink(rgb, a))
  g.addColorStop(0.35, ink(rgb, a * 0.35))
  g.addColorStop(1, ink(rgb, 0))
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}
function line(c: C, points: [number, number][], rgb: string, a: number, width = 1.5) {
  c.beginPath()
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.strokeStyle = ink(rgb, a)
  c.lineWidth = width
  c.stroke()
}
const dot = (c: C, x: number, y: number, r: number, rgb: string, a: number) => {
  c.beginPath()
  c.arc(x, y, r, 0, 7)
  c.fillStyle = ink(rgb, a)
  c.fill()
}

const drawings: Record<Light, (c: C, b: Box, t: number) => void> = {
  /** Orders travelling between the towers. */
  circuit(c, b, t) {
    for (let i = 0; i < 9; i++) {
      const x = b.x + b.w * (0.06 + 0.11 * i), turn = b.y + b.h * (0.25 + rnd(i) * 0.5), side = b.w * 0.11 * (rnd(i + 9) > 0.5 ? 1 : -1)
      const way: [number, number][] = [[x, b.y + b.h], [x, turn], [x + side, turn], [x + side, b.y]]
      line(c, way, SKY, 0.2 * ease(t - i * 0.12), 1)
      const p = (t * (0.13 + rnd(i + 3) * 0.1) + rnd(i + 5)) % 1
      const legs = [b.y + b.h - turn, Math.abs(side), turn - b.y], all = legs[0] + legs[1] + legs[2]
      let d = p * all, k = 0
      while (k < 2 && d > legs[k]) d -= legs[k++]
      const f = d / legs[k], px = way[k][0] + (way[k + 1][0] - way[k][0]) * f, py = way[k][1] + (way[k + 1][1] - way[k][1]) * f
      const rgb = i % 3 ? GOLD : WHITE
      glow(c, px, py, 26, rgb, 0.75)
      dot(c, px, py, 2.6, rgb, 1)
    }
  },
  /** Departments finding each other. */
  links(c, b, t) {
    const p = Array.from({ length: 16 }, (_, i) => [b.x + b.w * (0.05 + 0.9 * rnd(i + 1)) + Math.sin(t * 0.25 + i) * 12, b.y + b.h * (0.06 + 0.88 * rnd(i + 40)) + Math.cos(t * 0.22 + i * 2) * 12] as [number, number])
    const reach = Math.min(b.w, 620) * 0.36
    p.forEach((a, i) => p.slice(i + 1).forEach((q, j) => {
      const d = Math.hypot(a[0] - q[0], a[1] - q[1])
      if (d > reach) return
      line(c, [a, q], WHITE, (1 - d / reach) * 0.6 * ease(t * 0.8 - (i % 5) * 0.3), 1)
      const f = (t * 0.22 + rnd(i * 17 + j)) % 1
      if ((i + j) % 3 === 0) dot(c, a[0] + (q[0] - a[0]) * f, a[1] + (q[1] - a[1]) * f, 2, GOLD, Math.sin(f * 3.14))
    }))
    p.forEach(([x, y], i) => { glow(c, x, y, 20, i % 4 ? WHITE : GOLD, 0.5); dot(c, x, y, i % 4 ? 2.6 : 4, i % 4 ? WHITE : GOLD, 0.95) })
  },
  /** A heartbeat. */
  pulse(c, b, t) {
    const beat = (x: number) => { const s = ((x % 1) + 1) % 1; const g = (m: number, w: number, a: number) => a * Math.exp(-(((s - m) / w) ** 2)); return g(0.3, 0.035, 0.16) - g(0.42, 0.012, 0.18) + g(0.46, 0.014, 1) - g(0.5, 0.014, 0.3) + g(0.66, 0.05, 0.24) }
    const mid = b.y + b.h * 0.56, tall = Math.min(b.h * 0.42, 170), head = (t * 0.2) % 1, n = 260
    for (let i = 1; i < n; i++) {
      const f = i / n, age = (head - f + 1) % 1, x = (k: number) => b.x + (b.w * k) / n, y = (k: number) => mid - beat((k / n) * 3) * tall
      line(c, [[x(i - 1), y(i - 1)], [x(i), y(i)]], age < 0.1 ? WHITE : SKY, 0.95 * (1 - age) ** 1.6, 2.4)
    }
    const hx = b.x + b.w * head, hy = mid - beat(head * 3) * tall
    glow(c, hx, hy, 46, WHITE, 0.8)
    dot(c, hx, hy, 3.4, WHITE, 1)
  },
  /** Results climbing. */
  graph(c, b, t) {
    const n = 14, value = (i: number) => 0.14 + (i / n) ** 1.5 * 0.7 + Math.sin(t * 0.7 + i * 1.3) * 0.045, bottom = b.y + b.h, wide = (b.w * 0.9) / n
    const p: [number, number][] = []
    for (let i = 0; i < n; i++) {
      const h = b.h * value(i) * ease(t * 0.9 - i * 0.09), x = b.x + b.w * 0.05 + wide * i
      const g = c.createLinearGradient(0, bottom - h, 0, bottom)
      g.addColorStop(0, ink(SKY, 0.55))
      g.addColorStop(1, ink(SKY, 0))
      c.fillStyle = g
      c.fillRect(x, bottom - h, wide * 0.56, h)
      p.push([x + wide * 0.28, bottom - h - 20])
    }
    line(c, p, GOLD, 0.95, 2.4)
    p.forEach(([x, y]) => dot(c, x, y, 3, GOLD, 1))
    const [x, y] = p[n - 1], r = (t * 0.6) % 1
    glow(c, x, y, 40, GOLD, 0.8)
    c.beginPath()
    c.arc(x, y, 6 + r * 34, 0, 7)
    c.strokeStyle = ink(GOLD, 1 - r)
    c.stroke()
  },
  /** Slow lights on a night street, and the map that connects the stations. */
  patrol(c, b, t) {
    const a = 0.5 + 0.5 * Math.sin(t * 1.5)
    glow(c, b.x + b.w * 0.18, b.y + b.h * 0.42, b.w * 0.5, '43,108,240', 0.6 * a)
    glow(c, b.x + b.w * 0.82, b.y + b.h * 0.34, b.w * 0.5, GOLD, 0.5 * (1 - a))
    const p = Array.from({ length: 7 }, (_, i) => [b.x + b.w * (0.08 + 0.14 * i), b.y + b.h * (0.14 + 0.3 * rnd(i + 2))] as [number, number])
    line(c, p, WHITE, 0.45, 1)
    const f = (t * 0.5) % 6, i = Math.floor(f), u = ease(f - i)
    p.forEach(([x, y], k) => dot(c, x, y, k === i ? 5 : 3, WHITE, 0.95))
    const x = p[i][0] + (p[i + 1][0] - p[i][0]) * u, y = p[i][1] + (p[i + 1][1] - p[i][1]) * u
    glow(c, x, y, 34, GOLD, 0.9)
    dot(c, x, y, 4.5, GOLD, 1)
  },
}

export function paint(kind: Light, c: CanvasRenderingContext2D, box: Box, t: number) {
  c.save()
  c.globalAlpha = ease(t / 1.4)
  c.globalCompositeOperation = 'lighter'
  drawings[kind](c, box, t)
  c.restore()
}
