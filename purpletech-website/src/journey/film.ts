import * as THREE from 'three'

/** Turns the raw picture into film: bright light blooms, corners darken, and a fine grain sits on top. */
export function createFilm(renderer: THREE.WebGLRenderer, small: boolean) {
  const options = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false } as const
  const target = new THREE.WebGLRenderTarget(1, 1, { ...options, samples: small ? 2 : 4 })
  const levels = [2, 4, 8, 16, 32].map(() => new THREE.WebGLRenderTarget(1, 1, { ...options, depthBuffer: false }))
  const scene = new THREE.Scene()
  const camera = new THREE.Camera()
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2))
  quad.frustumCulled = false
  scene.add(quad)
  const pass = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>, add = false) => new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy,0.,1.); }', fragmentShader,
    uniforms: { map: { value: null }, px: { value: new THREE.Vector2() }, ...uniforms }, depthTest: false, depthWrite: false, transparent: add, blending: add ? THREE.AdditiveBlending : THREE.NoBlending,
  })
  const four = (map: string, step: string) => `((texture2D(${map},u+px*vec2(${step},${step}))+texture2D(${map},u+px*vec2(-${step},${step}))+texture2D(${map},u+px*vec2(${step},-${step}))+texture2D(${map},u+px*vec2(-${step},-${step})))*.25)`
  const bright = pass(`varying vec2 u; uniform sampler2D map; uniform vec2 px; void main(){ vec3 c = min(${four('map', '1.')}.rgb, 12.); float l = max(c.r,max(c.g,c.b)); gl_FragColor = vec4(c*smoothstep(.95,1.7,l),1.); }`, {})
  const down = pass(`varying vec2 u; uniform sampler2D map; uniform vec2 px; void main(){ gl_FragColor = vec4((${four('map', '1.')}.rgb+texture2D(map,u).rgb)*.5,1.); }`, {})
  const up = pass(`varying vec2 u; uniform sampler2D map; uniform vec2 px; void main(){ gl_FragColor = vec4(${four('map', '.8')}.rgb*.8,1.); }`, {}, true)
  const develop = pass(`varying vec2 u; uniform sampler2D map, light; uniform vec2 px, centre, hand; uniform float t,rush,wave,wide,touch;
    void main(){ vec2 p = u, d = u-centre; d.x *= wide; float r = length(d), ring = 0.;
      // Passing a gate sends a ring through the picture, as a stone does in water.
      if(wave > .001 && wave < .999){ float amp = sin(wave*3.1416), k = (r-wave*1.25)/.1; ring = exp(-k*k)*amp; p -= d/max(r,.001)*vec2(1./wide,1.)*ring*k*.045; p += sin(d.yx*19.+wave*9.)*.0035*amp; }
      if(touch > .001){ vec2 h = u-hand; h.x *= wide; float k = dot(h,h)*26.; p -= h*vec2(1./wide,1.)*exp(-k)*touch*.16; }
      vec3 c;
      if(rush > .01){ // Speed stretches the picture outwards and splits its colours a little.
        vec2 s = (p-centre)*rush*.055*smoothstep(.05,.9,r); vec3 a = texture2D(map,p-s).rgb, b = texture2D(map,p-s*.5).rgb, m = texture2D(map,p).rgb, e = texture2D(map,p+s*.5).rgb, f = texture2D(map,p+s).rgb;
        c = vec3(a.r*.3+b.r*.3+m.r*.25+e.r*.15, b.g*.25+m.g*.5+e.g*.25, m.b*.25+b.b*.15+e.b*.3+f.b*.3);
      } else c = texture2D(map,p).rgb;
      c += texture2D(light,p).rgb*.42; c += mix(vec3(1.,.62,.26),vec3(.55,.78,1.),smoothstep(.2,1.,r))*ring*.1; vec2 q = u-.5;
      c *= 1.-dot(q,q)*.55; c = mix(c, .84+.16*(1.-exp(-(c-.84)/.16)), step(.84,c));
      c = mix(c*12.92, 1.055*pow(max(c,0.),vec3(1./2.4))-.055, step(.0031308,c));
      c += (fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.034; gl_FragColor = vec4(c,1.); }`,
  { light: { value: levels[0].texture }, t: { value: 0 }, rush: { value: 0 }, wave: { value: 0 }, wide: { value: 1 }, touch: { value: 0 }, centre: { value: new THREE.Vector2(0.5, 0.5) }, hand: { value: new THREE.Vector2(0.5, 0.5) } })
  const run = (material: THREE.ShaderMaterial, from: THREE.WebGLRenderTarget, to: THREE.WebGLRenderTarget | null) => {
    material.uniforms.map.value = from.texture
    material.uniforms.px.value.set(1 / from.width, 1 / from.height)
    quad.material = material
    renderer.setRenderTarget(to)
    renderer.render(scene, camera)
  }
  return {
    target,
    resize(width: number, height: number) {
      target.setSize(width, height)
      levels.forEach((l, i) => l.setSize(Math.max(2, width >> (i + 1)), Math.max(2, height >> (i + 1))))
    },
    /** Smoother edges cost more. 4 is the finest. */
    smooth(samples: number) {
      if (target.samples === samples) return
      target.dispose()
      target.samples = samples
    },
    /** rush: speed, 0 to 1. wave: how far the ring of a gate has spread, 0 to 1. centre and hand: where the gate and the pointer are. touch: how fast the pointer moves. */
    motion: develop.uniforms as Record<'rush' | 'wave' | 'touch' | 'wide', THREE.IUniform<number>> & Record<'centre' | 'hand', THREE.IUniform<THREE.Vector2>>,
    develop(seconds: number) {
      run(bright, target, levels[0])
      for (let i = 1; i < levels.length; i++) run(down, levels[i - 1], levels[i])
      for (let i = levels.length - 1; i > 0; i--) run(up, levels[i], levels[i - 1])
      develop.uniforms.t.value = (seconds * 24 | 0) % 97
      run(develop, target, null)
    },
    dispose() {
      target.dispose()
      levels.forEach((l) => l.dispose())
      for (const m of [bright, down, up, develop]) m.dispose()
      quad.geometry.dispose()
    },
  }
}
