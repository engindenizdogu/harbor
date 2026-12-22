// Home page hero: contour lines of a slowly drifting wave field, drawn in WebGL.
// The cursor leaves a trail of heat that bends the lines and warms them from blue
// to coral, then cools down. Without WebGL the hero keeps its CSS color blobs.

const MAX_POINTS = 28 // length of the heat trail
const SPACING = 18 // px between two trail points
const COOLING = 1.15 // how fast heat fades, per second
const MAX_DPR = 1.5

const vertexShader = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`

const fragmentShader = `precision highp float;
uniform vec2 size;      // hero size in CSS px
uniform float scale;    // canvas px per CSS px
uniform float time;
uniform float dark;     // 1 in the dark theme
uniform float stacked;  // 1 when the photo sits above the text
uniform float count;
uniform vec3 trail[${MAX_POINTS}]; // x, y, heat

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}

float heatAt(vec2 p){
  float h=0.;
  for(int i=0;i<${MAX_POINTS};i++){
    if(float(i)>=count)break;
    vec2 d=p-trail[i].xy;
    h+=trail[i].z*exp(-dot(d,d)/4232.);
  }
  return min(h,1.35);
}

// Four interfering plane waves; contour lines sit where the sum crosses zero
float field(vec2 p,float h){
  vec2 q=p/17.;
  return cos(q.x*1.02+q.y*.16+time*.22+h*1.6)
    +.95*cos(q.x*.78-q.y*.30-time*.15+1.3-h*1.1)
    +.90*cos(q.x*.24+q.y*.46+time*.11+.6+h*.9)
    +.55*cos(q.x*1.26-q.y*.14+time*.08+2.2);
}

vec3 ramp(float v){
  vec3 low=mix(vec3(.60,.78,.98),vec3(.10,.27,.47),dark);
  vec3 mid=mix(vec3(.01,.53,.99),vec3(.16,.58,1.),dark);
  vec3 high=mix(vec3(.49,.36,1.),vec3(.60,.48,1.),dark);
  vec3 hot=vec3(1.,.45,.27);
  if(v<.5)return mix(low,mid,v*2.);
  if(v<.95)return mix(mid,high,(v-.5)/.45);
  return mix(high,hot,min((v-.95)/.3,1.));
}

void main(){
  vec2 p=vec2(gl_FragCoord.x,size.y*scale-gl_FragCoord.y)/scale;
  float h=heatAt(p);
  float ridge=exp(-abs(field(p,h))*1.55);
  // Keep the field faint behind the text: on the left, or at the bottom when stacked
  float beside=smoothstep(.36,.80,p.x/size.x);
  float above=1.-smoothstep(.16,.42,p.y/size.y)*.93;
  float mask=mix(.07,1.,mix(beside,above,stacked));
  vec3 color=ramp(ridge*.72+h*.62);
  float a=(ridge*(.62+.3*h)+.10*(1.-ridge)+h*.12)*mix(mask,1.,min(h,1.)*.34);
  a=clamp(a*(.74+.52*hash(gl_FragCoord.xy)),0.,.92); // grain
  gl_FragColor=vec4(color*a,a);
}`

type Point = { x: number; y: number; heat: number }

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const program = gl.createProgram()
  if (!program) return null
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

function setupHeroField(hero: HTMLElement) {
  const canvas = document.createElement("canvas")
  canvas.className = "harbor-hero-field"
  canvas.setAttribute("aria-hidden", "true")
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true })
  const program = gl && createProgram(gl)
  if (!gl || !program) return

  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  // One triangle that covers the whole canvas
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, "a")
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const u = {
    size: uniform("size"),
    scale: uniform("scale"),
    time: uniform("time"),
    dark: uniform("dark"),
    stacked: uniform("stacked"),
    count: uniform("count"),
    trail: uniform("trail"),
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
  const trail: Point[] = []
  const trailData = new Float32Array(MAX_POINTS * 3)
  let width = 0
  let height = 0
  let time = 20
  let lastFrame = 0
  let frame = 0
  let onScreen = true
  let pointerSeen = false

  const draw = () => {
    trailData.fill(0)
    trail.forEach((point, i) => trailData.set([point.x, point.y, point.heat], i * 3))
    gl.uniform1f(u.time, time)
    gl.uniform1f(u.dark, document.documentElement.getAttribute("saved-theme") === "dark" ? 1 : 0)
    gl.uniform1f(u.count, trail.length)
    gl.uniform3fv(u.trail, trailData)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const resize = () => {
    width = hero.clientWidth
    height = hero.clientHeight
    const scale = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(u.size, width, height)
    gl.uniform1f(u.scale, scale)
    const columns = getComputedStyle(hero).gridTemplateColumns.split(" ").length
    gl.uniform1f(u.stacked, columns > 1 ? 0 : 1)
    draw()
  }

  // trail[0] follows the cursor; a fixed point stays behind every SPACING px
  const warm = (x: number, y: number) => {
    const [head, previous] = trail
    const near = (point: Point) => Math.hypot(point.x - x, point.y - y) < SPACING
    if (head && near(head) && (!previous || near(previous))) {
      head.x = x
      head.y = y
      head.heat = Math.min(head.heat + 0.03, 0.5)
      if (!previous) trail.push({ x, y, heat: 0.2 })
      return
    }
    trail.unshift({ x, y, heat: 0.4 })
    trail.length = Math.min(trail.length, MAX_POINTS)
  }

  const tick = (now: number) => {
    const seconds = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0.016
    lastFrame = now
    time += seconds
    // Until the cursor shows up (or on touch screens), a warm spot wanders by itself
    if (!pointerSeen) {
      warm(
        width * (0.7 + 0.17 * Math.sin(time * 0.9)),
        height * (0.5 + 0.32 * Math.sin(time * 1.43)),
      )
    }
    for (const point of trail) point.heat *= Math.exp(-seconds * COOLING)
    while (trail.length > 0 && trail[trail.length - 1].heat < 0.01) trail.pop()
    draw()
    frame = requestAnimationFrame(tick)
  }

  // Animate only while the hero is visible and motion is welcome
  const update = () => {
    cancelAnimationFrame(frame)
    lastFrame = 0
    if (reducedMotion.matches) {
      trail.length = 0
      draw()
    } else if (onScreen && !document.hidden) {
      frame = requestAnimationFrame(tick)
    }
  }

  const onPointerMove = (e: PointerEvent) => {
    if (reducedMotion.matches) return
    pointerSeen = true
    const box = hero.getBoundingClientRect()
    warm(e.clientX - box.left, e.clientY - box.top)
  }

  hero.prepend(canvas)
  hero.classList.add("has-field")

  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(hero)
  const visibilityObserver = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting
    update()
  })
  visibilityObserver.observe(hero)
  hero.addEventListener("pointermove", onPointerMove)
  document.addEventListener("visibilitychange", update)
  document.addEventListener("themechange", draw)
  reducedMotion.addEventListener("change", update)

  window.addCleanup(() => {
    cancelAnimationFrame(frame)
    resizeObserver.disconnect()
    visibilityObserver.disconnect()
    hero.removeEventListener("pointermove", onPointerMove)
    document.removeEventListener("visibilitychange", update)
    document.removeEventListener("themechange", draw)
    reducedMotion.removeEventListener("change", update)
    gl.getExtension("WEBGL_lose_context")?.loseContext()
    canvas.remove()
    hero.classList.remove("has-field")
  })
}

document.addEventListener("nav", () => {
  const hero = document.querySelector<HTMLElement>(".harbor-hero")
  if (hero) setupHeroField(hero)
})
