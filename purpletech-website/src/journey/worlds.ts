import * as THREE from 'three'
import { asset } from '../asset'
import type { Flow } from '../data/types'
import { frame, frameLine, holes, logoArc, logoDoor, LOGO, wall } from './gates'
import { copies, flat, glow, glowTexture, pane, random, update } from './kit'
import { blackHole, planet, rings, spaceMaterial, type Space } from './space'

/** Gate positions along the route. World n lies between gate n-1 and gate n. */
export const gates = [0, -80, -160, -240, -320]

/** A name, and a few words under it. */
export type Label = [string, string]

export interface World {
  scene: THREE.Scene
  /** t: seconds. z: camera position. home: where the camera starts. */
  tick: (t: number, z: number, home: number) => void
}

const { PI, sin, cos, abs } = Math
const std = (color: string, roughness = 0.55, metalness = 0, emissive?: string, emissiveIntensity = 1) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...(emissive ? { emissive, emissiveIntensity } : {}) })
const box = (w = 1, h = 1, d = 1) => new THREE.BoxGeometry(w, h, d)

/** Skies are drawn after the solid things in front of them, so hidden sky costs nothing. */
const last = 1

/** A scene closed off by sky on every side, with one opening at the far end. */
function base(n: number, sky: Space, fog: [string, number, number], env: THREE.Texture, envPower: number) {
  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(fog[0], fog[1], fog[2])
  scene.environment = env
  scene.environmentIntensity = envPower
  const end = gates[n]
  const back = spaceMaterial(sky)
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(150, 150, 90, 32, 1, true), back)
  tube.rotation.x = PI / 2
  tube.position.z = end + 45
  tube.renderOrder = last
  scene.add(tube)
  if (holes[n]) {
    const w = wall(holes[n], back)
    w.position.z = end
    w.renderOrder = last
    scene.add(w)
  }
  return { scene, end }
}

/** Glass in the colours of the site: gold, amber, blue and ice. */
const tints: [string, string][] = [['#c98a2e', '#1f4fae'], ['#123a86', '#5ea8e0'], ['#a85a1c', '#e0ab58'], ['#0d5f78', '#2f6fd6'], ['#8a4312', '#1f4a9e']]

/**
 * Panes of glass in a spiral around the route. They turn as you travel, swing outwards as you reach them,
 * and face you on the way, like pages on a carousel.
 */
function spiral(scene: THREE.Scene, names: Label[], start: number, gap: number, narrow: boolean, { y = 0.9, wide = 5.6, step = PI * 0.86, from = 0.5 } = {}) {
  const all = names.map(([title, detail], i) => {
    const p = pane(title, detail, ...tints[i % tints.length])
    p.scale.setScalar(narrow ? 0.74 : 1.3)
    scene.add(p)
    return p
  })
  return (t: number, z: number) => all.forEach((p, i) => {
    const at = start - i * gap
    const away = z - at
    const near = 1 - THREE.MathUtils.smoothstep(away, 3, 26)
    const a = from + i * step + away * 0.045 + sin(t * 0.35 + i) * 0.05
    const out = (narrow ? wide * 0.32 : wide * 0.68) * (1 + near * (narrow ? 0.2 : 0.5))
    // On the left they pass higher, clear of the words.
    p.position.set(cos(a) * out, y + sin(a) * out * 0.42 + Math.max(0, -cos(a)) * near * 1.5 + sin(t * 0.7 + i * 1.7) * 0.14, at)
    p.rotation.set(-sin(a) * 0.12, -cos(a) * (0.25 + near * 0.95), sin(t * 0.5 + i) * 0.025)
    p.material.uniforms.t.value = t + i * 7
    p.material.uniforms.o.value = THREE.MathUtils.smoothstep(away, 0.6, 3) * (1 - THREE.MathUtils.smoothstep(away, 34, 46))
    p.visible = away > 0.6 && away < 46
  })
}
const stages = (flow: Flow) => flow.stages.map((s): Label => [s.name, s.adds[0][1]])

/** A colour brighter than white, so the film blooms around it. */
const hot = (color: string, power: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), fog: false })

/* 0. The logo stands in front of a black hole. Its inner piece is a door. */
export function opening(env: THREE.Texture, narrow: boolean): World {
  const scene = new THREE.Scene()
  scene.environment = env
  scene.environmentIntensity = 1.15
  const hole = blackHole(narrow)
  hole.uniforms.size.value = narrow ? 3.6 : 4.5
  const far = wall(holes[0], hole)
  far.renderOrder = last
  scene.add(far)
  // Matt, like cut card: an even gradient on the face, plain deep sides, soft light and no reflections.
  const extrude = { depth: 2.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 48 }
  const matt = (color: string, vertexColors = false) => new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0, envMapIntensity: 0, vertexColors })
  const piece = (shape: THREE.Shape, from: string, to: string, side: string) => {
    const g = new THREE.ExtrudeGeometry(shape, extrude)
    const p = g.attributes.position
    const [c, end] = [new THREE.Color(), new THREE.Color(to)]
    const colours = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) c.set(from).lerp(end, THREE.MathUtils.clamp((9 - p.getY(i) + p.getX(i) * 0.35) / 19, 0, 1)).toArray(colours, i * 3)
    g.setAttribute('color', new THREE.BufferAttribute(colours, 3))
    return new THREE.Mesh(g, [matt('#ffffff', true), matt(side)])
  }
  const arc = piece(logoArc(), '#ffffff', '#d9c4f5', '#7a4fb8')
  arc.position.z = 0.1
  const hinge = (163 - 365) * LOGO
  const door = piece(logoDoor(), '#8a3ff0', '#5a12c0', '#33087a')
  door.geometry.translate(-hinge, 0, 0)
  door.position.set(hinge, 0, 0.1)
  scene.add(arc, door, new THREE.HemisphereLight('#ffffff', '#8c86a4', 1.35))
  const light = new THREE.DirectionalLight('#f3f2fe', 1.5)
  light.position.set(-7, 9, 14)
  // Gold light from the disc catches the edges.
  const rim = [new THREE.PointLight('#ffdcae', 300, 40, 1.6), new THREE.PointLight('#ffd09a', 220, 40, 1.6)]
  rim[0].position.set(15, 6, 1)
  rim[1].position.set(-15, -7, 1)
  scene.add(light, ...rim)
  // A line of light runs around the edges of the logo from time to time.
  const trace = (points: THREE.Vector2[], width: number) => {
    const path = new THREE.CurvePath<THREE.Vector3>()
    points.forEach((p, i) => { const q = points[(i + 1) % points.length]; if (p.distanceTo(q) > 0.001) path.add(new THREE.LineCurve3(new THREE.Vector3(p.x, p.y, 0), new THREE.Vector3(q.x, q.y, 0))) })
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { head: { value: -1 } },
      vertexShader: 'varying float s; void main(){ s = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying float s; uniform float head;
        void main(){
          float run = pow(1. - min(fract(head - s + 1.), .3) / .3, 2.);
          float a = run * .9;
          gl_FragColor = vec4(mix(vec3(1.,.72,.34), vec3(1.), run) * a, a);
        }`,
    })
    const line = new THREE.Mesh(new THREE.TubeGeometry(path, 700, width, 5, true), m)
    line.position.z = 2.36
    scene.add(line)
    return line
  }
  const outline = (s: THREE.Shape) => s.getPoints().filter((p, i, all) => !i || p.distanceTo(all[0]) > 0.001)
  const traces = [trace(outline(logoArc()), 0.075), trace(outline(logoDoor()), 0.075)]
  const flash = glow('#ffb85c', 34, 0, -2, -0.2, 0)
  scene.add(flash)

  // Frames of light in the shape of the opening. They wake up as you fly towards them.
  const rings = Array.from({ length: 7 }, (_, i) => {
    const m = new THREE.Mesh(frameLine(holes[0]), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffffff' : '#ffb040', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }))
    m.position.z = 3.4 + i * 2.1
    m.scale.setScalar(1.06 + i * 0.05)
    scene.add(m)
    return m
  })
  const r = random(3)
  const dust = copies(new THREE.OctahedronGeometry(0.07), new THREE.MeshBasicMaterial({ color: '#ffe2b0' }), 90, (o) => { o.position.set((r() - 0.5) * 46, (r() - 0.5) * 32, r() * 26); o.scale.setScalar(0.3 + r()) })
  // Streaks that stretch with speed on the way in.
  const streaks = copies(box(0.035, 0.035, 5), new THREE.MeshBasicMaterial({ color: '#a9ccff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), 130, (o) => { const a = r() * 6.28, d = 3.4 + r() * 11; o.position.set(cos(a) * d, sin(a) * d, r() * 30); o.scale.setScalar(0.5 + r()) })
  scene.add(dust, streaks)
  // Gold dust circles the logo, and bursts towards you when the door opens.
  const grains = narrow ? 900 : 2200
  const place = new Float32Array(grains * 3)
  for (let i = 0; i < grains; i++) place.set([r() * 6.283, r(), r()], i * 3)
  const cloud = new THREE.BufferGeometry()
  cloud.setAttribute('position', new THREE.BufferAttribute(place, 3))
  const sparks = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, open: { value: 0 }, px: { value: Math.min(window.devicePixelRatio, 1.75) } },
    vertexShader: `uniform float t,open,px; varying float o; varying vec3 c;
      void main(){ float a = position.x+t*(.05+.09*position.y)+open*1.6, k = fract(position.z+t*.02), blow = open*open;
        float r = 9.+position.y*position.y*11.+sin(t*.6+position.x*5.)*.5+blow*(4.+position.z*16.);
        vec3 p = vec3(cos(a)*r, sin(a)*r*.92-2., mix(.6,7.,position.z)+blow*k*16.); vec4 v = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*v;
        float big = pow(fract(position.x*37.),8.); gl_PointSize = clamp(px*(1.1+big*5.+open*2.)*15./max(-v.z,.5),1.,12.*px);
        o = (.35+.65*sin(t*1.6+position.x*40.)*sin(t+position.z*30.))*smoothstep(.5,4.,-v.z)*(.55+open*.6)*smoothstep(0.,2.5,t); c = mix(vec3(1.,.62,.24),vec3(1.,.93,.8),position.y); }`,
    fragmentShader: `varying float o; varying vec3 c; void main(){ gl_FragColor = vec4(c,smoothstep(.5,.05,length(gl_PointCoord-.5))*max(o,0.));
      #include <colorspace_fragment>
    }`,
  })
  const swarm = new THREE.Points(cloud, sparks)
  swarm.frustumCulled = false
  scene.add(swarm)

  const { smoothstep } = THREE.MathUtils
  return {
    scene,
    tick(t, z, home) {
      hole.uniforms.t.value = t
      const open = smoothstep(home - z, 3, home - 7)
      // Starts level, exactly like the still picture it takes over from.
      const sway = sin(t * 0.7) * 0.045 * (1 - open) * smoothstep(t, 0, 2)
      // The whole logo turns to one side and back while its door opens.
      const swing = sin(open * PI) * 0.42 + sway
      arc.rotation.y = swing
      door.rotation.y = -open * 2.05 + swing
      sparks.uniforms.t.value = t
      sparks.uniforms.open.value = open
      flash.material.opacity = open * (1 - smoothstep(-z, -6, 0)) * 0.12
      const lap = open < 0.02 && t > 1 ? ((t - 1) * 0.16) % 1.7 : 1
      traces.forEach((line) => { line.visible = lap < 1; line.material.uniforms.head.value = lap })
      const fly = smoothstep(open, 0.05, 0.4)
      rings.forEach((m, i) => {
        const gap = z - m.position.z
        m.material.opacity = fly * smoothstep(gap, 0.2, 3) * (0.35 + 0.65 * (1 - smoothstep(gap, 4, 18))) * 0.85
        m.rotation.z = open < 1 ? (1 - open) * (i % 2 ? 0.5 : -0.5) : 0
        m.visible = m.material.opacity > 0.01
      })
      streaks.material.opacity = fly * 0.55
      streaks.visible = fly > 0.01
      dust.rotation.z = t * 0.015
    },
  }
}

/** A freighter: a spine, strapped containers and three engines. */
function freighter(colours: string[]) {
  const ship = new THREE.Group()
  const hull = std('#9aa3b2', 0.42, 0.65), dark = std('#1a202c', 0.5, 0.6)
  const part = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); ship.add(k); return k }
  part(box(0.34, 0.34, 9), dark, 0, 0, 0)
  for (let i = 0; i < 4; i++) for (const x of [-0.72, 0.72]) part(box(1.05, 1.05, 1.62), std(colours[(i * 2 + (x > 0 ? 1 : 0)) % colours.length], 0.6, 0.25), x, 0, -2.6 + i * 1.75)
  part(box(1.5, 0.8, 1.5), hull, 0, 0.1, -4.7)
  part(new THREE.CylinderGeometry(0.35, 0.75, 1.5, 6), hull, 0, 0.1, -6.1).rotation.x = -PI / 2
  part(box(1.1, 0.12, 0.3), hot('#ffd9a0', 3), 0, 0.42, -5.35)
  part(box(2.6, 0.9, 1.1), hull, 0, 0, 4.7)
  for (const x of [-0.85, 0, 0.85]) {
    part(new THREE.CylinderGeometry(0.32, 0.42, 0.7, 18), dark, x, 0, 5.5).rotation.x = PI / 2
    part(new THREE.CircleGeometry(0.27, 18), hot('#9fd0ff', 5), x, 0, 5.87)
    ship.add(glow('#4e9dff', 2.6, x, 0, 6.1, 0.85))
  }
  const trail = part(new THREE.CylinderGeometry(0.02, 0.5, 9, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#3f8cff', transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, 10.4)
  trail.rotation.x = PI / 2
  return ship
}

/* 1. A trading world. Its rings are cargo, and every order flies its own route. */
export function company(env: THREE.Texture, flow: Flow, narrow: boolean): World {
  const { scene, end } = base(1, { base: '#01030a', cool: '#0d2f66', warm: '#5a2a10', seed: 2 }, ['#02050d', 60, 260], env, 0.35)
  const r = random(7)
  const top = end + 80
  const sun = new THREE.DirectionalLight('#ffe2bd', 3.6)
  sun.position.set(-14, 7, 9)
  scene.add(sun, new THREE.HemisphereLight('#7fa6e6', '#120c08', 0.5))
  // The planet and its rings.
  const R = narrow ? 8 : 13
  const tilt = new THREE.Euler(0.36, 0, 0.42)
  const giant = planet(R, { colours: ['#c98f5a', '#f0d3a4', '#8d5231'], air: '#ffb66b', bands: 9, flat: true })
  const system = new THREE.Group()
  system.position.set(narrow ? 5 : 19, narrow ? 19 : 14, end + 0.4)
  // Pressed flat against the far wall, so nothing pokes through it.
  system.scale.z = 0.006
  const orbit = new THREE.Group()
  orbit.rotation.copy(tilt)
  orbit.add(giant.group)
  giant.group.scale.z = 1
  const dust = rings(R * 1.28, R * 2.25, R, ['#8f7350', '#ffe3b8'], tilt)
  // Thousands of parcels orbit inside the rings.
  const paint = ['#d9a05c', '#b97a3c', '#f2dfbd', '#2f6fd6', '#e9e4da', '#8b6338', '#f08a24']
  const swarm = copies(box(), std('#ffffff', 0.55, 0.15), narrow ? 1500 : 3200, (o) => {
    const a = r() * PI * 2, d = R * (1.32 + r() * 0.9), s = 0.08 + r() * r() * 0.4
    o.position.set(cos(a) * d, (r() - 0.5) * 0.7, sin(a) * d)
    o.rotation.set(r() * 6, r() * 6, r() * 6)
    o.scale.set(s, s * (0.6 + r() * 0.5), s * (0.8 + r() * 0.7))
    return paint[Math.floor(r() * paint.length)]
  })
  orbit.add(dust, swarm)
  system.add(orbit)
  scene.add(system)
  const moon = planet(narrow ? 2.1 : 3.4, { colours: ['#6d7686', '#b9c2cf', '#454b57'], air: '#4a6ea8', bands: 0 })
  moon.group.position.set(narrow ? -8.5 : -25, narrow ? 14 : 15, end + 16)
  scene.add(moon.group)
  // One lane of parcels follows the route through the gate.
  const lane = Array.from({ length: 34 }, () => [(r() - 0.5) * 2.6, (r() - 0.5) * 1, r() * 6, 0.65 + r() * 0.75])
  const parcels = copies(box(), std('#ffffff', 0.55, 0.1), lane.length, (_o, i) => paint[(i * 3) % paint.length])
  const tags = copies(box(0.34, 0.03, 0.34), hot('#8fc4ff', 2.4), lane.length, () => {})
  scene.add(parcels, tags)
  const rails = [-2.5, 2.5].map((x) => { const m = new THREE.Mesh(box(0.05, 0.05, 80), hot('#ffb35c', 2.2)); m.position.set(x, -4.6, end + 40); return m })
  const beacons = copies(new THREE.SphereGeometry(0.11, 10, 8), hot('#ffd59a', 4), 40, (o, i) => { o.position.set(i % 2 ? 2.5 : -2.5, -4.5, end + 2 + Math.floor(i / 2) * 4) })
  scene.add(...rails, beacons)
  // A river of golden light races underneath.
  const streaks = Array.from({ length: narrow ? 420 : 900 }, () => { const side = r() < 0.5 ? -1 : 1, x = side * (3.4 + r() ** 1.6 * 42); return [x, -6.4 - r() * 2.2 - Math.abs(x) * 0.06, r() * 90, 2 + r() * 9, 0.5 + r() * 0.5] })
  const river = copies(box(0.035, 0.012, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), streaks.length, () => ['#ffb35c', '#ff8a2e', '#ffe2b0', '#c96a24'][Math.floor(r() * 4)])
  scene.add(river)
  const ships = Array.from({ length: narrow ? 3 : 5 }, (_, i) => { const s = freighter([paint[i % 7], paint[(i + 3) % 7], '#e9e4da']); s.scale.setScalar(0.62 + (i % 3) * 0.16); scene.add(s); return s })
  const gate = frame(holes[1], 0.3, 0.5, std('#c9d4e6', 0.3, 0.6, '#ffb35c', 0.5))
  gate.position.z = end
  scene.add(gate, glow('#ffae55', 26, 0, 0, end + 0.4, 0.3))
  const panes = spiral(scene, stages(flow), top - 13, 9.5, narrow)
  scene.add(copies(new THREE.OctahedronGeometry(0.05), new THREE.MeshBasicMaterial({ color: '#ffd9a6' }), 260, (o) => { o.position.set((r() - 0.5) * 40, (r() - 0.5) * 24, end + r() * 80); o.scale.setScalar(0.4 + r()) }))
  return {
    scene,
    tick(t, z) {
      giant.turn(t * 0.02)
      moon.turn(t * 0.03)
      swarm.rotation.y = t * 0.018
      const at = (i: number) => top - ((i * 2.35 + t * 3.4) % 80)
      update(parcels, (o, i) => { const [x, y, p, s] = lane[i]; o.position.set(x, -3.7 + y + sin(t * 0.7 + p) * 0.15, at(i)); o.rotation.set(sin(t * 0.3 + p) * 0.2, p + t * 0.12, sin(t * 0.4 + p) * 0.15); o.scale.set(s * 1.2, s, s) })
      update(tags, (o, i) => { const [x, y, p, s] = lane[i]; o.position.set(x, -3.7 + y + sin(t * 0.7 + p) * 0.15 + s * 0.56, at(i)) })
      update(river, (o, i) => { const [x, y, z, l, v] = streaks[i]; o.position.set(x, y + sin(x * 0.3 + t * 0.4) * 0.35, end + 1 + ((z + t * v * 34) % 88)); o.scale.set(1, 1, l) })
      ships.forEach((s, i) => {
        const side = i % 2 ? 1 : -1
        const go = (i * 21 + t * (4.5 + i * 0.5)) % 104
        s.position.set(side * (narrow ? 3.4 : 7) * (1 - go / 190) + sin(t * 0.3 + i) * 0.7, 2.7 + (i % 3) * 1.8 + sin(t * 0.5 + i * 2) * 0.4, top + 12 - go)
        s.rotation.set(0.02, side * 0.03, sin(t * 0.4 + i) * 0.12 - side * 0.12)
      })
      panes(t, z)
    },
  }
}

/* 2. A campus on a far world, at the moment a blue planet rises. */
export function campus(env: THREE.Texture, flow: Flow, narrow: boolean): World {
  const { scene, end } = base(2, { base: '#01040c', cool: '#123a7c', warm: '#4a2a3a', cloud: 1.1, seed: 11 }, ['#0a1a34', 24, 118], env, 0.16)
  const r = random(21)
  const top = end + 80
  scene.add(new THREE.HemisphereLight('#6f9be6', '#0c0a08', 0.55))
  const sun = new THREE.DirectionalLight('#9cc6ff', 2.6)
  sun.position.set(6, 17, -20)
  sun.target.position.set(0, 0, 0)
  const fill = new THREE.DirectionalLight('#ffb871', 0.75)
  fill.position.set(8, 9, 16)
  scene.add(sun, fill)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 84), std('#0c1a16', 1))
  ground.rotation.x = -PI / 2
  ground.position.set(0, -5.4, end + 42)
  const path = new THREE.Mesh(new THREE.PlaneGeometry(8, 84), std('#8f97a6', 0.6))
  path.rotation.x = -PI / 2
  path.position.set(0, -5.35, end + 42)
  scene.add(ground, path, copies(box(8, 0.04, 0.12), std('#4d5666', 0.9), 26, (o, i) => { o.position.set(0, -5.32, end + 2 + i * 3) }))
  // Colonnades.
  const stone = std('#cfd6e2', 0.7)
  const spots = Array.from({ length: 22 }, (_, i) => [i % 2 ? 9.5 : -9.5, top - 7 - Math.floor(i / 2) * 5.6])
  scene.add(copies(new THREE.CylinderGeometry(0.62, 0.78, 11, 20), stone, spots.length, (o, i) => { o.position.set(spots[i][0], 0.3, spots[i][1]) }))
  scene.add(copies(box(2.1, 0.5, 2.1), stone, spots.length * 2, (o, i) => { const s = spots[i >> 1]; o.position.set(s[0], i % 2 ? 6 : -5.1, s[1]) }))
  for (const x of [-9.5, 9.5]) {
    const beam = new THREE.Mesh(box(2.6, 1.3, 60), stone)
    beam.position.set(x, 6.9, top - 35)
    const roof = new THREE.Mesh(box(3.3, 0.35, 61), std('#46506a', 0.7))
    roof.position.set(x, 7.7, top - 35)
    scene.add(beam, roof)
  }
  // A meadow that moves with the wind, with lit flowers in it.
  const wind = { value: 0 }
  const sway = (m: THREE.Material) => {
    m.onBeforeCompile = (x) => {
      x.uniforms.wind = wind
      x.vertexShader = `uniform float wind;\n${x.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 root = instanceMatrix * vec4(0., 0., 0., 1.); float bend = max(position.y, 0.); bend *= bend;
        transformed.x += bend * (sin(wind * 1.3 + root.x * .35 + root.z * .22) * .22 + sin(wind * 2.7 + root.z * .8) * .08); transformed.z += bend * cos(wind + root.x * .5) * .1;`)
    }
    return m
  }
  const blade = new THREE.PlaneGeometry(0.1, 1.7, 1, 3)
  blade.translate(0, 0.85, 0)
  const tip = blade.attributes.position
  for (let i = 0; i < tip.count; i++) { const h = tip.getY(i) / 1.7; tip.setX(i, tip.getX(i) * (1 - h * 0.92)); tip.setZ(i, h * h * 0.25) }
  blade.computeVertexNormals()
  const spread = narrow ? 15 : 30
  const plot = (o: THREE.Object3D) => { const side = r() < 0.5 ? -1 : 1; o.position.set(side * (4.1 + r() ** 1.5 * spread), -5.45, end + 5 + r() * 72); o.rotation.y = r() * 6.28 }
  scene.add(copies(blade, sway(new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide })), narrow ? 6000 : 20000, (o) => { plot(o); o.scale.setScalar(0.55 + r() * 0.9); return ['#1f4a4a', '#2b5f5a', '#183a44', '#3a6f7c', '#24505f'][Math.floor(r() * 5)] }))
  const petal = new THREE.ConeGeometry(0.13, 0.26, 6, 1, true)
  petal.rotateX(PI)
  petal.translate(0, 1.55, 0)
  scene.add(copies(petal, sway(new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide, emissive: '#3b6fd8', emissiveIntensity: 0.35 })), narrow ? 700 : 2000, (o) => { plot(o); o.scale.setScalar(0.7 + r() * 0.7); return ['#8fb6ff', '#cfe0ff', '#6f8df0', '#ffe0ae'][Math.floor(r() * 4)] }))
  scene.add(copies(new THREE.SphereGeometry(0.045, 6, 5), hot('#ffd08a', 3.2), narrow ? 90 : 200, (o) => { plot(o); o.position.y = -4.6 + r() * 3.4 }))
  // The planet comes up behind the hall.
  const world = planet(narrow ? 17 : 24, { colours: ['#0b3f8f', '#4f8f8a', '#eaf4ff'], air: '#5ea8ff', bands: 0, sun: new THREE.Vector3(-0.5, 0.62, 0.6), flat: true })
  const rise = new THREE.Vector3(narrow ? 1 : 4, narrow ? 27 : 26, end + 0.25)
  scene.add(world.group, glow('#3f86ff', narrow ? 74 : 104, rise.x, rise.y, end + 0.15, 0.3))
  // Graduates watch it rise.
  const people = ([[narrow ? 1.7 : 2.6, 31, 1.12], [narrow ? -1.7 : -0.6, 24, 1.02], [0.9, 19, 1.07], [-2.6, 16, 0.99], [3.1, 14, 1.05]] as const).map(([x, z, s], i) => {
    const g = new THREE.Group()
    const cloth = std(['#0d1424', '#111a30', '#0b1220'][i % 3], 0.85), skin = std('#6b4a38', 0.7)
    const put = (geo: THREE.BufferGeometry, m: THREE.Material, y: number, at: THREE.Object3D = g) => { const k = new THREE.Mesh(geo, m); k.position.y = y; at.add(k); return k }
    put(new THREE.LatheGeometry([[0.86, 0], [0.74, 0.5], [0.56, 1.5], [0.46, 2.2], [0.52, 2.62], [0.3, 2.86], [0.14, 2.95], [0.13, 3.1]].map(([a, b]) => new THREE.Vector2(a, b)), 28), cloth, 0)
    for (const k of [-1, 1]) { const arm = put(new THREE.CapsuleGeometry(0.16, 1.05, 6, 12), cloth, 2.02); arm.position.x = k * 0.62; arm.rotation.z = k * 0.2 }
    put(new THREE.TorusGeometry(0.36, 0.045, 8, 28), std('#d99a3d', 0.5, 0, '#ffb35c', 0.35), 2.62).rotation.x = PI / 2.5
    const head = new THREE.Group()
    head.position.y = 3.36
    g.add(head)
    put(new THREE.SphereGeometry(0.27, 24, 18), skin, 0, head)
    put(new THREE.SphereGeometry(0.29, 24, 18), std('#0a0c12', 0.8), 0.05, head).position.z = 0.05
    put(new THREE.CylinderGeometry(0.28, 0.3, 0.2, 20), cloth, 0.2, head)
    put(box(0.86, 0.05, 0.86), cloth, 0.32, head).rotation.y = 0.5
    put(new THREE.CylinderGeometry(0.02, 0.04, 0.4, 6), std('#ffb35c', 0.5, 0, '#ffb35c', 0.8), 0.12, head).position.x = 0.44
    g.position.set(x, -5.35, end + z)
    g.scale.setScalar(s)
    scene.add(g)
    return { g, head, i }
  })
  // The main hall around the arch.
  const hall = new THREE.Group()
  const back = std('#8d97ab', 0.75)
  const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); hall.add(k); return k }
  for (const s of [-1, 1]) {
    add(box(13.4, 12, 3), back, s * 11, 0.6, 1.5)
    add(box(5, 16, 4.4), back, s * 19, 2.6, 2.2)
    add(new THREE.ConeGeometry(3.9, 5, 4), std('#3b4560', 0.6), s * 19, 13, 2.2).rotation.y = PI / 4
  }
  hall.add(copies(new THREE.CylinderGeometry(0.42, 0.52, 10, 16), stone, 6, (o, i) => { o.position.set([-9.4, -7.4, -5.4, 5.4, 7.4, 9.4][i], -0.2, 3.9) }))
  add(box(22, 1, 3.4), stone, 0, 5.4, 3)
  const tri = new THREE.Shape([new THREE.Vector2(-11.4, 0), new THREE.Vector2(11.4, 0), new THREE.Vector2(0, 4.6)])
  add(new THREE.ExtrudeGeometry(tri, { depth: 2.6, bevelEnabled: false }), stone, 0, 5.9, 1.8)
  const clock = add(new THREE.CylinderGeometry(1.05, 1.05, 0.2, 40), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0, 7.5, 4.45)
  clock.rotation.x = PI / 2
  const hands = [0.75, 0.5].map((h) => { const g = box(0.09, h, 0.05); g.translate(0, h / 2, 0); return add(g, new THREE.MeshBasicMaterial({ color: '#0b3a9e' }), 0, 7.5, 4.6) })
  for (let i = 0; i < 4; i++) add(box(16 + i * 1.6, 0.28, 1.2), stone, 0, -4.75 - i * 0.18, 4.6 + i * 0.9)
  hall.add(copies(box(1, 1.9, 0.1), hot('#ffb961', 2.6), 24, (o, i) => { o.position.set((i < 12 ? -1 : 1) * (11.6 + (i % 4) * 1.7), -2.4 + (Math.floor(i / 4) % 3) * 3.2, 3.05) }))
  hall.position.z = end
  const trim = frame(holes[2], 0.5, 2.2, std('#dfe6f2', 0.5, 0, '#ffb35c', 0.6))
  trim.position.z = end + 0.4
  scene.add(hall, trim, glow('#ffb35c', 20, 0, 0, end + 1, 0.4))
  // Pages and caps in the air.
  const sheets = Array.from({ length: 130 }, () => [(r() - 0.5) * 22, r() * 13 - 4, r() * 76, r() * 6, 0.5 + r()])
  const pages = copies(new THREE.PlaneGeometry(0.62, 0.86), new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, roughness: 0.9, emissive: '#ffdca8', emissiveIntensity: 0.4 }), sheets.length, () => {})
  const hats = Array.from({ length: 26 }, () => [(r() < 0.5 ? -1 : 1) * (1.6 + r() * 5), r() * 6, 8 + r() * 60, r() * 6])
  const hatTop = copies(box(1.25, 0.07, 1.25), std('#10182c', 0.5), hats.length, () => {})
  const hatBase = copies(new THREE.CylinderGeometry(0.36, 0.42, 0.36, 16), std('#1c2a4c', 0.6), hats.length, () => {})
  scene.add(pages, hatTop, hatBase)
  const panes = spiral(scene, stages(flow), top - 14, 9.5, narrow, { y: 1.6 })
  return {
    scene,
    tick(t, z) {
      update(pages, (o, i) => { const [x, y, z, p, s] = sheets[i]; o.position.set(x + sin(t * 0.5 * s + p) * 1.6, y + sin(t * 0.8 * s + p) * 0.7, end + 3 + ((z + t * 1.6 * s) % 74)); o.rotation.set(t * s * 0.9 + p, p + t * 0.5, t * 0.4 * s) })
      const place = (dy: number) => (o: THREE.Object3D, i: number) => {
        const [x, y, z, p] = hats[i]
        const up = abs(sin(t * 0.45 + p))
        o.position.set(x, -3 + y * 0.5 + up * 6.5, end + z)
        o.rotation.set(sin(t + p) * 0.5, t * 0.8 + p, cos(t * 0.9 + p) * 0.4)
        o.translateY(dy)
      }
      update(hatTop, place(0))
      update(hatBase, place(-0.2))
      hands[0].rotation.z = -t * 0.3
      hands[1].rotation.z = -t * 0.025 - 1
      wind.value = t
      world.turn(t * 0.012)
      const up = THREE.MathUtils.smoothstep(-z, 84, 150)
      world.group.position.set(rise.x, rise.y - (1 - up) * 15, rise.z)
      people.forEach(({ g, head, i }) => { g.rotation.z = sin(t * 0.6 + i * 2) * 0.012; head.rotation.set(-0.16 + sin(t * 0.4 + i) * 0.05, sin(t * 0.3 + i * 1.7) * 0.22, 0) })
      panes(t, z)
    },
  }
}

/* 3. Life among the stars: a helix of light, a heartbeat and living cells. */
export function medical(env: THREE.Texture, names: Label[], narrow: boolean): World {
  const { scene, end } = base(3, { base: '#010509', cool: '#0c6a74', warm: '#6a3a14', cloud: 2, seed: 23 }, ['#02141a', 30, 130], env, 0.6)
  const r = random(9)
  const top = end + 80
  const key = new THREE.DirectionalLight('#fff0dc', 2.6)
  key.position.set(-6, 8, 7)
  scene.add(key, new THREE.HemisphereLight('#8ff0ee', '#041014', 0.7))
  // Stars that hold the shape of a double helix and slowly turn.
  const N = narrow ? 15000 : 34000
  const place = new Float32Array(N * 3), tint = new Float32Array(N * 3), seed = new Float32Array(N)
  const turn = 0.3, wide = narrow ? 2.7 : 3.9
  const soft = () => (r() + r() + r() - 1.5) * 0.9
  const c = new THREE.Color()
  for (let i = 0; i < N; i++) {
    const kind = r(), d = r() * 84, step = Math.round(d / 1.05) * 1.05, rung = kind >= 0.76
    const z = rung ? step : d, a = z * turn + (kind >= 0.38 && !rung ? PI : 0)
    const w = rung ? (r() * 2 - 1) * wide : wide, spread = rung ? 0.1 : 0.34 + (r() < 0.2 ? 1.2 : 0)
    place.set([cos(a) * w + soft() * spread, sin(a) * w + soft() * spread, -z + soft() * spread], i * 3)
    c.set(rung ? '#9fd8ff' : kind < 0.38 ? (r() < 0.3 ? '#ffffff' : '#39e0d6') : r() < 0.3 ? '#fff1d6' : '#ffab4a').toArray(tint, i * 3)
    seed[i] = r()
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(place, 3))
  g.setAttribute('tint', new THREE.BufferAttribute(tint, 3))
  g.setAttribute('seed', new THREE.BufferAttribute(seed, 1))
  const light = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, px: { value: Math.min(window.devicePixelRatio, 1.75) } },
    vertexShader: `attribute vec3 tint; attribute float seed; uniform float t,px; varying vec3 c; varying float o;
      void main(){ vec3 p = position; float beat = pow(.5+.5*sin(-p.z*.16-t*2.4),8.); p.xy *= 1.+beat*.1; vec4 v = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*v;
        float tw = .7+.3*sin(t*(1.+seed*2.)+seed*80.); gl_PointSize = clamp(px*(.7+pow(seed,9.)*5.)*46./-v.z,1.,26.*px); c = tint*(1.+beat*2.2+pow(seed,9.)*2.); o = tw*smoothstep(1.,6.,-v.z)*.8; }`,
    fragmentShader: `varying vec3 c; varying float o; void main(){ float d = length(gl_PointCoord-.5); gl_FragColor = vec4(c,smoothstep(.5,.0,d)*o);
        #include <colorspace_fragment>
      }`,
  })
  const helix = new THREE.Points(g, light)
  helix.frustumCulled = false
  helix.position.set(narrow ? 1.6 : 5.4, narrow ? 3.4 : 0.8, top - 2)
  scene.add(helix)
  // Cells drift past like small glass moons.
  const cells = Array.from({ length: narrow ? 26 : 46 }, () => { const a = r() * 6.28, d = 5 + r() * 13; return [cos(a) * d, sin(a) * d, r() * 78, r() * 6, 0.35 + r() * r() * 1.5] })
  const skin = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 n, v; void main(){ vec4 p = modelViewMatrix*instanceMatrix*vec4(position,1.); n = normalize(normalMatrix*mat3(instanceMatrix)*normal); v = -p.xyz; gl_Position = projectionMatrix*p; }',
    fragmentShader: `varying vec3 n, v; void main(){ float e = 1.-max(dot(normalize(n),normalize(v)),0.); float lit = .35+.65*smoothstep(-.4,.9,dot(normalize(n),normalize(vec3(-.6,.6,.4)))); float core = smoothstep(.62,.95,1.-e);
        vec3 c = vec3(.1,.75,.78)*pow(e,2.2)*1.7*lit+vec3(1.,.62,.26)*core*.16; gl_FragColor = vec4(c,clamp(pow(e,1.6)*.9+core*.12+.05,0.,1.));
        #include <colorspace_fragment>
      }`,
  })
  const glass = copies(new THREE.SphereGeometry(1, 32, 22), skin, cells.length, () => {})
  scene.add(glass)
  const panes = spiral(scene, names, top - 12, 66 / names.length, narrow, { y: narrow ? 2.4 : 0.8, wide: 7.4 })
  // The heartbeat.
  const pulse = (x: number) => { const k = ((x % 14) + 14) % 14; const b = (at: number, w: number, h: number) => h * Math.exp(-(((k - at) / w) ** 2)); return b(4, 0.7, 0.5) + b(6.6, 0.22, -0.7) + b(7.1, 0.24, 3.6) + b(7.65, 0.25, -1.2) + b(10, 0.9, 0.8) }
  const low = narrow ? -3.4 : -3
  const path = new THREE.CatmullRomCurve3(Array.from({ length: 420 }, (_, i) => new THREE.Vector3(-5.2, pulse(i * 0.18) + low, top - 2 - i * 0.18)))
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(path, 1400, 0.05, 6), hot('#7ff3ee', 1.9)))
  const spark = [0, 1].map(() => { const k = new THREE.Group(); k.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), hot('#ffffff', 7)), glow('#8ff8ff', 3.6, 0, 0, 0, 1)); scene.add(k); return k })
  // A living world waits beyond the gate.
  const eye = planet(narrow ? 10 : 15, { colours: ['#0a5560', '#1b8f8a', '#d9fff8'], air: '#4ff0e4', bands: 0, sun: new THREE.Vector3(-0.6, 0.6, 0.5), flat: true })
  eye.group.position.set(narrow ? -9 : -26, narrow ? 21 : 18, end + 0.3)
  scene.add(eye.group, glow('#1fb7b4', narrow ? 34 : 50, eye.group.position.x, eye.group.position.y, end + 0.2, 0.28))
  const lens = frame(holes[3], 0.34, 0.6, std('#c9f2f0', 0.25, 0.5, '#39e0d6', 0.9))
  lens.position.z = end
  scene.add(lens, glow('#39d6cf', 22, 0, 0, end + 0.5, 0.35))
  return {
    scene,
    tick(t, z) {
      panes(t, z)
      light.uniforms.t.value = t
      helix.rotation.z = t * 0.22
      eye.turn(t * 0.02)
      update(glass, (o, i) => { const [x, y, z, p, s] = cells[i]; const b = 1 + sin(t * 1.4 + p) * 0.05; o.position.set(x + sin(t * 0.3 + p) * 0.7, y + cos(t * 0.27 + p) * 0.7, end + 3 + ((z + t * 1.7) % 74)); o.scale.set(s * b, s / b, s * b) })
      spark.forEach((s, i) => { const d = (t * 13 + i * 38) % 75; s.position.set(-5.2, pulse(d) + low, top - 2 - d) })
    },
  }
}

/* 4. A library in orbit. It turns around you, and the stars show between its shelves. */
export function library(env: THREE.Texture, names: Label[], narrow: boolean): World {
  const { scene, end } = base(4, { base: '#02030a', cool: '#12336e', warm: '#7a3d12', cloud: 1.6, seed: 37 }, ['#0a0705', 26, 110], env, 0.2)
  const r = random(33)
  const top = end + 80
  scene.add(new THREE.HemisphereLight('#8fb0ea', '#1a0e06', 0.42))
  const lamps = [16, 40, 64].map((d) => { const l = new THREE.PointLight('#ffb866', 190, 40, 1.55); l.position.set(0, 3, top - d); scene.add(l, glow('#ffc878', 5, 0, 7.6, top - d, 0.8)); return l })
  const rings = 15, per = 74, radius = 12.4
  const colours = ['#8f3a20', '#d9a552', '#1f3a66', '#f3e8d2', '#5a2f1b', '#2c5f52', '#c4682d', '#e9d6b0', '#18243c']
  const shelves = [0, 1, 2].map((g) => {
    const group = new THREE.Group()
    const mine = Array.from({ length: rings }, (_, i) => i).filter((i) => i % 3 === g)
    group.add(copies(box(), std('#ffffff', 0.62), mine.length * per, (o, i) => {
      const ring = mine[Math.floor(i / per)], a = ((i % per) / per) * PI * 2
      const h = 3 + r() * 1.1, deep = 1.4 + r() * 0.5
      o.position.set(cos(a) * (radius + deep / 2), sin(a) * (radius + deep / 2), top - 4 - ring * 5.1 - (4.2 - h) / 2)
      o.rotation.z = a
      o.scale.set(deep, 0.62 + r() * 0.34, h)
      return colours[Math.floor(r() * colours.length)]
    }))
    for (const ring of mine) {
      const edge = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.25, 0.2, 10, 110), std('#6b5230', 0.3, 0.8))
      edge.position.z = top - 1.6 - ring * 5.1
      const thread = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.02, 0.035, 6, 120), hot('#ffb75e', 2.8))
      thread.position.z = edge.position.z
      group.add(edge, thread)
    }
    scene.add(group)
    return group
  })
  // Open books that beat their covers like wings.
  const leaf = new THREE.PlaneGeometry(1.5, 2, 8, 1)
  leaf.translate(0.75, 0, 0)
  const bend = leaf.attributes.position
  for (let i = 0; i < bend.count; i++) bend.setZ(i, sin((bend.getX(i) / 1.5) * PI) * 0.26)
  leaf.computeVertexNormals()
  const paper = new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, roughness: 0.85, emissive: '#ffd9a0', emissiveIntensity: 0.12 })
  const cover = box(1.62, 2.15, 0.07)
  cover.translate(0.81, 0, -0.06)
  const flock = Array.from({ length: 9 }, (_, i) => {
    const b = new THREE.Group()
    const skin = std(colours[i % colours.length], 0.5)
    const wings = [1, -1].map((s) => { const w = new THREE.Group(); w.add(new THREE.Mesh(leaf, paper), new THREE.Mesh(cover, skin)); w.scale.x = s; b.add(w); return w })
    const a = i * 2.4, d = 3.6 + r() * 3.6
    scene.add(b)
    return { b, wings, a, d, z: top - 10 - i * 7.5, p: r() * 6 }
  })
  const panes = spiral(scene, names, top - 9, 66 / names.length, narrow, { y: 0.6, wide: 7, step: PI * 0.62 })
  const letters = copies(new THREE.OctahedronGeometry(0.06), hot('#ffcf8a', 2), 220, (o) => { const a = r() * 6.28, d = 2 + r() * 9; o.position.set(cos(a) * d, sin(a) * d, end + 2 + r() * 76); o.scale.setScalar(0.4 + r()) })
  scene.add(letters)
  const door = frame(holes[4], 0.55, 1.2, std('#d9c7a4', 0.3, 0.6, '#ffb35c', 0.8))
  door.position.z = end
  scene.add(door, glow('#ffb454', 24, 0, 0, end + 0.5, 0.35))
  return {
    scene,
    tick(t, z) {
      panes(t, z)
      shelves.forEach((g, i) => { g.rotation.z = t * [0.05, -0.065, 0.04][i] })
      flock.forEach(({ b, wings, a, d, z, p }) => {
        const k = a + t * 0.16
        b.position.set(cos(k) * d, sin(k) * d + sin(t + p) * 0.4, z)
        b.rotation.set(-0.7 + sin(t * 0.7 + p) * 0.2, cos(k) * -0.5, cos(k) * 0.3)
        const flap = 0.35 + sin(t * 2.6 + p) * 0.4
        wings[0].rotation.y = -flap
        wings[1].rotation.y = flap
      })
      lamps.forEach((l, i) => { l.intensity = 190 + sin(t * 1.7 + i * 2) * 16 })
      letters.rotation.z = -t * 0.03
    },
  }
}

/* 5. A galaxy, with the whole logo in plain white in front of it. */
export function finale(small: boolean): World {
  const scene = new THREE.Scene()
  const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 40, 28), spaceMaterial({ base: '#010208', cool: '#123a86', warm: '#6a3411', cloud: 1.1, seed: 51 }))
  sky.position.z = -380
  scene.add(sky)
  const r = random(5)
  const z0 = -392
  // Matt white: just below the brightness at which the film starts to glow.
  const width = small ? 17 : 25
  const logo = flat(asset('logo-plain.webp'), width, width * 0.36)
  // On phones the logo stands higher, clear of the words below it.
  logo.position.set(0, small ? 6.2 : 1, z0)
  const face = logo.material
  face.color.setScalar(0.97)
  scene.add(logo)
  const specks = small ? 9000 : 24000
  const gp = new Float32Array(specks * 3), gc = new Float32Array(specks * 3), hue = new THREE.Color()
  for (let i = 0; i < specks; i++) {
    const core = r() < 0.22, d = core ? r() ** 2 * 9 : 4 + r() ** 0.75 * 58, k = Math.floor(r() * 3) * 2.094 + d * 0.13 + (r() + r() + r() - 1.5) * (core ? 4 : 0.62)
    gp.set([cos(k) * d, sin(k) * d, (r() + r() - 1) * (core ? 3.5 : 1.6)], i * 3)
    hue.set(core ? (r() < 0.5 ? '#ffe3b0' : '#ffb35c') : ['#4f8cff', '#9cc2ff', '#ffd9a0', '#2fc4cf'][Math.floor(r() * 4)]).multiplyScalar(core ? 0.7 : 0.55).toArray(gc, i * 3)
  }
  const disc = new THREE.BufferGeometry()
  disc.setAttribute('position', new THREE.BufferAttribute(gp, 3))
  disc.setAttribute('color', new THREE.BufferAttribute(gc, 3))
  const galaxy = new THREE.Points(disc, new THREE.PointsMaterial({ size: small ? 0.6 : 0.5, map: glowTexture(), vertexColors: true, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending }))
  const plane = new THREE.Group()
  plane.position.set(0, small ? 2 : -4, z0 - 34)
  plane.rotation.set(-1.12, 0.2, 0)
  plane.add(galaxy)
  scene.add(plane, glow('#ffb35c', 26, plane.position.x, plane.position.y, z0 - 34, 0.5))
  return {
    scene,
    tick(t, z) {
      galaxy.rotation.z = t * 0.03
      const near = THREE.MathUtils.smoothstep(-z, 306, 348)
      face.opacity = near
      logo.visible = near > 0
      logo.position.z = z0 - (1 - near) * 14
      // Turns in from the side, like a coin that settles.
      logo.rotation.y = -1.45 * (1 - near) ** 1.5
    },
  }
}
