"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { MOTION_CHANGE_EVENT, markWebGLFailed, webglHeroEnabled } from "../motion";

export type HeroImage = { src: string; focusY: number };
type Three = typeof import("three");
type Controls = { show: (index: number) => void };

/* The photo plane bends toward the pointer, and waves and tips back as the opening scrolls away. */
const VERTEX = /* glsl */ `
uniform vec2 uMouse;
uniform float uHover;
uniform float uCurl;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec3 p = position;
  float d = distance(uv, uMouse);
  p.z += exp(-d * d * 16.0) * uHover * 28.0;
  p.z += sin(uv.y * 3.14159) * uCurl * 140.0 + sin(uv.x * 5.0 + uCurl * 5.0) * uCurl * 36.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

/* Photos change through a noise dissolve with a burning gold edge; the pointer adds a lens pull and colour split. */
const FRAGMENT = /* glsl */ `
uniform sampler2D uFrom;
uniform sampler2D uTo;
uniform vec4 uFromFit;
uniform vec4 uToFit;
uniform float uProgress;
uniform float uReveal;
uniform float uTime;
uniform vec2 uMouse;
uniform float uHover;
uniform float uShift;
varying vec2 vUv;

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

vec3 sampleSplit(sampler2D tex, vec4 fit, vec2 uv, vec2 dir) {
  vec2 st = (uv - 0.5) * fit.xy + 0.5 + fit.zw;
  return vec3(texture2D(tex, st + dir).r, texture2D(tex, st).g, texture2D(tex, st - dir).b);
}

void main() {
  vec2 uv = vUv;
  vec2 toMouse = uv - uMouse;
  float pull = exp(-dot(toMouse, toMouse) * 12.0) * uHover;
  uv -= toMouse * pull * 0.09;

  float wave = sin(uProgress * 3.14159);
  vec2 warp = vec2(snoise(uv * 3.5 + 11.0), snoise(uv * 3.5 - 5.0)) * 0.05 * wave;
  vec2 dir = normalize(toMouse + 0.0001) * (uShift + pull * 0.6) * 0.012;

  float n = snoise(uv * 2.4 + uTime * 0.05) * 0.5 + 0.5;
  float edgeWidth = 0.09;
  float sweep = uProgress * (1.0 + 2.0 * edgeWidth) - edgeWidth;
  float keepFrom = smoothstep(sweep - edgeWidth, sweep + edgeWidth, n);
  vec3 colour = mix(sampleSplit(uTo, uToFit, uv - warp, dir), sampleSplit(uFrom, uFromFit, uv + warp, dir), keepFrom);
  float edge = pow(1.0 - abs(keepFrom * 2.0 - 1.0), 4.0) * wave;
  colour += vec3(1.0, 0.7, 0.3) * edge * 1.6;

  float revealSweep = uReveal * 1.3 - 0.15;
  float shown = smoothstep(revealSweep + 0.12, revealSweep - 0.12, 1.0 - (n * 0.6 + (1.0 - vUv.y) * 0.4));
  float revealEdge = pow(1.0 - abs(shown * 2.0 - 1.0), 4.0) * (1.0 - step(1.0, uReveal));
  colour += vec3(1.0, 0.72, 0.32) * revealEdge * 1.8;
  gl_FragColor = vec4(colour, clamp(shown + revealEdge, 0.0, 1.0));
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
  const velvet = new THREE.MeshPhysicalMaterial({ color: "#6a0d20", roughness: .82, sheen: 1, sheenColor: new THREE.Color("#ff9090"), sheenRoughness: .45, side: THREE.DoubleSide });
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

  const uniforms = {
    uFrom: { value: textures[0] }, uTo: { value: textures[0] },
    uFromFit: { value: new THREE.Vector4(1, 1, 0, 0) }, uToFit: { value: new THREE.Vector4(1, 1, 0, 0) },
    uProgress: { value: 0 }, uReveal: { value: 0 }, uTime: { value: 0 }, uCurl: { value: 0 },
    uMouse: { value: new THREE.Vector2(.5, .5) }, uHover: { value: 0 }, uShift: { value: 0 },
  };
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 48, 32), new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true }));
  const anklet = buildAnklet(THREE);
  scene.add(photo, anklet.tilt);

  const root = document.documentElement;
  const fine = window.matchMedia("(pointer: fine)").matches;
  const pointer = { x: 0, y: 0, u: .5, v: .5, over: 0 };
  const eased = { x: 0, y: 0, u: .5, v: .5, over: 0, shift: 0 };
  let from = activeRef.current ?? 0;
  let to = from;
  let transitionStart = -1;
  let introStart = stage.dataset.webgl === "fallback" ? -10 : -1;
  let spinSpeed = 0;
  let spinAngle = 0;
  let lastScroll = window.scrollY;
  let lastMove = -1;
  let width = 0;
  let height = 0;
  let frameId = 0;
  let visible = true;
  let last = -1;
  let shown = false;
  // All timing uses the render loop's clock (frame timestamps), never a second clock.
  let clock = 0;

  const show = (index: number) => {
    if (index === to || !textures[index]) return;
    from = transitionStart >= 0 && uniforms.uProgress.value < .5 ? from : to;
    to = index;
    transitionStart = clock;
    spinSpeed += 9;
  };

  const move = (event: PointerEvent) => {
    const s = stage.getBoundingClientRect();
    const f = frame.getBoundingClientRect();
    pointer.x = (event.clientX - s.left) / s.width * 2 - 1;
    pointer.y = (event.clientY - s.top) / s.height * 2 - 1;
    pointer.u = (event.clientX - f.left) / f.width;
    pointer.v = 1 - (event.clientY - f.top) / f.height;
    pointer.over = pointer.u > -.1 && pointer.u < 1.1 && pointer.v > -.1 && pointer.v < 1.1 ? 1 : 0;
    lastMove = clock;
  };
  const leave = () => { pointer.x = 0; pointer.y = 0; pointer.over = 0; };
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
    const reveal = introStart < 0 ? 0 : easeInOut(clamp((t - introStart) / 1.7));
    const drop = introStart < 0 ? 0 : clamp((t - introStart - .25) / 1.5);
    const leaving = clamp(-s.top / Math.max(1, s.height * .85));
    const scrollSpeed = (window.scrollY - lastScroll) / Math.max(dt, .001);
    lastScroll = window.scrollY;

    const follow = 1 - Math.exp(-dt * 6);
    eased.x += (pointer.x - eased.x) * follow;
    eased.y += (pointer.y - eased.y) * follow;
    eased.u += (pointer.u - eased.u) * follow;
    eased.v += (pointer.v - eased.v) * follow;
    eased.over += (pointer.over - eased.over) * (1 - Math.exp(-dt * 4));
    eased.shift += (clamp(Math.abs(scrollSpeed) / 2600) + (t - lastMove < .12 ? .25 : 0) - eased.shift) * (1 - Math.exp(-dt * 5));

    // Photo plane: matches the hidden photo frame, then tilts with the pointer and tips back on scroll.
    photo.position.set(f.left + f.width / 2 - (s.left + width / 2), -(f.top + f.height / 2 - (s.top + height / 2)), 0);
    photo.scale.set(f.width, f.height, 1);
    photo.rotation.set(-leaving * .8 + (1 - reveal) * .45 - eased.y * .07, eased.x * .1, 0);
    let progress = 1;
    if (transitionStart >= 0) {
      progress = clamp((t - transitionStart) / 1.2);
      if (progress >= 1) { from = to; transitionStart = -1; }
    }
    uniforms.uFrom.value = textures[from];
    uniforms.uTo.value = textures[to];
    coverFit(textures[from].image as HTMLImageElement, f.width / Math.max(1, f.height), images[from].focusY, uniforms.uFromFit.value);
    coverFit(textures[to].image as HTMLImageElement, f.width / Math.max(1, f.height), images[to].focusY, uniforms.uToFit.value);
    uniforms.uProgress.value = transitionStart >= 0 ? easeInOut(progress) : 0;
    uniforms.uReveal.value = reveal;
    uniforms.uTime.value = t;
    uniforms.uCurl.value = leaving;
    uniforms.uMouse.value.set(eased.u, eased.v);
    uniforms.uHover.value = eased.over;
    uniforms.uShift.value = eased.shift;

    // Anklet: drops in, hangs off the photo's corner, follows the pointer and flies at the camera on scroll.
    const narrow = width < 700;
    const radius = narrow ? clamp(f.width * .13, 38, 64) : clamp(f.width * .17, 60, 104);
    const cornerX = photo.position.x + f.width / 2 - radius * 1.25;
    const cornerY = photo.position.y + (narrow ? -f.height / 2 + radius * .15 : f.height / 2 + radius * .1);
    spinSpeed += (.45 - spinSpeed) * (1 - Math.exp(-dt * 1.6)) + Math.abs(scrollSpeed) * .0004;
    spinAngle += spinSpeed * dt;
    anklet.spin.rotation.y = spinAngle;
    const fall = 1 - easeOutBack(drop);
    anklet.tilt.position.set(cornerX - leaving * width * .18, cornerY + fall * 520 + leaving * height * .55, radius * 1.5 + fall * 260 + leaving * 650);
    anklet.tilt.rotation.set(.3 + eased.y * .35 + leaving * 1.2, 0, -.22 + eased.x * .3 - leaving * .8);
    anklet.tilt.scale.setScalar(radius * (introStart === -1 ? .001 : 1));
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
 * The opening photo drawn with WebGL, plus a 3D ghungroo. The real photo stays in the page for
 * screen readers, layout and as the fallback; it is only hidden while the WebGL version is shown.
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
