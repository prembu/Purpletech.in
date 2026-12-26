import * as THREE from 'three'

/** Small repeatable random generator, so a world looks the same on every visit. */
export const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const dummy = new THREE.Object3D()
const tint = new THREE.Color()

/** Many copies of one shape in a single draw call. `place` positions each copy and may return its colour. */
export function copies(geometry: THREE.BufferGeometry, material: THREE.Material, count: number, place: (o: THREE.Object3D, i: number) => THREE.ColorRepresentation | void) {
  const mesh = new THREE.InstancedMesh(geometry, material, count)
  mesh.frustumCulled = false
  update(mesh, place)
  return mesh
}
export function update(mesh: THREE.InstancedMesh, place: (o: THREE.Object3D, i: number) => THREE.ColorRepresentation | void) {
  for (let i = 0; i < mesh.count; i++) {
    dummy.position.set(0, 0, 0)
    dummy.rotation.set(0, 0, 0)
    dummy.scale.set(1, 1, 1)
    const colour = place(dummy, i)
    dummy.updateMatrix()
    mesh.setMatrixAt(i, dummy.matrix)
    if (colour !== undefined) mesh.setColorAt(i, tint.set(colour as THREE.ColorRepresentation))
  }
  mesh.instanceMatrix.needsUpdate = true
}

export type Sky = { top: string; middle: string; bottom: string }

/** Colours by viewing direction, so walls and sky blend with no visible corner. */
export const skyMaterial = (sky: Sky) => new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  uniforms: { a: { value: new THREE.Color(sky.top) }, b: { value: new THREE.Color(sky.middle) }, c: { value: new THREE.Color(sky.bottom) } },
  vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position,1.); w = p.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * p; }',
  fragmentShader: `varying vec3 w; uniform vec3 a,b,c;
    void main(){ float y = normalize(w).y; vec3 k = y > 0. ? mix(b,a,smoothstep(0.,.62,y)) : mix(b,c,smoothstep(0.,.4,-y));
    k += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233))) * 43758.5453) - .5) / 280.;
    gl_FragColor = vec4(k,1.);
    #include <colorspace_fragment>
    }`,
})

let glowMap: THREE.Texture | null = null
export const glowTexture = () => {
  if (glowMap) return glowMap
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (let i = 0; i <= 12; i++) r.addColorStop(i / 12, `rgba(255,255,255,${((1 - i / 12) ** 3).toFixed(3)})`)
  g.fillStyle = r
  g.fillRect(0, 0, 128, 128)
  return (glowMap = new THREE.CanvasTexture(c))
}
/** A soft halo of light. */
export function glow(colour: string, size: number, x: number, y: number, z: number, opacity = 0.8) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: colour, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity, fog: false }))
  s.scale.setScalar(size)
  s.position.set(x, y, z)
  return s
}

const panelShape = new THREE.PlaneGeometry(4.6, 2.9, 14, 1)
{
  // Bent like a page on a drum, so light slides over it as you pass.
  const p = panelShape.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, -(p.getX(i) ** 2) * 0.05)
}
const wrap = (g: CanvasRenderingContext2D, text: string, room: number) => text.split(' ').reduce<string[]>((lines, word) => {
  const longer = lines.length ? `${lines[lines.length - 1]} ${word}` : word
  if (lines.length && g.measureText(longer).width <= room) lines[lines.length - 1] = longer
  else lines.push(word)
  return lines
}, [])

export type Panel = THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>

/** A pane of coloured glass with a name on it. The world behind it shines through. */
export function pane(title: string, detail: string, from: string, to: string): Panel {
  const c = document.createElement('canvas')
  c.width = 736
  c.height = 464
  const g = c.getContext('2d')!
  const font = (px: number, w: number) => { g.font = `${w} ${px}px "Host Grotesk Variable", system-ui, sans-serif` }
  g.fillStyle = '#fff'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  font(68, 600)
  const lines = wrap(g, title, 610)
  const middle = detail ? 212 : 232
  lines.forEach((line, i) => g.fillText(line, 368, middle + (i - (lines.length - 1) / 2) * 74, 640))
  if (detail) {
    font(38, 500)
    g.fillText(detail, 368, middle + (lines.length / 2) * 74 + 38, 640)
  }
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.NoColorSpace
  map.anisotropy = 4
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { map: { value: map }, a: { value: new THREE.Color(from) }, b: { value: new THREE.Color(to) }, t: { value: 0 }, o: { value: 1 } },
    vertexShader: 'varying vec2 u; varying vec3 v; void main(){ u = uv; vec4 p = modelViewMatrix*vec4(position,1.); v = normalize(normalMatrix*vec3(0.,0.,1.))*-1.; v.z = dot(normalize(normalMatrix*vec3(position.x*.1,0.,1.)),normalize(-p.xyz)); gl_Position = projectionMatrix*p; }',
    fragmentShader: `varying vec2 u; varying vec3 v; uniform sampler2D map; uniform vec3 a,b; uniform float t,o;
      void main(){ vec2 size = vec2(2.3,1.45), q = abs((u-.5)*2.*size)-size+.2; float d = length(max(q,0.))+min(max(q.x,q.y),0.)-.2; float soft = fwidth(d);
        float shape = smoothstep(soft,-soft,d); if(shape < .01) discard;
        float tilt = 1.-abs(v.z); // 0 when seen from the front, 1 from the side
        float flow = .5+.5*sin(u.x*2.6+sin(u.y*3.1+t*.35)*1.3+tilt*4.+t*.25), flow2 = .5+.5*sin(u.y*3.4-u.x*1.7+t*.3-tilt*3.);
        vec3 c = mix(a,b,flow)*(.34+.62*flow2);
        float shine = smoothstep(.16,.0,abs(u.x+u.y*.35-.2-fract(tilt*1.4+t*.05)*1.5)); c += vec3(1.,.93,.82)*shine*.16;
        float rim = smoothstep(.055,.0,abs(d+.03)); c += mix(vec3(1.),b,.35)*rim*(.45+tilt*.6);
        // The words stretch and split as the glass turns away.
        vec2 w = gl_FrontFacing ? u : vec2(1.-u.x,u.y); float s = tilt*.045;
        float ink = max(texture2D(map,w).a, max(texture2D(map,w+vec2(s,0.)).a,texture2D(map,w-vec2(s,0.)).a)*.45);
        gl_FragColor = vec4(mix(c,vec3(.93),ink), shape*o*max(.7+rim*.3+shine*.1,ink));
        #include <colorspace_fragment>
      }`,
  })
  material.addEventListener('dispose', () => map.dispose())
  return new THREE.Mesh(panelShape.clone(), material)
}

/** Pictures on their way. The scene waits for them, so none arrives while it moves. */
const coming: Promise<void>[] = []
export const pictures = () => Promise.all(coming.splice(0))

/** A flat picture with see-through parts, such as a logo. */
export function flat(url: string, width: number, height: number) {
  let done = () => {}
  coming.push(new Promise((resolve) => { done = resolve }))
  const map = new THREE.TextureLoader().load(url, done, undefined, done)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }))
}

/** Frees the graphics memory a scene holds. */
export function dispose(scene: THREE.Object3D) {
  scene.traverse((o) => {
    const m = o as THREE.Mesh
    m.geometry?.dispose()
    for (const x of [m.material].flat()) {
      if (!x) continue
      const map = (x as THREE.MeshBasicMaterial).map
      if (map && map !== glowMap) map.dispose()
      x.dispose()
    }
  })
}
