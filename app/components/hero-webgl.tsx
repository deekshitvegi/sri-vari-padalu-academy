"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { MOTION_CHANGE_EVENT, heroScroll, markWebGLFailed, webglHeroEnabled } from "../motion";

export type HeroImage = { src: string; focusY: number };
type Three = typeof import("three");
type Controls = { show: (index: number) => void };

/* The plane carries the arch window plus a margin for its gold outline. It bends toward the pointer
   and waves as the opening scrolls away. vP is the position in CSS pixels from the plane's centre. */
const VERTEX = /* glsl */ `
uniform vec2 uMouse;
uniform float uHover;
uniform float uCurl;
uniform vec2 uSize;
uniform vec2 uFrame;
varying vec2 vP;
void main() {
  vec3 p = position;
  vP = (uv - 0.5) * uSize;
  vec2 fuv = vP / uFrame + 0.5;
  float d = distance(fuv, uMouse);
  p.z += exp(-d * d * 14.0) * uHover * 24.0;
  p.z += sin(uv.y * 3.14159) * uCurl * 140.0 + sin(uv.x * 5.0 + uCurl * 5.0) * uCurl * 36.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

/* The photo sits in a temple arch. It first appears as a bronze relief lit by a moving lamp and comes
   to life from the feet up; disciplines change through a gold-edged burn; the pointer leaves ripples. */
const FRAGMENT = /* glsl */ `
uniform sampler2D uFrom;
uniform sampler2D uTo;
uniform vec4 uFromFit;
uniform vec4 uToFit;
uniform vec2 uTexel;
uniform float uProgress;
uniform float uAppear;
uniform float uLife;
uniform float uTime;
uniform vec2 uMouse;
uniform float uHover;
uniform float uShift;
uniform float uArch;
uniform float uDim;
uniform float uLine;
uniform float uFade;
uniform vec2 uFrame;
uniform vec2 uLight;
uniform vec4 uRipples[8];
varying vec2 vP;

vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m; m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

/* Signed distance to a box whose top corners are rounded by rTop: a full semicircle makes an arch. */
float sdArch(vec2 p, vec2 b, float rTop) {
  float r = p.y > 0.0 ? rTop : 0.0;
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}
float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
vec2 fitUv(vec4 fit, vec2 uv) { return (uv - 0.5) * fit.xy + 0.5 + fit.zw; }

vec3 live(sampler2D tex, vec4 fit, vec2 uv, vec2 dir) {
  vec2 st = fitUv(fit, uv);
  return vec3(texture2D(tex, st + dir).r, texture2D(tex, st).g, texture2D(tex, st - dir).b);
}

/* Bronze relief: brightness becomes height, lit by a lamp that follows the pointer. */
vec3 bronze(sampler2D tex, vec4 fit, vec2 uv) {
  vec2 st = fitUv(fit, uv);
  vec2 e = uTexel * 2.5;
  float l = luma(texture2D(tex, st).rgb);
  float gx = luma(texture2D(tex, st + vec2(e.x, 0.0)).rgb) - luma(texture2D(tex, st - vec2(e.x, 0.0)).rgb);
  float gy = luma(texture2D(tex, st + vec2(0.0, e.y)).rgb) - luma(texture2D(tex, st - vec2(0.0, e.y)).rgb);
  vec3 n = normalize(vec3(-gx * 6.0, -gy * 6.0, 1.0));
  vec3 lamp = normalize(vec3(uLight, 0.75));
  float diffuse = max(dot(n, lamp), 0.0);
  float shine = pow(max(dot(reflect(-lamp, n), vec3(0.0, 0.0, 1.0)), 0.0), 16.0);
  vec3 metal = mix(vec3(0.035, 0.018, 0.01), vec3(0.5, 0.31, 0.13), smoothstep(0.03, 0.9, l));
  return metal * (0.35 + 1.1 * diffuse) + vec3(1.0, 0.75, 0.42) * shine * 0.45;
}

void main() {
  vec2 halfSize = uFrame * 0.5;
  float d = sdArch(vP, halfSize, mix(halfSize.x, 0.0, uArch));

  // Ripples spread from the pointer, from clicks and from discipline changes.
  vec2 disp = vec2(0.0);
  for (int i = 0; i < 8; i++) {
    vec4 r = uRipples[i];
    float age = uTime - r.z;
    if (r.w <= 0.0 || age < 0.0 || age > 2.6) continue;
    vec2 to = vP - (r.xy - 0.5) * uFrame;
    float dist = length(to);
    float ring = exp(-pow((dist - age * 480.0) / 70.0, 2.0));
    disp += to / (dist + 0.001) * ring * sin(dist * 0.06 - age * 12.0) * r.w * exp(-age * 1.6);
  }
  vec2 uv = vP / uFrame + 0.5 + disp * 10.0 / uFrame;

  vec2 toMouse = (uv - uMouse) * vec2(uFrame.x / uFrame.y, 1.0);
  float pull = exp(-dot(toMouse, toMouse) * 14.0) * uHover;
  uv -= toMouse * pull * 0.07;

  float wave = sin(uProgress * 3.14159);
  vec2 warp = vec2(snoise(uv * 3.5 + 11.0), snoise(uv * 3.5 - 5.0)) * 0.05 * wave;
  vec2 dir = normalize(toMouse + 0.0001) * (uShift + pull * 0.6 + length(disp) * 0.08) * 0.012;

  // Noise spread evenly over 0..1 so sweeps progress steadily.
  float n = clamp((snoise(uv * 2.4 + uTime * 0.05) * 0.5 + 0.5 - 0.2) / 0.6, 0.0, 1.0);
  float edgeWidth = 0.09;
  float sweep = uProgress * (1.0 + 2.0 * edgeWidth) - edgeWidth;
  float keepFrom = smoothstep(sweep - edgeWidth, sweep + edgeWidth, n);
  vec3 colour = mix(live(uTo, uToFit, uv - warp, dir), live(uFrom, uFromFit, uv + warp, dir), keepFrom);
  colour += vec3(1.0, 0.7, 0.3) * pow(1.0 - abs(keepFrom * 2.0 - 1.0), 4.0) * wave * 1.6;

  if (uLife < 1.0) {
    vec3 stone = bronze(uFrom, uFromFit, uv);
    float height = clamp(uv.y, 0.0, 1.0) * 0.8 + n * 0.2;
    float front = uLife * 1.3 - 0.15;
    float alive = smoothstep(front + 0.06, front - 0.06, height);
    colour = mix(stone, colour, alive);
    colour += vec3(1.0, 0.72, 0.32) * pow(1.0 - abs(alive * 2.0 - 1.0), 4.0) * step(0.001, uLife) * 2.0;
  }
  colour *= 1.0 - uDim;

  float shown = smoothstep(n * 0.7, n * 0.7 + 0.3, uAppear);
  float inside = smoothstep(1.0, -1.0, d) * shown;
  float line = smoothstep(1.4, 0.2, abs(d - 14.0)) * uLine;
  vec3 gold = vec3(0.88, 0.62, 0.28);
  gl_FragColor = vec4(d < 0.0 ? colour : gold, max(inside, line) * uFade);
  #include <colorspace_fragment>
}`;

/* Gold dust: one grain per pixel cell of the arch, coloured from the photo. As the opening scrolls
   away the grains leave at staggered moments, spiral outward, rise and rush toward the camera. */
const DUST_VERTEX = /* glsl */ `
attribute vec2 aUv;
attribute vec4 aSeed;
uniform sampler2D uTex;
uniform vec4 uFit;
uniform vec2 uFrame;
uniform float uBurst;
uniform float uTime;
uniform float uSize;
uniform float uRatio;
uniform float uCamZ;
varying vec3 vColor;
varying float vAlpha;
varying float vGlow;

float sdArch(vec2 p, vec2 b, float rTop) {
  float r = p.y > 0.0 ? rTop : 0.0;
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

void main() {
  vec2 p = (aUv - 0.5) * uFrame;
  float inside = step(sdArch(p, uFrame * 0.5, uFrame.x * 0.5), 0.0);
  vColor = texture2D(uTex, (aUv - 0.5) * uFit.xy + 0.5 + uFit.zw).rgb;
  float t = clamp((uBurst - (aSeed.x * 0.25 + (1.0 - aUv.y) * 0.2)) / 0.55, 0.0, 1.0);
  float e = t * t * (3.0 - 2.0 * t);
  float turn = e * (1.5 + aSeed.y * 4.5) * (aSeed.z > 0.5 ? 1.0 : -1.0);
  float angle = atan(p.y, p.x) + turn;
  float radius = length(p) + e * (120.0 + aSeed.w * 1100.0);
  vec3 pos = vec3(cos(angle) * radius, sin(angle) * radius, 0.0);
  pos.y += e * (aSeed.z - 0.25) * 700.0;
  pos.xy += vec2(sin(uTime * 1.3 + aSeed.y * 40.0), cos(uTime * 1.1 + aSeed.x * 40.0)) * 40.0 * e;
  pos.z += e * aSeed.w * uCamZ * 0.72;
  vec4 view = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * view;
  gl_PointSize = uSize * uRatio * (uCamZ / max(1.0, -view.z)) * (1.0 + e * aSeed.w * 2.0) * inside;
  vAlpha = inside * smoothstep(0.0, 0.03, uBurst) * (1.0 - smoothstep(0.7, 1.0, t));
  vGlow = e;
}`;

const DUST_FRAGMENT = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
varying float vGlow;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  vec3 colour = mix(vColor, vec3(1.0, 0.74, 0.36) * 1.5, vGlow * 0.6);
  gl_FragColor = vec4(colour, smoothstep(0.5, 0.2, d) * vAlpha);
  #include <colorspace_fragment>
}`;

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const easeInOut = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t: number) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);

/** A ghungroo: rows of polished bells on a maroon velvet band, tied at the back with red cords. */
function buildAnklet(THREE: Three) {
  const spin = new THREE.Group();
  const start = .5;
  const length = Math.PI * 2 - 1;
  const gold = new THREE.MeshStandardMaterial({ color: "#e6b65e", metalness: 1, roughness: .18 });
  const velvet = new THREE.MeshPhysicalMaterial({ color: "#6a0d20", roughness: .82, sheen: 1, sheenColor: new THREE.Color("#d0586a"), sheenRoughness: .45, side: THREE.DoubleSide });
  const cord = new THREE.MeshStandardMaterial({ color: "#a3182c", roughness: .6 });
  const arc = (y: number, radius: number) => new THREE.CatmullRomCurve3(Array.from({ length: 65 }, (_, i) => {
    const a = start + length * i / 64;
    return new THREE.Vector3(Math.sin(a) * radius, y, Math.cos(a) * radius);
  }));
  spin.add(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .64, 160, 1, true, start, length), velvet));
  spin.add(new THREE.Mesh(new THREE.TubeGeometry(arc(.32, 1.006), 160, .032, 10, false), gold));
  spin.add(new THREE.Mesh(new THREE.TubeGeometry(arc(-.32, 1.006), 160, .032, 10, false), gold));

  // Ties hang from both ends of the band, each finished with a gold bead.
  for (const a of [start, start + length]) {
    const side = a === start ? 1 : -1;
    const tie = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.sin(a), .05, Math.cos(a)),
      new THREE.Vector3(Math.sin(a) * 1.1 + side * .12, -.35, Math.cos(a) * 1.15),
      new THREE.Vector3(Math.sin(a) * 1.05 + side * .2, -.85, Math.cos(a) * 1.2),
    ]);
    spin.add(new THREE.Mesh(new THREE.TubeGeometry(tie, 40, .022, 8, false), cord));
    const bead = new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 12), gold);
    bead.position.copy(tie.getPoint(1));
    spin.add(bead);
  }

  // Bell: a round body with a groove below the middle, and a short neck that ties to the band.
  const profile: InstanceType<Three["Vector2"]>[] = [];
  for (let i = 0; i <= 28; i++) {
    const phi = -Math.PI / 2 + Math.PI * i / 28;
    const groove = 1 - .2 * Math.exp(-Math.pow((phi + .28) / .12, 2));
    profile.push(new THREE.Vector2(Math.max(.0001, Math.cos(phi) * .1 * groove), Math.sin(phi) * .094));
  }
  profile.push(new THREE.Vector2(.028, .1), new THREE.Vector2(.032, .122), new THREE.Vector2(.0001, .128));
  const rows = [-.19, 0, .19];
  const perRow = 24;
  const bells = new THREE.InstancedMesh(new THREE.LatheGeometry(profile, 28), gold, rows.length * perRow);
  const layout = rows.flatMap((y, row) => Array.from({ length: perRow }, (_, i) => ({ a: start + length * (i + (row % 2 ? .75 : .25)) / perRow, y, phase: (i * 1.7 + row * 2.3) % (Math.PI * 2) })));
  spin.add(bells);

  const tilt = new THREE.Group();
  tilt.add(spin);
  const holder = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  const inward = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const swing = new THREE.Quaternion();
  /** Bells swing on their ties; `energy` grows with spinning and pointer movement. */
  const ring = (time: number, energy: number) => {
    layout.forEach(({ a, y, phase }, index) => {
      inward.set(-Math.sin(a), 0, -Math.cos(a));
      tangent.set(Math.cos(a), 0, -Math.sin(a));
      holder.position.set(Math.sin(a) * 1.14, y, Math.cos(a) * 1.14);
      holder.quaternion.setFromUnitVectors(up, inward);
      holder.quaternion.premultiply(swing.setFromAxisAngle(tangent, Math.sin(time * 11 + phase) * energy * .55));
      holder.updateMatrix();
      bells.setMatrixAt(index, holder.matrix);
    });
    bells.instanceMatrix.needsUpdate = true;
  };
  ring(0, 0);
  return { tilt, spin, ring };
}

/** Image fit for the shader: the scale and offset that reproduce object-fit: cover with a vertical focus. */
function coverFit(image: { width: number; height: number }, planeAspect: number, focusY: number, out: { set: (x: number, y: number, z: number, w: number) => void }) {
  const imageAspect = image.width / Math.max(1, image.height);
  const sx = imageAspect > planeAspect ? planeAspect / imageAspect : 1;
  const sy = imageAspect > planeAspect ? 1 : imageAspect / planeAspect;
  out.set(sx, sy, 0, (1 - sy) * ((1 - focusY) - .5));
}

async function createScene(THREE: Three, RoomEnvironment: typeof import("three/addons/environments/RoomEnvironment.js").RoomEnvironment, stage: HTMLElement, frame: HTMLElement, holderEl: HTMLElement, images: HeroImage[], activeRef: RefObject<number>): Promise<Controls & { cleanup: () => void }> {
  const textures = await Promise.all(images.map((image) => new THREE.TextureLoader().loadAsync(image.src).then((texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  })));
  const canvas = document.createElement("canvas");
  holderEl.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.matchMedia("(pointer: coarse)").matches ? 1.5 : 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environment = environment;
  const key = new THREE.DirectionalLight("#ffd7a0", 2.4);
  key.position.set(-1, 2, 3);
  const rim = new THREE.DirectionalLight("#ff6878", 1.4);
  rim.position.set(2, -1, -2);
  scene.add(key, rim);
  const fov = 30;
  const camera = new THREE.PerspectiveCamera(fov, 1, 1, 20000);

  const ripples = Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, -10, 0));
  const uniforms = {
    uFrom: { value: textures[0] }, uTo: { value: textures[0] },
    uFromFit: { value: new THREE.Vector4(1, 1, 0, 0) }, uToFit: { value: new THREE.Vector4(1, 1, 0, 0) },
    uTexel: { value: new THREE.Vector2(.001, .001) },
    uProgress: { value: 0 }, uAppear: { value: 0 }, uLife: { value: 0 }, uTime: { value: 0 }, uCurl: { value: 0 },
    uMouse: { value: new THREE.Vector2(.5, .5) }, uHover: { value: 0 }, uShift: { value: 0 },
    uArch: { value: 0 }, uDim: { value: 0 }, uLine: { value: 0 }, uFade: { value: 1 },
    uSize: { value: new THREE.Vector2(1, 1) }, uFrame: { value: new THREE.Vector2(1, 1) },
    uLight: { value: new THREE.Vector2(-1, .4) }, uRipples: { value: ripples },
  };
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 48, 48), new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true }));
  const anklet = buildAnklet(THREE);

  // One dust grain per cell of a grid over the arch (fewer on small screens).
  const columns = window.innerWidth < 700 ? 96 : 170;
  const rows = Math.round(columns / .74);
  const grains = columns * rows;
  const grainUv = new Float32Array(grains * 2);
  const grainSeed = new Float32Array(grains * 4);
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const index = row * columns + column;
      grainUv.set([(column + .5) / columns, (row + .5) / rows], index * 2);
      grainSeed.set([Math.random(), Math.random(), Math.random(), Math.random()], index * 4);
    }
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(grains * 3), 3));
  dustGeometry.setAttribute("aUv", new THREE.BufferAttribute(grainUv, 2));
  dustGeometry.setAttribute("aSeed", new THREE.BufferAttribute(grainSeed, 4));
  const dustUniforms = {
    uTex: uniforms.uTo, uFit: uniforms.uToFit, uFrame: uniforms.uFrame, uTime: uniforms.uTime,
    uBurst: { value: 0 }, uSize: { value: 3 }, uRatio: { value: renderer.getPixelRatio() }, uCamZ: { value: 1000 },
  };
  const dust = new THREE.Points(dustGeometry, new THREE.ShaderMaterial({ uniforms: dustUniforms, vertexShader: DUST_VERTEX, fragmentShader: DUST_FRAGMENT, transparent: true, depthWrite: false }));
  dust.frustumCulled = false;
  dust.visible = false;
  scene.add(photo, dust, anklet.tilt);

  const root = document.documentElement;
  const fine = window.matchMedia("(pointer: fine)").matches;
  const pointer = { x: 0, y: 0, u: .5, v: .5, over: 0 };
  const eased = { x: 0, y: 0, u: .5, v: .5, over: 0, shift: 0, exit: 0 };
  const rect = { x: 0, y: 0, w: 1, h: 1 };
  let from = activeRef.current ?? 0;
  let to = from;
  let transitionStart = -1;
  let introStart = stage.dataset.webgl === "fallback" ? -10 : -1;
  let spinSpeed = 0;
  let spinAngle = 0;
  let lastScroll = window.scrollY;
  let lastMove = -1;
  let rippleIndex = 0;
  let lastRipple = { u: -1, v: -1, t: -1 };
  let width = 0;
  let height = 0;
  let frameId = 0;
  let visible = true;
  let last = -1;
  let shown = false;
  // All timing uses the render loop's clock (frame timestamps), never a second clock.
  let clock = 0;

  const ripple = (u: number, v: number, strength: number) => {
    ripples[rippleIndex].set(u, v, clock, strength);
    rippleIndex = (rippleIndex + 1) % ripples.length;
    lastRipple = { u, v, t: clock };
  };

  const show = (index: number) => {
    if (index === to || !textures[index]) return;
    from = transitionStart >= 0 && uniforms.uProgress.value < .5 ? from : to;
    to = index;
    transitionStart = clock;
    spinSpeed += 9;
    ripple(.5, .12, 2.4);
  };

  const locate = (event: PointerEvent) => {
    const s = stage.getBoundingClientRect();
    pointer.x = (event.clientX - s.left) / s.width * 2 - 1;
    pointer.y = (event.clientY - s.top) / s.height * 2 - 1;
    // Pointer position inside the drawn photo window.
    pointer.u = (event.clientX - s.left - width / 2 - rect.x) / rect.w + .5;
    pointer.v = (-(event.clientY - s.top - height / 2) - rect.y) / rect.h + .5;
    pointer.over = pointer.u > -.05 && pointer.u < 1.05 && pointer.v > -.05 && pointer.v < 1.05 ? 1 : 0;
  };
  const move = (event: PointerEvent) => {
    locate(event);
    lastMove = clock;
    const far = Math.hypot(pointer.u - lastRipple.u, (pointer.v - lastRipple.v) * rect.h / rect.w) > .14;
    if (pointer.over && far && clock - lastRipple.t > .09) ripple(pointer.u, pointer.v, .55);
  };
  const press = (event: PointerEvent) => { locate(event); if (pointer.over) ripple(pointer.u, pointer.v, 1.8); };
  const leave = () => { pointer.x = 0; pointer.y = 0; pointer.over = 0; };
  stage.addEventListener("pointerdown", press);
  if (fine) { stage.addEventListener("pointermove", move); stage.addEventListener("pointerleave", leave); }

  const render = (now: number) => {
    frameId = 0;
    const dt = last < 0 ? 0 : clamp((now - last) / 1000, 0, .05);
    last = now;
    const t = now / 1000;
    clock = t;
    const s = stage.getBoundingClientRect();
    const f = frame.getBoundingClientRect();
    if (s.width !== width || s.height !== height) {
      width = s.width;
      height = s.height;
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.position.z = height / 2 / Math.tan(fov * Math.PI / 360);
      camera.updateProjectionMatrix();
    }
    if (introStart === -1 && root.dataset.intro === undefined && root.dataset.curtain !== "covered") introStart = t;
    const since = introStart < 0 ? 0 : t - introStart;
    const appear = introStart < 0 ? 0 : easeInOut(clamp(since / 1));
    const life = introStart < 0 ? 0 : easeInOut(clamp((since - .9) / 1.7));
    const drop = introStart < 0 ? 0 : clamp((since - 1.6) / 1.5);
    const scrollSpeed = (window.scrollY - lastScroll) / Math.max(dt, .001);
    lastScroll = window.scrollY;

    const follow = 1 - Math.exp(-dt * 6);
    eased.x += (pointer.x - eased.x) * follow;
    eased.y += (pointer.y - eased.y) * follow;
    eased.u += (pointer.u - eased.u) * follow;
    eased.v += (pointer.v - eased.v) * follow;
    eased.over += (pointer.over - eased.over) * (1 - Math.exp(-dt * 4));
    eased.shift += (clamp(Math.abs(scrollSpeed) / 2600) + (t - lastMove < .12 ? .25 : 0) - eased.shift) * (1 - Math.exp(-dt * 5));
    eased.exit += (heroScroll.exit - eased.exit) * (1 - Math.exp(-dt * 9));

    // Leaving the opening, the photo bursts into gold dust: while pinned on wide screens, or as it
    // scrolls away elsewhere.
    const burst = heroScroll.pinned ? clamp(eased.exit / .9) : clamp(-s.top / Math.max(1, s.height * .7));
    rect.x = f.left + f.width / 2 - (s.left + width / 2);
    rect.y = -(f.top + f.height / 2 - (s.top + height / 2));
    rect.w = f.width;
    rect.h = f.height;
    const pad = 28;

    photo.position.set(rect.x, rect.y, 0);
    photo.scale.set(rect.w + pad * 2, rect.h + pad * 2, 1);
    photo.rotation.set((1 - appear) * .35 - eased.y * .06, eased.x * .08, 0);
    let progress = 1;
    if (transitionStart >= 0) {
      progress = clamp((t - transitionStart) / 1.2);
      if (progress >= 1) { from = to; transitionStart = -1; }
    }
    const aspect = rect.w / Math.max(1, rect.h);
    const fromImage = textures[from].image as HTMLImageElement;
    uniforms.uFrom.value = textures[from];
    uniforms.uTo.value = textures[to];
    coverFit(fromImage, aspect, images[from].focusY, uniforms.uFromFit.value);
    coverFit(textures[to].image as HTMLImageElement, aspect, images[to].focusY, uniforms.uToFit.value);
    uniforms.uTexel.value.set(1 / Math.max(1, fromImage.width), 1 / Math.max(1, fromImage.height));
    uniforms.uProgress.value = transitionStart >= 0 ? easeInOut(progress) : 0;
    uniforms.uAppear.value = appear;
    uniforms.uLife.value = life;
    uniforms.uLight.value.set(-1.3 + clamp(since / 2.4) * 1.9 + eased.x * .4, .5 - eased.y * .4);
    uniforms.uTime.value = t;
    uniforms.uLine.value = appear * (1 - clamp(burst / .2));
    uniforms.uFade.value = 1 - clamp(burst / .05);
    dust.visible = burst > .001;
    dust.position.set(rect.x, rect.y, 0);
    dustUniforms.uBurst.value = burst;
    dustUniforms.uSize.value = rect.w / columns * 1.35;
    dustUniforms.uCamZ.value = camera.position.z;
    uniforms.uSize.value.set(rect.w + pad * 2, rect.h + pad * 2);
    uniforms.uFrame.value.set(rect.w, rect.h);
    uniforms.uMouse.value.set(eased.u, eased.v);
    uniforms.uHover.value = eased.over;
    uniforms.uShift.value = eased.shift;

    // Anklet: drops in at the foot of the arch, follows the pointer and flies at the camera on exit.
    const narrow = width < 700;
    const radius = narrow ? clamp(f.width * .12, 36, 60) : clamp(f.width * .16, 60, 100);
    const footX = rect.x + (narrow ? 1 : -1) * (rect.w / 2 - radius * .75);
    const footY = rect.y - rect.h / 2 + radius * .5;
    const away = clamp(burst * 1.4);
    spinSpeed += (.45 - spinSpeed) * (1 - Math.exp(-dt * 1.6)) + Math.abs(scrollSpeed) * .0004;
    spinAngle += spinSpeed * dt;
    anklet.spin.rotation.y = spinAngle;
    const fall = 1 - easeOutBack(drop);
    anklet.tilt.position.set(footX - away * width * .25, footY + fall * 520 + away * height * 1.4, radius * 1.5 + fall * 260 + away * 500);
    anklet.tilt.rotation.set(.3 + eased.y * .35 + away * 1.2, 0, (narrow ? -.22 : .22) + eased.x * .3 - away * .8);
    anklet.tilt.scale.setScalar(radius * (drop <= 0 ? .001 : 1));
    anklet.ring(t, clamp((spinSpeed - .45) / 6 + eased.shift * .6 + (1 - drop) * .8));

    renderer.render(scene, camera);
    if (!shown && introStart !== -1) { shown = true; stage.dataset.webgl = "on"; }
    if (visible && !document.hidden) frameId = requestAnimationFrame(render);
  };
  const wake = () => { if (!frameId && visible && !document.hidden) { last = -1; frameId = requestAnimationFrame(render); } };
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
  observer.observe(stage);
  document.addEventListener("visibilitychange", wake);
  wake();

  const cleanup = () => {
    cancelAnimationFrame(frameId);
    observer.disconnect();
    document.removeEventListener("visibilitychange", wake);
    stage.removeEventListener("pointerdown", press);
    stage.removeEventListener("pointermove", move);
    stage.removeEventListener("pointerleave", leave);
    scene.traverse((object) => {
      const mesh = object as InstanceType<Three["Mesh"]>;
      mesh.geometry?.dispose();
      const material = mesh.material as InstanceType<Three["Material"]> | InstanceType<Three["Material"]>[] | undefined;
      (Array.isArray(material) ? material : material ? [material] : []).forEach((item) => item.dispose());
    });
    textures.forEach((texture) => texture.dispose());
    environment.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
  return { show, cleanup };
}

/**
 * The opening photo drawn with WebGL in a temple arch, plus a 3D ghungroo. The real photo stays in
 * the page for screen readers, layout and as the fallback; it is only hidden while WebGL shows it.
 */
export function HeroWebGL({ images, active }: { images: HeroImage[]; active: number }) {
  const holderRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  const controls = useRef<Controls | null>(null);
  const sources = JSON.stringify(images);

  useEffect(() => {
    activeRef.current = active;
    controls.current?.show(active);
  }, [active]);

  useLayoutEffect(() => {
    // Found through the DOM: the parent's refs are not attached yet when this layout effect runs.
    const holder = holderRef.current;
    const stage = holder?.closest<HTMLElement>(".discipline-stage");
    const frame = stage?.querySelector<HTMLElement>(".discipline-photo-frame");
    const list = JSON.parse(sources) as HeroImage[];
    if (!stage || !frame || !holder || !list.length) return;
    let stop: (() => void) | undefined;
    const begin = () => {
      stop?.();
      stop = undefined;
      delete stage.dataset.webgl;
      if (!webglHeroEnabled()) return;
      stage.dataset.webgl = "loading";
      let cancelled = false;
      let dispose: (() => void) | undefined;
      // If loading is slow, show the plain photo; WebGL takes over without replaying the opening.
      const slow = window.setTimeout(() => { if (stage.dataset.webgl === "loading") stage.dataset.webgl = "fallback"; }, 2500);
      stop = () => { cancelled = true; window.clearTimeout(slow); if (dispose) { controls.current = null; dispose(); } };
      Promise.all([import("three"), import("three/addons/environments/RoomEnvironment.js")])
        .then(([THREE, environments]) => createScene(THREE, environments.RoomEnvironment, stage, frame, holder, list, activeRef))
        .then((scene) => {
          // Only the latest start gets the controls; a start cancelled while loading is discarded.
          if (cancelled) { scene.cleanup(); return; }
          dispose = scene.cleanup;
          controls.current = scene;
          scene.show(activeRef.current);
        })
        .catch((error: unknown) => { console.warn("The 3D opening could not start, so the plain photo is shown.", error); markWebGLFailed(); if (!cancelled) delete stage.dataset.webgl; });
    };
    begin();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.addEventListener("change", begin);
    window.addEventListener(MOTION_CHANGE_EVENT, begin);
    return () => {
      stop?.();
      delete stage.dataset.webgl;
      reduced.removeEventListener("change", begin);
      window.removeEventListener(MOTION_CHANGE_EVENT, begin);
    };
  }, [sources]);

  return <div ref={holderRef} className="hero-webgl" aria-hidden="true" />;
}
