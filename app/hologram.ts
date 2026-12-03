/**
 * The first-visit loader's hologram: the opening dancer drawn as many thousands of fine gold
 * particles. While the count runs they swirl around the counter ring; when it reaches 100 they
 * stream out of the ring and settle into her figure, which shimmers, turns slightly in depth and
 * parts around the pointer. Drawn with plain WebGL so it starts before the rest of the page.
 */
export type Hologram = { form: () => void; stop: () => void };

const VERTEX = `
attribute vec3 aHome; attribute vec3 aInfo;
uniform vec2 uRes, uCenter, uRing, uPointer;
uniform float uForm, uTime, uDpr, uTurn, uRingR;
varying float vB;
float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
void main() {
  float seed = aInfo.y;
  float ang = seed * 6.2831 + uTime * (0.4 + hash(seed + 1.0) * 1.1);
  float rad = uRingR * (0.85 + pow(hash(seed + 2.0), 2.0) * 0.9) + sin(uTime * 2.0 + seed * 40.0) * 3.0;
  vec2 ring = uRing + vec2(cos(ang), sin(ang)) * rad;
  float c = cos(uTurn), s = sin(uTurn);
  vec3 h = vec3(c * aHome.x + s * aHome.z, aHome.y, -s * aHome.x + c * aHome.z);
  vec2 home = uCenter + h.xy * (900.0 / (900.0 - h.z));
  home += vec2(sin(uTime * 1.3 + seed * 91.0), cos(uTime * 1.1 + seed * 57.0)) * 0.7;
  vec2 d = home - uPointer;
  float dist = length(d);
  home += d / max(dist, 1.0) * 42.0 * exp(-dist * dist / 5200.0);
  float t = clamp((uForm - aInfo.z) / 0.55, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  vec2 path = home - ring;
  vec2 pos = mix(ring, home, t) + vec2(-path.y, path.x) * 0.3 * sin(t * 3.1416) * (fract(seed * 7.3) - 0.5);
  vec2 clip = pos / uRes * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  vB = min(1.0, aInfo.x * (0.75 + 0.25 * sin(uTime * 3.0 + seed * 120.0)) * (0.3 + 0.9 * t));
  gl_PointSize = (1.3 + aInfo.x * 1.7) * uDpr;
}`;

const FRAGMENT = `
precision mediump float;
varying float vB;
void main() {
  float a = smoothstep(0.5, 0.15, length(gl_PointCoord - 0.5)) * vB;
  vec3 gold = vec3(0.89, 0.66, 0.33), cream = vec3(1.0, 0.95, 0.84);
  gl_FragColor = vec4(mix(gold, cream, vB) * a, a);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

/**
 * Picks particle homes from the cut-out: more where it is bright or has an edge, none where it is clear.
 * One pass weighs every opaque pixel; particles are then drawn from the running total, so the cost
 * stays small and predictable however many particles are asked for.
 */
function sample(image: HTMLImageElement, count: number, height: number) {
  const sh = 240, sw = Math.max(3, Math.round(sh * image.naturalWidth / image.naturalHeight));
  const probe = document.createElement("canvas");
  probe.width = sw; probe.height = sh;
  const context = probe.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(image, 0, 0, sw, sh);
  const data = context.getImageData(0, 0, sw, sh).data;
  const lum = new Float32Array(sw * sh);
  for (let i = 0; i < sw * sh; i++) lum[i] = (data[i * 4] * .3 + data[i * 4 + 1] * .59 + data[i * 4 + 2] * .11) / 255;
  const pixels = new Uint32Array(sw * sh), edges = new Float32Array(sw * sh), totals = new Float32Array(sw * sh);
  let found = 0, total = 0;
  for (let y = 1; y < sh - 1; y++) for (let x = 1; x < sw - 1; x++) {
    const i = y * sw + x;
    if (data[i * 4 + 3] < 128) continue;
    const edge = Math.min(1, (Math.abs(lum[i + 1] - lum[i - 1]) + Math.abs(lum[i + sw] - lum[i - sw])) * 3);
    total += Math.min(1, .16 + lum[i] * .5 + edge * .6);
    pixels[found] = i; edges[found] = edge; totals[found] = total; found++;
  }
  if (!found) return null;
  const scale = height / sh;
  const homes = new Float32Array(count * 3), info = new Float32Array(count * 3);
  for (let made = 0; made < count; made++) {
    // Binary search of the running total picks a pixel in proportion to its weight.
    const target = Math.random() * total;
    let low = 0, high = found - 1;
    while (low < high) { const mid = (low + high) >> 1; if (totals[mid] < target) low = mid + 1; else high = mid; }
    const i = pixels[low], x = i % sw, y = (i - x) / sw, edge = edges[low];
    homes[made * 3] = (x + Math.random() - sw / 2) * scale;
    homes[made * 3 + 1] = (y + Math.random() - sh / 2) * scale;
    homes[made * 3 + 2] = (lum[i] - .5) * 70 + (Math.random() - .5) * 24;
    info[made * 3] = Math.min(1, .35 + lum[i] * .6 + edge * .5 + (Math.random() < .05 ? .5 : 0));
    info[made * 3 + 1] = Math.random();
    info[made * 3 + 2] = Math.random() * .5;
  }
  return { homes, info, count };
}

/** Starts the hologram in its own canvas inside the container, or returns null where WebGL is unavailable. */
export function startHologram(container: HTMLElement, image: HTMLImageElement, ring: () => { x: number; y: number; r: number }): Hologram | null {
  const canvas = document.createElement("canvas");
  canvas.className = "route-curtain-dots";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  // A capped resolution and a moderate particle count keep every frame light, even on phones.
  const width = window.innerWidth, height = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
  const points = sample(image, width < 700 ? 9000 : 18000, Math.min(height * .8, width * 1.1 * image.naturalHeight / image.naturalWidth));
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX), fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!points || !vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const attribute = (name: string, values: Float32Array) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 0, 0);
  };
  attribute("aHome", points.homes);
  attribute("aInfo", points.info);
  const u = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = { res: u("uRes"), center: u("uCenter"), ring: u("uRing"), pointer: u("uPointer"), form: u("uForm"), time: u("uTime"), dpr: u("uDpr"), turn: u("uTurn"), ringR: u("uRingR") };
  gl.uniform2f(uniforms.res, width, height);
  gl.uniform2f(uniforms.center, width / 2, height / 2);
  gl.uniform1f(uniforms.dpr, dpr);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 0);
  container.insertBefore(canvas, container.firstChild);

  const pointer = { x: -9999, y: -9999, turn: 0, aim: 0 };
  const move = (event: PointerEvent) => { pointer.x = event.clientX; pointer.y = event.clientY; pointer.aim = (event.clientX / width - .5) * .5; };
  window.addEventListener("pointermove", move);
  const started = performance.now();
  let formAt = 0, frame = 0;
  const draw = (now: number) => {
    const t = (now - started) / 1000;
    const form = formAt ? (now - formAt) / 1250 * 1.05 : 0;
    const at = ring();
    pointer.turn += (pointer.aim - pointer.turn) * .05;
    gl.uniform1f(uniforms.time, t);
    gl.uniform1f(uniforms.form, form);
    gl.uniform1f(uniforms.turn, Math.sin(t * .6) * .14 + pointer.turn);
    gl.uniform2f(uniforms.ring, at.x, at.y);
    gl.uniform1f(uniforms.ringR, at.r);
    gl.uniform2f(uniforms.pointer, pointer.x, pointer.y);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, points.count);
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);
  return {
    form: () => { formAt ||= performance.now(); },
    stop: () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    },
  };
}
