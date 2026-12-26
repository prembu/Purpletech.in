import * as THREE from 'three'

/* Everything that makes the journey look like space: skies, planets, rings and a black hole. All drawn in code. */

let gpu: THREE.WebGLRenderer | null = null
export const useRenderer = (r: THREE.WebGLRenderer) => { gpu = r; strips.length = 0 }

const noise = `
  float hash(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
    return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float fbm(vec3 p){ float a = .5, s = 0.; for(int i=0;i<5;i++){ s += a*noise(p); p = p*2.03+7.1; a *= .5; } return s; }`
const screenVertex = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy,0.,1.); }'

/** Painting that still has to be done, in small strips. One strip is short enough to fit in a frame. */
const strips: (() => void)[] = []
/** Paints the next strip. Answers false when nothing is left. */
export const paintNext = () => { strips.shift()?.(); return strips.length > 0 }

/** Draws a shader into a texture once, so heavy work never repeats. `cuts` is the number of strips. */
function bake(w: number, h: number, fragmentShader: string, uniforms: Record<string, THREE.IUniform>, wrap: THREE.Wrapping = THREE.ClampToEdgeWrapping, type: THREE.TextureDataType = THREE.HalfFloatType, cuts = 4) {
  const target = new THREE.WebGLRenderTarget(w, h, { type, wrapS: wrap, wrapT: wrap === THREE.MirroredRepeatWrapping ? wrap : THREE.ClampToEdgeWrapping, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter })
  const material = new THREE.ShaderMaterial({ vertexShader: screenVertex, fragmentShader, uniforms, depthTest: false, depthWrite: false })
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
  quad.frustumCulled = false
  const scene = new THREE.Scene()
  scene.add(quad)
  const camera = new THREE.Camera()
  const owner = gpu!
  for (let i = 0; i < cuts; i++) strips.push(() => {
    if (owner === gpu) {
      const before = owner.getRenderTarget()
      const from = Math.floor((h * i) / cuts)
      target.scissorTest = true
      target.scissor.set(0, from, w, Math.floor((h * (i + 1)) / cuts) - from)
      owner.setRenderTarget(target)
      owner.render(scene, camera)
      owner.setRenderTarget(before)
    }
    if (i < cuts - 1) return
    quad.geometry.dispose()
    material.dispose()
  })
  return target
}

export interface Space { base: string; cool: string; warm: string; /** How strong the clouds are. */ cloud?: number; seed?: number }

/** Stars and clouds by viewing direction, so walls and sky blend with no visible corner. */
export function spaceMaterial({ base, cool, warm, cloud = 1, seed = 0 }: Space) {
  const map = bake(1024, 512, `varying vec2 u; uniform vec3 a,b,c; uniform float k,seed; ${noise}
    void main(){ float th = (u.x-.5)*6.2831853, ph = (u.y-.5)*3.1415927; vec3 d = vec3(cos(ph)*sin(th), sin(ph), -cos(ph)*cos(th));
      vec3 q = d*2.1+seed; vec3 w = vec3(fbm(q+3.1),fbm(q+8.7),fbm(q+15.2)); float n = fbm(q+w*2.4), m = fbm(q*2.2-w*1.6+20.);
      float band = exp(-pow(dot(d, normalize(vec3(.38,.9,.2)))*2.3+.35, 2.));
      vec3 col = a; col += b*pow(smoothstep(.36,.82,n),1.6)*(.35+band)*k; col += c*pow(smoothstep(.44,.86,m),2.)*(.12+band*1.1)*k;
      col *= 1.-.72*smoothstep(.45,.75,fbm(q*3.1+w))*band; gl_FragColor = vec4(col,1.); }`,
    { a: { value: new THREE.Color(base) }, b: { value: new THREE.Color(cool) }, c: { value: new THREE.Color(warm) }, k: { value: cloud }, seed: { value: seed } }, THREE.RepeatWrapping)
  const m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { map: { value: map.texture } },
    vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix*vec4(position,1.); w = p.xyz-cameraPosition; gl_Position = projectionMatrix*viewMatrix*p; }',
    fragmentShader: `varying vec3 w; uniform sampler2D map; ${noise}
      float star(vec3 p, float size){ vec3 i = floor(p); float h = hash(i); if(h < .86) return 0.; vec3 o = vec3(hash(i+11.3),hash(i+37.7),hash(i+71.9))*.6+.2; float d = length(p-i-o); return smoothstep(size,0.,d)*(.3+pow(fract(h*57.),5.)*3.); }
      void main(){ vec3 d = normalize(w); vec2 u = vec2(atan(d.x,-d.z)/6.2831853+.5, asin(clamp(d.y,-1.,1.))/3.1415927+.5);
        vec3 c = textureLod(map,u,0.).rgb; float s = star(d*62.,.11)*1.7+star(d*118.+9.,.17); c += s*mix(vec3(.72,.84,1.),vec3(1.,.86,.66),hash(floor(d*62.)+2.));
        gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  })
  m.addEventListener('dispose', () => map.dispose())
  return m
}

const sunward = new THREE.Vector3(-0.72, 0.34, 0.42).normalize()

export interface PlanetLook { colours: [string, string, string]; air: string; /** Stripes from pole to pole. 0 gives seas and clouds. */ bands: number; sun?: THREE.Vector3; /** Squashed against a wall to look infinitely far. */ flat?: boolean; lights?: string }

export function planet(radius: number, { colours, air, bands, sun = sunward, flat = false, lights = '#000000' }: PlanetLook) {
  const group = new THREE.Group()
  // Clouds, seas and storms are painted once. City lights sit in the fourth channel.
  const surface = bake(2048, 1024, `varying vec2 u; uniform vec3 a,b,c; uniform float bands; ${noise}
    void main(){ float th = (u.x-.5)*6.2831853, ph = (u.y-.5)*3.1415927; vec3 p = vec3(cos(ph)*cos(th), sin(ph), cos(ph)*sin(th)); vec3 col; float city = 0.;
      if(bands > 0.){ float wob = fbm(p*vec3(2.2,5.,2.2))*.55; float y = p.y*bands+wob; float s = noise(vec3(y*1.3,2.,4.))*.6+noise(vec3(y*3.7,9.,1.))*.4; s += (fbm(vec3(p.x*3.,p.y*bands*2.4,p.z*3.))-.5)*.35;
        col = mix(a,b,smoothstep(.25,.6,s)); col = mix(col,c,smoothstep(.58,.85,s)); }
      else { float land = fbm(p*2.3+4.); float cl = fbm(p*vec3(3.,5.5,3.)+fbm(p*4.)*1.8); col = mix(a,b,smoothstep(.48,.56,land)*(.55+.6*fbm(p*9.))); col = mix(col,c,smoothstep(.5,.78,cl)*.85); city = smoothstep(.5,.58,land)*pow(noise(p*46.),7.)*7.*(1.-smoothstep(.5,.7,cl)); }
      gl_FragColor = vec4(sqrt(col),city); }`,
    { a: { value: new THREE.Color(colours[0]) }, b: { value: new THREE.Color(colours[1]) }, c: { value: new THREE.Color(colours[2]) }, bands: { value: bands } }, THREE.RepeatWrapping, THREE.UnsignedByteType, 8)
  const uniforms = { surface: { value: surface.texture }, air: { value: new THREE.Color(air) }, lights: { value: new THREE.Color(lights) }, sun: { value: sun.clone().normalize() }, t: { value: 0 } }
  const vertexShader = `varying vec3 o, n, v; void main(){ o = normalize(position); vec4 p = modelMatrix*vec4(position,1.);
    n = ${flat ? 'o' : 'normalize(mat3(modelMatrix)*o)'}; v = ${flat ? 'vec3(0.,0.,1.)' : 'cameraPosition-p.xyz'}; gl_Position = projectionMatrix*viewMatrix*p; }`
  const body = new THREE.Mesh(new THREE.SphereGeometry(radius, 96, 64), new THREE.ShaderMaterial({
    uniforms, vertexShader,
    fragmentShader: `varying vec3 o, n, v; uniform vec3 air,sun,lights; uniform float t; uniform sampler2D surface;
      void main(){ vec3 N = normalize(n), V = normalize(v), p = normalize(o); vec4 paint = texture2D(surface, vec2((atan(p.z,p.x)+t)/6.2831853+.5, asin(clamp(p.y,-1.,1.))/3.1415927+.5)); vec3 col = paint.rgb*paint.rgb; float city = paint.a;
        float l = dot(N,sun); float day = smoothstep(-.1,.75,l); float edge = pow(1.-max(dot(N,V),0.),3.2);
        col = col*(day*1.25+.006)+lights*city*smoothstep(.12,-.12,l); col += air*edge*smoothstep(-.35,.6,l)*2.2;
        gl_FragColor = vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  }))
  body.material.addEventListener('dispose', () => surface.dispose())
  // A thin shell of air that catches the light around the edge.
  const shell = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.045, 96, 64), new THREE.ShaderMaterial({
    uniforms, vertexShader, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    fragmentShader: `varying vec3 o, n, v; uniform vec3 air,sun; void main(){ vec3 N = normalize(n), V = normalize(v); float e = ${flat ? 'abs(dot(N,V))' : 'max(-dot(N,V),0.)'}; float g = pow(smoothstep(0.,.3,e),2.2)*smoothstep(-.3,.7,dot(N,sun)); gl_FragColor = vec4(air*g*1.5,g);
      #include <colorspace_fragment>
    }`,
  }))
  group.add(body)
  if (!flat) group.add(shell)
  if (flat) group.scale.z = 0.004
  return { group, turn: (t: number) => { uniforms.t.value = t } }
}

/** Dust rings, with the planet's shadow falling across them. */
export function rings(inner: number, outer: number, planetRadius: number, colours: [string, string], tilt: THREE.Euler) {
  const local = sunward.clone().applyQuaternion(new THREE.Quaternion().setFromEuler(tilt).invert())
  const m = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 220, 1), new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true, depthWrite: false,
    uniforms: { a: { value: new THREE.Color(colours[0]) }, b: { value: new THREE.Color(colours[1]) }, sun: { value: local }, r0: { value: inner }, r1: { value: outer }, pr: { value: planetRadius } },
    vertexShader: 'varying vec3 q; varying float d; void main(){ q = vec3(position.x,0.,-position.y); vec4 m = modelViewMatrix*vec4(position,1.); d = -m.z; gl_Position = projectionMatrix*m; }',
    fragmentShader: `varying vec3 q; varying float d; uniform vec3 a,b,sun; uniform float r0,r1,pr; ${noise}
      void main(){ float r = length(q), k = (r-r0)/(r1-r0); float s = noise(vec3(k*26.,1.,1.))*.5+noise(vec3(k*90.,3.,1.))*.3+noise(vec3(k*260.,5.,1.))*.2;
        float gap = 1.-smoothstep(.02,.0,abs(k-.62)-.018); float al = smoothstep(0.,.05,k)*smoothstep(1.,.93,k)*smoothstep(.2,.62,s)*(1.-.94*gap);
        float al2 = al*(.75+.5*noise(q*3.))*smoothstep(1.,9.,d); float along = dot(q,sun); float off = length(q-sun*along); float dark = along < 0. ? smoothstep(pr*.97,pr*1.03,off) : 1.;
        gl_FragColor = vec4(mix(a,b,s)*(.05+dark*1.05), al2*.92);
        #include <colorspace_fragment>
      }`,
  }))
  m.rotation.x = -Math.PI / 2
  return m
}

/**
 * A black hole behind an opening. Light paths are bent once, when the scene is built, and stored.
 * After that only the glowing gas moves, which keeps phones cool.
 */
export function blackHole(small: boolean) {
  const n = small ? 640 : 900
  const span = 11
  const paths = bake(n, n, `varying vec2 u; void main(){ vec2 q = (u-.5)*${(span * 2).toFixed(1)};
      float tilt = .155; vec3 f = vec3(0.,-sin(tilt),-cos(tilt)), up = vec3(0.,cos(tilt),-sin(tilt)); vec3 p = vec3(q.x,0.,0.)+up*q.y-f*60.; vec3 v = f;
      float h2 = dot(cross(p,v),cross(p,v)); vec2 one = vec2(60.), two = vec2(60.); float hits = 0.;
      for(int i=0;i<330;i++){ float r2 = dot(p,p), r = sqrt(r2); if(r < 1.)break; if(r > 66.) break;
        float dt = clamp(r*.07,.03,3.); vec3 o = p; v += -1.5*h2*p/(r2*r2*r)*dt; p += v*dt;
        if(o.y*p.y < 0.){ vec3 c = mix(o,p,o.y/(o.y-p.y)); if(hits < .5) one = c.xz; else if(hits < 1.5) two = c.xz; hits += 1.; } }
      gl_FragColor = vec4(one,two); }`, {}, THREE.ClampToEdgeWrapping, THREE.HalfFloatType, 12)
  const sky = bake(1024, 640, `varying vec2 u; ${noise} void main(){ vec3 q = vec3((u-.5)*vec2(6.4,4.),3.); vec3 w = vec3(fbm(q+3.),fbm(q+9.),0.); float c = fbm(q+w*2.2);
      vec3 col = vec3(.0025,.005,.014)+vec3(.02,.06,.17)*pow(smoothstep(.38,.85,c),1.7)+vec3(.3,.13,.04)*pow(smoothstep(.45,.9,fbm(q*1.7-w*1.7+30.)),2.2)*.6; gl_FragColor = vec4(col,1.); }`, {}, THREE.MirroredRepeatWrapping)
  // Swirling gas by angle and distance, seamless all the way round.
  const swirl = bake(1024, 512, `varying vec2 u; ${noise} void main(){ float a = u.x*6.2831853, r = 2.+u.y*10.; vec3 q = vec3(cos(a)*1.6,sin(a)*1.6,r*3.4);
      gl_FragColor = vec4(noise(q*vec3(1.4,1.4,1.))*.42+noise(q*vec3(2.6,2.6,3.6)+5.)*.34+noise(q*vec3(4.,4.,11.)+9.)*.24); }`, {}, THREE.RepeatWrapping)
  const uniforms = { t: { value: 0 }, swirl: { value: swirl.texture }, o: { value: 1 }, size: { value: 4.4 }, mid: { value: new THREE.Vector2(0, -2.2) }, paths: { value: paths.texture }, sky: { value: sky.texture } }
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 p; uniform float t,o,size; uniform vec2 mid; uniform sampler2D paths,sky,swirl; ${noise}
      float gas(float r, float a){ return texture2D(swirl,vec2(a/6.2831853,(r-2.)*.1)).r; }
      vec4 disc(vec2 h){ float r = length(h); if(r < 2.4 || r > 11.5) return vec4(0.); float a = atan(h.y,h.x), w = 2.6/pow(r,1.5);
        float k = fract(t*.05), j = fract(k+.5); float s = mix(gas(r,a+w*(k-.5)*20.), gas(r,a+w*(j-.5)*20.+2.), abs(k*2.-1.));
        float glow = pow(3./r,2.1)*smoothstep(2.5,3.3,r)*smoothstep(11.2,5.,r); float d = pow(smoothstep(.2,.8,s),1.7);
        float side = 1.+.5*h.x/r; vec3 c = mix(vec3(1.,.3,.07),vec3(1.,.68,.32),smoothstep(.12,.55,glow*(.4+d))); c = mix(c,vec3(1.,.93,.8),smoothstep(.45,1.1,glow*(.35+d)));
        return vec4(c*glow*(.16+d*2.5)*side*2.1, clamp(glow*(.5+d)*2.,0.,1.)*smoothstep(11.,7.,r)); }
      float star(vec2 g){ vec2 i = floor(g); float h = hash(vec3(i,3.)); if(h < .84) return 0.; vec2 c = vec2(hash(vec3(i,7.)),hash(vec3(i,13.)))*.7+.15; return smoothstep(.1,0.,length(g-i-c))*(.2+pow(fract(h*91.),4.)*2.2); }
      void main(){ vec2 q = (p-mid)/size; vec2 tilt = vec2(q.x*.9965+q.y*.083, q.y*.9965-q.x*.083); vec2 u = tilt/${(span * 2).toFixed(1)}+.5;
        float in1 = step(max(abs(tilt.x),abs(tilt.y)),${(span - 0.1).toFixed(1)}); vec4 h = texture2D(paths,u); float l = length(q), dark = 1.-smoothstep(2.575,2.62,l);
        float pull = 1.+3.2/max(dot(q,q),1.); vec3 c = texture2D(sky,p/vec2(110.,70.)+.5).rgb+star(p*1.15*pull*.6)*vec3(.8,.9,1.)+star(p*.7+40.)*vec3(1.,.9,.75);
        c *= 1.-dark; vec4 far = disc(h.zw)*in1*smoothstep(5.,2.,length(fwidth(h.zw))), near = disc(h.xy)*in1*smoothstep(9.,3.,length(fwidth(h.xy))); c = c*(1.-far.a)+far.rgb; c = c*(1.-near.a)+near.rgb;
        c += vec3(1.,.45,.12)*exp(-abs(tilt.y)*2.2)*exp(-l*.28)*.1*(1.-dark);
        gl_FragColor = vec4(c,o);
        #include <colorspace_fragment>
      }`,
  })
  material.addEventListener('dispose', () => { paths.dispose(); swirl.dispose(); sky.dispose() })
  return material
}
