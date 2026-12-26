import * as THREE from 'three'

type P = [number, number]
const V = (points: P[]) => points.map(([x, y]) => new THREE.Vector2(x, y))
const arc = (cx: number, cy: number, r: number, from: number, to: number, n = 40): P[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
  })

/* The logo, in its own drawing units, moved so the opening sits at the centre. */
export const LOGO = 0.03
const L = (points: P[]) => V(points.map(([x, y]) => [(x - 365) * LOGO, (315 - y) * LOGO]))
const up = -Math.PI / 2
const down = Math.PI / 2
export const logoArc = () => new THREE.Shape(L([[63, 62], ...arc(416, 316, 254, up, Math.acos(51 / 254)), [365, 621], [365, 467], ...arc(416, 315, 152, down, up), [163, 163]]))
export const logoDoor = () => new THREE.Shape(L([[163, 264], ...arc(416, 315, 51, up, down), [265, 366], [265, 680], [163, 738]]))
const logoHole = L([[163, 163], ...arc(416, 315, 152, up, down), [163, 467]])

const rect = (w: number, h: number, r: number) => V([
  ...arc(w - r, h - r, r, 0, Math.PI / 2, 10), ...arc(-w + r, h - r, r, Math.PI / 2, Math.PI, 10),
  ...arc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5, 10), ...arc(w - r, -h + r, r, Math.PI * 1.5, Math.PI * 2, 10),
])
const arch = (w: number, bottom: number, spring: number) => V([[w, bottom], ...arc(0, spring, w, 0, Math.PI), [-w, bottom]])

/** The openings, in the order you pass through them. */
export const holes = [logoHole, rect(6, 3.9, 0.7), arch(3.7, -4.6, 1.2), V(arc(0, 0, 4.7, 0, Math.PI * 2, 72)), arch(3.3, -5.2, 1.6)]
export const reach = [6.1, 6, 4.8, 4.7, 5.2]

/** A wall that hides everything except what shows through its opening. */
export function wall(hole: THREE.Vector2[], material: THREE.Material) {
  const s = new THREE.Shape(V([[-260, -260], [260, -260], [260, 260], [-260, 260]]))
  s.holes.push(new THREE.Path(hole))
  return new THREE.Mesh(new THREE.ShapeGeometry(s), material)
}
/** A thin line in the shape of an opening. */
export function frameLine(hole: THREE.Vector2[], width = 0.07) {
  const s = new THREE.Shape(hole.map((p) => p.clone().multiplyScalar(1 + width / 4)))
  s.holes.push(new THREE.Path(hole))
  return new THREE.ShapeGeometry(s)
}
/** A border that follows the opening. */
export function frame(hole: THREE.Vector2[], width: number, depth: number, material: THREE.Material) {
  const n = hole.length
  const outer = hole.map((p, i) => {
    const a = hole[(i + n - 1) % n], b = hole[(i + 1) % n]
    const t = b.clone().sub(a).normalize()
    return new THREE.Vector2(p.x + t.y * width, p.y - t.x * width)
  })
  const s = new THREE.Shape(outer)
  s.holes.push(new THREE.Path(hole))
  return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }), material)
}
