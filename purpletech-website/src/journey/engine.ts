import * as THREE from 'three'
import type { Flow } from '../data/types'
import { reach } from './gates'
import { createFilm } from './film'
import { dispose, pictures } from './kit'
import { paintNext, useRenderer } from './space'
import { campus, company, finale, gates, library, medical, opening, type Label, type World } from './worlds'

/** Where the camera rests for each chapter after the opening: four solutions, finale. */
const rests = [-36, -116, -196, -276, -362]
/** The logo's size, vertical centre and front face, in scene units. */
const mark = { w: 18.3, h: 20.4, y: -2.55, front: 2.35 }
const { smoothstep, clamp, lerp } = THREE.MathUtils

/** Frames the whole logo in the free part of the screen: beside the words on wide screens, above them on tall ones. */
function framing(width: number, height: number) {
  const portrait = width < height
  const bar = portrait ? 69 : 77
  const [x, y, w, h] = portrait ? [0.5, (bar + height * 0.47) / 2, width * 0.76, height * 0.47 - bar - 22] : [width < 1000 ? 0.73 : 0.7, (bar + height) / 2, width * 0.42, (height - bar) * 0.86]
  const unit = Math.max(mark.h / Math.max(h, 80), mark.w / w)
  const z = mark.front + (unit * height) / (2 * Math.tan(THREE.MathUtils.degToRad((portrait ? 74 : 56) / 2)))
  return { z, x: width / 2 - width * x, y: height / 2 - mark.y / unit - y }
}

function cameraZ(chapter: number, home: number) {
  const stops = [home, ...rests]
  const s = clamp(chapter, 0, stops.length - 1)
  const i = Math.min(Math.floor(s), stops.length - 2)
  const t = s - i
  return lerp(stops[i], stops[i + 1], lerp(t, smoothstep(t, 0, 1), 0.6))
}

export interface Engine {
  /** Builds the flight behind the still picture, a little at a time. Resolves when the scene can take over, within a few seconds on any device. */
  prepare: () => Promise<void>
  /** Where to travel, in chapters: 0 is the opening and 5 is the finale. */
  target: number
  start: () => void
  stop: () => void
  resize: () => void
  destroy: () => void
  /** Draws one exact moment. Used for still images and checks. */
  draw: (chapter: number, seconds: number) => void
}

export function createEngine(canvas: HTMLCanvasElement, content: { company: Flow; campus: Flow; medical: Label[]; products: Label[] }, options: { from: number; speed?: number; onMove?: (chapter: number) => void }): Engine {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' })
  const narrow = canvas.clientWidth < canvas.clientHeight
  renderer.autoClear = false
  renderer.setClearColor('#02040a')
  useRenderer(renderer)
  const film = createFilm(renderer, narrow)
  // Reflections: a few soft lights around the scene.
  const room = new THREE.Scene()
  room.background = new THREE.Color('#0c1730')
  for (const [colour, x, y, z, s] of [['#ffffff', 0, 9, 3, 3.4], ['#9cc2ff', -9, 1, 4, 3], ['#ffb85c', 9, -1, 2, 3.4], ['#dbe7ff', 3, -8, -5, 2.4]] as const) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(s), new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(3) }))
    lamp.position.set(x, y, z)
    room.add(lamp)
  }
  let envMap: THREE.WebGLRenderTarget | undefined
  const light = () => {
    if (envMap) return envMap.texture
    const pmrem = new THREE.PMREMGenerator(renderer)
    envMap = pmrem.fromScene(room, 0.03)
    pmrem.dispose()
    dispose(room)
    return envMap.texture
  }

  const make = [() => opening(light(), narrow), () => company(light(), content.company, narrow), () => campus(light(), content.campus, narrow), () => medical(light(), content.medical, narrow), () => library(light(), content.products, narrow), () => finale(narrow)]
  const worlds: (World | undefined)[] = []
  const ready = make.map(() => false)
  /** A finished world, built on the spot if need be. */
  const world = (i: number) => {
    const w = (worlds[i] ??= make[i]())
    while (paintNext());
    return w
  }

  const camera = new THREE.PerspectiveCamera(60, 1, 0.05, 420)
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 }
  let width = 0, height = 0, chapter = options.from, frame = 0, last = 0, clock = 0, home = framing(1, 1)
  const sharpest = Math.min(window.devicePixelRatio, narrow ? 1.75 : 1.5)
  let ratio = sharpest, best = sharpest
  let gone = false, running = false

  const resize = () => {
    width = canvas.clientWidth
    height = canvas.clientHeight
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    film.resize(Math.round(width * ratio), Math.round(height * ratio))
    home = framing(width, height)
  }
  const corner = new THREE.Vector3()
  /** Part of the picture that a gate covers, so hidden pixels are never drawn. */
  const bounds = (gate: number) => {
    const z = gates[gate]
    if (camera.position.z - z < 4) return null
    let [l, b, r, t] = [1, 1, -1, -1]
    for (const x of [-1, 1]) for (const y of [-1, 1]) {
      corner.set(x * (reach[gate] + 0.4), y * (reach[gate] + 0.4), z).project(camera)
      l = Math.min(l, corner.x); r = Math.max(r, corner.x); b = Math.min(b, corner.y); t = Math.max(t, corner.y)
    }
    const px = (v: number, size: number) => clamp((v * 0.5 + 0.5) * size, 0, size)
    return [px(l, width), px(b, height), px(r, width) - px(l, width), px(t, height) - px(b, height)] as const
  }

  // A far gate is too small to see through. Its world is drawn only from closer by, and fades in.
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshBasicMaterial({ color: '#07101f', transparent: true, depthTest: false }))
  const veils = new THREE.Scene()
  veils.add(veil)
  const draw = (at: number, seconds: number, all = true) => {
    const z = cameraZ(at, home.z)
    const here = gates.filter((g) => z <= g).length
    const nearest = Math.min(...gates.map((g) => Math.abs(z - g)))
    const calm = smoothstep(nearest, 0, 24) // no sideways drift while passing a gate
    const portrait = width < height
    const still = smoothstep(z, 3, home.z - 1) // square to the logo at the start
    const drift = calm * (1 - still) * (1 - smoothstep(at, 4.5, 5)) // level at both ends, where the logo stands
    camera.aspect = width / height
    camera.fov = (portrait ? 74 : 56) + 20 * Math.exp(-((nearest / 9) ** 2))
    camera.position.set(Math.sin(z * 0.045) * 1.3 * drift + pointer.sx * 1.1 * calm, (Math.cos(z * 0.06) * 0.5 + 0.2) * drift - pointer.sy * 0.7 * calm, z)
    camera.rotation.set(pointer.sy * 0.03 * calm, -pointer.sx * 0.05 * calm, Math.sin(z * 0.05) * 0.05 * drift)
    // Leave room for the words: subject to the right on wide screens, above on tall ones.
    const words = calm * (at > 4.5 ? smoothstep(at, 4.5, 5) : 1)
    camera.setViewOffset(width, height, lerp(portrait ? 0 : -width * 0.17 * words, home.x, still), lerp(portrait ? height * 0.15 * words : 0, home.y, still), width, height)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()

    const { target } = film
    target.scissorTest = false
    renderer.setRenderTarget(target)
    renderer.clear()
    // Farthest first. Each nearer wall covers all but its own opening.
    for (let i = Math.min(here + 2, 5); i >= here; i--) {
      const area = i > here ? bounds(here) : null
      const haze = i > here + 1 ? smoothstep(z - gates[i - 1], 34, 48) : 0
      const w = all ? world(i) : ready[i] && haze < 1 ? worlds[i] : undefined
      target.scissorTest = !!area
      if (area) target.scissor.set(...(area.map((v) => v * ratio) as [number, number, number, number]))
      renderer.setRenderTarget(target)
      renderer.clearDepth()
      if (w) {
        w.tick(seconds, z, home.z)
        renderer.render(w.scene, camera)
      }
      if (haze > 0 || !w) {
        veil.position.set(0, 0, gates[Math.max(i - 1, 0)] - 0.5)
        veil.material.opacity = w ? haze : 1
        if (i > here) renderer.render(veils, camera)
      }
    }
    target.scissorTest = false
    const { motion } = film
    const passing = gates.reduce((best, g) => (Math.abs(z - g) < Math.abs(z - best) ? g : best))
    motion.wave.value = clamp((11 - (z - passing)) / 17, 0, 1)
    motion.wide.value = width / height
    corner.set(0, 0, Math.min(passing, z - 3)).project(camera)
    motion.centre.value.set(clamp(corner.x * 0.5 + 0.5, 0, 1), clamp(corner.y * 0.5 + 0.5, 0, 1))
    film.develop(seconds)
  }

  const loop = (now: number) => {
    frame = requestAnimationFrame(loop)
    const real = (now - last) / 1000
    const dt = Math.min(real, 0.05)
    last = now
    if (running) {
      clock += dt
      if (settled && real < 0.4) pace(real)
    } else if (beats.length < 240) beats.push(real)
    const step = (engine.target - chapter) * (1 - Math.exp(-dt * (options.speed ?? 5)))
    chapter += step
    const { motion } = film
    motion.rush.value += (clamp(Math.abs(step) / Math.max(dt, 0.004) * 0.7 - 0.05, 0, 1) - motion.rush.value) * (1 - Math.exp(-dt * 9))
    motion.touch.value += (clamp(Math.hypot(pointer.x - pointer.sx, pointer.y - pointer.sy) * 1.5, 0, 1) - motion.touch.value) * (1 - Math.exp(-dt * 6))
    motion.hand.value.set(pointer.sx * 0.5 + 0.5, 0.5 - pointer.sy * 0.5)
    pointer.sx += (pointer.x - pointer.sx) * dt * 3
    pointer.sy += (pointer.y - pointer.sy) * dt * 3
    if (running) draw(chapter, clock, false)
    options.onMove?.(chapter)
  }
  /** Seconds between two frames while nothing is drawn. The screen sets it, and a phone that saves power doubles it. */
  let beat = 1 / 60
  const beats: number[] = []
  let settled = false, spent = 0, counted = -60, before = 0
  /** A safety net for a device that slows down later, for example when it gets hot. Takes the change back when it does not help. */
  const pace = (real: number) => {
    if (++counted <= 0) return
    spent += real
    if (counted < 45) return
    const now = spent / counted
    spent = counted = 0
    if (now < beat * 1.45) return
    if (before && now > before * 0.92) {
      ratio = best
      counted = -Infinity
    } else if (ratio > 0.75) {
      before = now
      ratio = Math.max(0.75, ratio * 0.85)
    } else return
    resize()
  }
  const gl = renderer.getContext() as WebGL2RenderingContext
  const turn = () => new Promise<void>((next) => setTimeout(next))
  const frameOver = () => new Promise<void>((next) => requestAnimationFrame(() => setTimeout(next)))
  let deaf = 0
  /** Waits until the graphics card has caught up, but never longer than `limit`: some browsers answer late or not at all. */
  const caughtUp = async (limit: number, ask = deaf < 3) => {
    const done = ask ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null
    gl.flush()
    await turn()
    if (!done) return false
    const from = performance.now()
    let answered = false
    while (!gone && !(answered = gl.clientWaitSync(done, 0, 0) !== gl.TIMEOUT_EXPIRED) && performance.now() - from < limit) await turn()
    if (!gone) gl.deleteSync(done)
    deaf = answered ? 0 : deaf + 1
    return answered
  }
  let slice = performance.now()
  /** Between two pieces of work. Behind the still picture, work goes on in short slices. Once the scene moves, each piece gets frames of its own. */
  const breathe = async () => {
    if (running) for (let i = 0; i < 3; i++) await frameOver()
    else if (performance.now() - slice > 10) await caughtUp(250)
    else return
    slice = performance.now()
  }
  /** Compiles the shaders of a world. They differ between the film and the screen. */
  const compile = (w: World) => {
    const before = renderer.getRenderTarget()
    renderer.setRenderTarget(film.target)
    const compiled = renderer.compileAsync(w.scene, camera)
    renderer.setRenderTarget(before)
    return compiled
  }
  /** Paints the textures of a world and sends everything in it to the graphics card, a few objects at a time. */
  const send = async (i: number) => {
    const w = worlds[i]!
    // Hidden drawings of a few pixels do the sending.
    const things: THREE.Object3D[] = []
    w.scene.traverse((o) => { if ('material' in o) things.push(o) })
    for (let k = 0; k < things.length; k += 5) {
      const some = things.slice(k, k + 5)
      w.tick(0, 0, home.z)
      const was = things.map((o) => [o.frustumCulled, o.visible] as const)
      things.forEach((o) => o.layers.disable(0))
      // Things that only appear later are sent too.
      some.forEach((o) => { o.frustumCulled = false; o.visible = true; o.layers.enable(0) })
      film.target.scissorTest = true
      film.target.scissor.set(0, 0, 2, 2)
      renderer.setRenderTarget(film.target)
      renderer.render(w.scene, camera)
      renderer.setRenderTarget(null)
      film.target.scissorTest = false
      things.forEach((o, n) => { [o.frustumCulled, o.visible] = was[n]; o.layers.enable(0) })
      await breathe()
      if (gone) return
    }
    ready[i] = true
  }
  /** Milliseconds one full frame takes at a point of the flight. Answers 0 when the browser does not say. */
  const cost = async (at: number) => {
    const from = performance.now()
    film.motion.rush.value = 1 // the most work a frame can be
    draw(at, 3, false)
    draw(at, 3.02, false)
    return (await caughtUp(600, true)) ? (performance.now() - from) / 2 : 0
  }
  /** Picks the sharpest picture this device can draw smoothly. */
  const fit = async () => {
    beat = clamp(beats.sort((a, b) => a - b)[beats.length >> 2] ?? beat, 0.008, 0.034)
    const room = clamp(beat * 620, 6.5, 10)
    if (!(await cost(chapter)) && !(await cost(chapter))) return // It does not say. `pace` keeps watch instead.
    let slowest = 0, where = chapter
    // The heaviest moments: at the logo, and just before a gate, when two worlds are in view.
    for (const at of ready.every(Boolean) ? [0, 0.25, 1.5, 2, 3.5, 4] : []) {
      const ms = await cost(at)
      if (ms > slowest) [slowest, where] = [ms, at]
      if (gone || performance.now() > deadline) break
    }
    for (let i = 0; i < 4 && !gone; i++) {
      // The first reading can catch a graphics card that was still asleep.
      slowest = Math.min(await cost(where), await cost(where))
      if (slowest <= (ratio > 1 ? room : 15) || ratio <= 0.75) break
      if (!i && !narrow) film.smooth(2)
      else {
        const wanted = ratio * Math.sqrt(room / slowest)
        ratio = wanted >= 1 ? wanted : clamp(ratio * Math.sqrt(15 / slowest), 0.75, 1)
        resize()
      }
    }
    best = ratio
  }
  let deadline = Infinity
  const prepare = async () => {
    deadline = performance.now() + 2500
    light()
    await breathe()
    // Shaders first, all at once: they are the heaviest part, and the browser compiles them on the side.
    const compiled: Promise<unknown>[] = []
    for (let i = 0; i < make.length; i++) {
      if (gone) return
      worlds[i] ??= make[i]()
      await breathe()
      if (gone) return
      compiled.push(compile(worlds[i]!))
      await breathe()
    }
    const patience = new Promise((next) => setTimeout(next, 4000))
    await Promise.race([Promise.all([...compiled, pictures()]), patience])
    while (!gone && paintNext()) await breathe()
    const nearest = () => ready.map((r, i) => (r ? 99 : Math.abs(i - chapter - 0.6))).reduce((best, d, i, all) => (d < all[best] ? i : best), 0)
    /** The world around the visitor and the one behind the next gate. */
    const near = () => ready[Math.floor(chapter)] && ready[Math.min(Math.floor(chapter) + 1, 5)]
    // The still picture and the logo are on screen meanwhile. Fast devices finish everything here, so nothing is left once the scene moves.
    while (!gone && ready.includes(false) && !(near() && performance.now() > deadline)) await send(nearest())
    if (gone) return
    await fit()
    if (gone) return
    film.motion.rush.value = 0
    draw(chapter, 0, false)
    await caughtUp(250)
    running = true
    // A slow device sends the far worlds during the flight, one small piece every few frames.
    void (async () => {
      while (!gone && ready.includes(false)) await send(nearest())
      settled = true
    })().catch(() => {})
  }
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1
  }
  window.addEventListener('pointermove', onPointer, { passive: true })
  const engine: Engine = {
    target: options.from,
    start() { if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop) } },
    stop() { cancelAnimationFrame(frame); frame = 0 },
    prepare, resize, draw,
    destroy() {
      gone = true
      engine.stop()
      window.removeEventListener('pointermove', onPointer)
      worlds.forEach((w) => w && dispose(w.scene))
      envMap?.dispose()
      veil.geometry.dispose()
      veil.material.dispose()
      film.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
  resize()
  return engine
}
