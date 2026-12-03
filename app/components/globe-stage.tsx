"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import type { GalleryImage } from "../data";
import { GLOBE_FLAT, MOTION_CHANGE_EVENT, afterLoader, markWebGLFailed, scenes, webglHeroEnabled } from "../motion";
import { PhotoPreview } from "./photo-preview";

type Three = typeof import("three");

/* Each tile is a curved patch of the sphere. The globe is already formed when the scene arrives; at
   the end each tile either takes its place in the flat wall (the first copy of each photograph) or
   shrinks away (the repeats that fill out the globe). */
const VERTEX = /* glsl */ `
attribute vec3 aSphere, aCenter; attribute vec2 aLocal, aCell; attribute float aPrimary;
uniform float uFlat, uSpin, uTilt, uRadius, uCell, uLift;
varying vec2 vUv, vCorner; varying float vShade, vHide;
vec3 turn(vec3 p) {
  float c = cos(uSpin), s = sin(uSpin);
  p = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
  float ct = cos(uTilt), st = sin(uTilt);
  return vec3(p.x, ct * p.y - st * p.z, st * p.y + ct * p.z);
}
void main() {
  vUv = uv; vCorner = aLocal / 0.92;
  vec3 p = turn(aSphere) * uRadius;
  float f = smoothstep(0.0, 1.0, uFlat);
  vec3 wall = vec3((aCell + aLocal) * uCell, 0.0);
  p = aPrimary > 0.5 ? mix(p, wall, f) : mix(p, turn(aCenter) * uRadius * (1.0 - 0.5 * f), f);
  vHide = aPrimary > 0.5 ? 0.0 : f;
  vShade = mix(0.45 + 0.55 * max(turn(aSphere).z, 0.0), 1.0, f);
  p.y += uLift;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const FRAGMENT = /* glsl */ `
uniform sampler2D uTex; varying vec2 vUv, vCorner; varying float vShade, vHide;
void main() {
  vec2 q = abs(vCorner) - 0.5 + 0.09;
  if (vHide > 0.92 || length(max(q, 0.0)) > 0.09) discard;
  vec3 c = texture2D(uTex, vUv).rgb * (gl_FrontFacing ? vShade : vShade * 0.35);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

/** Builds the tiles: latitude bands with fewer tiles near the poles, each a 4 x 4 curved patch. */
function buildTiles(THREE: Three, photos: number) {
  const atlas = Math.ceil(Math.sqrt(photos));
  const wallCols = Math.min(5, photos), wallRows = Math.ceil(photos / wallCols);
  const steps = [7, 11, 13, 3, 1].find((step) => { let a = step, b = photos; while (b) [a, b] = [b, a % b]; return a === 1; }) ?? 1;
  const bands = 9, top = 76 * Math.PI / 180, S = 4;
  const sphere: number[] = [], center: number[] = [], local: number[] = [], cell: number[] = [], primaries: number[] = [], uvs: number[] = [], index: number[] = [];
  const placed = new Set<number>();
  let tile = 0;
  for (let band = 0; band < bands; band++) {
    const lat0 = -top + 2 * top * band / bands, lat1 = -top + 2 * top * (band + 1) / bands, mid = (lat0 + lat1) / 2;
    const across = Math.max(6, Math.round(Math.cos(mid) * 22));
    for (let k = 0; k < across; k++, tile++) {
      const lon0 = (k / across) * Math.PI * 2 + band * .37, lon1 = ((k + 1) / across) * Math.PI * 2 + band * .37;
      const photo = (tile * steps) % photos;
      const primary = !placed.has(photo);
      placed.add(photo);
      const col = photo % atlas, row = Math.floor(photo / atlas);
      const wallX = primary ? (photo % wallCols) - (wallCols - 1) / 2 : 0, wallY = primary ? (wallRows - 1) / 2 - Math.floor(photo / wallCols) : 0;
      const cLat = mid, cLon = (lon0 + lon1) / 2;
      const base = sphere.length / 3;
      for (let j = 0; j <= S; j++) for (let i = 0; i <= S; i++) {
        const u = i / S, v = j / S;
        const lat = lat0 + (lat1 - lat0) * (.04 + .92 * v), lon = lon0 + (lon1 - lon0) * (.04 + .92 * u);
        sphere.push(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));
        center.push(Math.cos(cLat) * Math.sin(cLon), Math.sin(cLat), Math.cos(cLat) * Math.cos(cLon));
        local.push((u - .5) * .92, (v - .5) * .92);
        cell.push(wallX, wallY);
        primaries.push(primary ? 1 : 0);
        uvs.push((col + u) / atlas, 1 - (row + 1) / atlas + v / atlas);
      }
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
        const a = base + j * (S + 1) + i, b = a + 1, c = a + S + 2, d = a + S + 1;
        index.push(a, b, c, a, c, d);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(sphere, 3));
  geometry.setAttribute("aSphere", new THREE.Float32BufferAttribute(sphere, 3));
  geometry.setAttribute("aCenter", new THREE.Float32BufferAttribute(center, 3));
  geometry.setAttribute("aLocal", new THREE.Float32BufferAttribute(local, 2));
  geometry.setAttribute("aCell", new THREE.Float32BufferAttribute(cell, 2));
  geometry.setAttribute("aPrimary", new THREE.Float32BufferAttribute(primaries, 1));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  return { geometry, atlas, wallCols, wallRows };
}

/** Packs the photographs, centre-cropped to squares, into one texture. */
async function buildAtlas(sources: string[], atlas: number) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size * atlas;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No 2D canvas for the gallery globe.");
  context.fillStyle = "#22070d";
  context.fillRect(0, 0, canvas.width, canvas.height);
  await Promise.all(sources.map((src, index) => new Promise<void>((resolve) => {
    const image = new window.Image();
    image.decoding = "async";
    image.onload = () => {
      const side = Math.min(image.naturalWidth, image.naturalHeight);
      context.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 3, side, side, (index % atlas) * size, Math.floor(index / atlas) * size, size, size);
      resolve();
    };
    image.onerror = () => resolve();
    image.src = src;
  })));
  return canvas;
}

async function createScene(THREE: Three, holder: HTMLElement, section: HTMLElement, sources: string[]) {
  const { geometry, atlas, wallCols, wallRows } = buildTiles(THREE, sources.length);
  const texture = new THREE.CanvasTexture(await buildAtlas(sources, atlas));
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const canvas = document.createElement("canvas");
  holder.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.matchMedia("(pointer: coarse)").matches ? 1.5 : 2));
  const uniforms = {
    uTex: { value: texture }, uFlat: { value: 0 }, uSpin: { value: 0 }, uTilt: { value: .22 },
    uRadius: { value: 1 }, uCell: { value: .5 }, uLift: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide });
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(geometry, material);
  // The shader moves tiles far from the unit sphere the geometry describes, so never cull it.
  mesh.frustumCulled = false;
  scene.add(mesh);
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 50);
  camera.position.set(0, 0, 7);

  const fine = window.matchMedia("(pointer: fine)").matches;
  const pointer = { x: 0, y: 0, ex: 0, ey: 0 };
  const move = (event: PointerEvent) => { pointer.x = event.clientX / window.innerWidth - .5; pointer.y = event.clientY / window.innerHeight - .5; };
  if (fine) window.addEventListener("pointermove", move);
  const ramp = (value: number, a: number, b: number) => Math.min(1, Math.max(0, (value - a) / (b - a)));
  let width = 0, height = 0, frame = 0, visible = true, shown = false;
  const render = (now: number) => {
    frame = 0;
    if (holder.clientWidth !== width || holder.clientHeight !== height) {
      width = holder.clientWidth; height = holder.clientHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
      const viewH = 2 * camera.position.z * Math.tan(camera.fov * Math.PI / 360), viewW = viewH * camera.aspect;
      uniforms.uRadius.value = Math.min(viewH * .31, viewW * .42);
      uniforms.uCell.value = Math.min(viewW * .9 / wallCols, viewH * .6 / wallRows);
      uniforms.uLift.value = -viewH * (width < 900 ? .08 : .09);
      // The photographs' buttons sit exactly over the flat wall (see .globe[data-gl="on"] in home.css).
      const pixels = height / viewH;
      section.style.setProperty("--wall-cell", (uniforms.uCell.value * pixels).toFixed(1) + "px");
      section.style.setProperty("--wall-y", (height / 2 - uniforms.uLift.value * pixels).toFixed(1) + "px");
      section.style.setProperty("--wall-cols", String(wallCols));
    }
    const p = scenes.globe;
    pointer.ex += (pointer.x - pointer.ex) * .06; pointer.ey += (pointer.y - pointer.ey) * .06;
    uniforms.uFlat.value = ramp(p, GLOBE_FLAT.from, GLOBE_FLAT.to);
    if (uniforms.uFlat.value > .97) section.dataset.flat = ""; else delete section.dataset.flat;
    uniforms.uSpin.value = p * 5 + now / 1000 * .12 + pointer.ex * 1.2;
    uniforms.uTilt.value = .22 + pointer.ey * .5;
    renderer.render(scene, camera);
    if (!shown) { shown = true; section.dataset.gl = "on"; }
    if (visible && !document.hidden) frame = requestAnimationFrame(render);
  };
  const wake = () => { if (!frame && visible && !document.hidden) frame = requestAnimationFrame(render); };
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
  observer.observe(section);
  document.addEventListener("visibilitychange", wake);
  wake();
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    document.removeEventListener("visibilitychange", wake);
    window.removeEventListener("pointermove", move);
    delete section.dataset.flat;
    ["--wall-cell", "--wall-y", "--wall-cols"].forEach((name) => section.style.removeProperty(name));
    geometry.dispose(); material.dispose(); texture.dispose();
    renderer.dispose(); renderer.forceContextLoss();
    canvas.remove();
  };
}

/**
 * The gallery as a globe: the academy's performance photographs tile a turning globe, which then
 * unrolls into a flat wall. Once flat, each photograph opens in a preview. site-motion.tsx pins the
 * section and writes its progress to `scenes.globe`. Without WebGL the photographs move as flat
 * cards instead, and with reduced motion or Pause animations they are a plain grid.
 */
export function GlobeStage({ images, title, copy }: { images: GalleryImage[]; title: string; copy?: string }) {
  const holderRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const sources = images.map((image) => image.src).join("\n");
  useLayoutEffect(() => {
    const holder = holderRef.current;
    const section = holder?.closest<HTMLElement>(".globe");
    if (!holder || !section || !sources) return;
    let stop: (() => void) | undefined;
    const begin = () => {
      stop?.(); stop = undefined;
      delete section.dataset.gl;
      if (!webglHeroEnabled()) return;
      let cancelled = false;
      let dispose: (() => void) | undefined;
      stop = () => { cancelled = true; dispose?.(); };
      void afterLoader().then(() => {
        if (cancelled) return;
        import("three")
          .then((THREE) => createScene(THREE, holder, section, sources.split("\n")))
          .then((cleanup) => { if (cancelled) cleanup(); else dispose = cleanup; })
          .catch((error: unknown) => { console.warn("The gallery globe could not start in 3D, so flat cards are shown.", error); markWebGLFailed(); if (!cancelled) delete section.dataset.gl; });
      });
    };
    begin();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.addEventListener("change", begin);
    window.addEventListener(MOTION_CHANGE_EVENT, begin);
    return () => { stop?.(); delete section.dataset.gl; reduced.removeEventListener("change", begin); window.removeEventListener(MOTION_CHANGE_EVENT, begin); };
  }, [sources]);

  return <section className="globe" aria-labelledby="globe-title">
    <div className="globe-pin">
      <div className="globe-gl" ref={holderRef} aria-hidden="true" />
      <div className="globe-head section-shell">
        <h2 id="globe-title">{title}</h2>
        {copy && <p>{copy}</p>}
      </div>
      <div className="globe-world">{images.map((image, index) => <button type="button" className="globe-tile" key={image.id} onClick={() => setActive(index)} aria-label={`Open photograph: ${image.alt}`}>
        <Image src={image.src} alt="" width={240} height={240} unoptimized />
      </button>)}</div>
      <p className="globe-hint">Select a photograph to see it larger</p>
    </div>
    <PhotoPreview images={images} index={active} onIndex={setActive} label="Gallery photograph" />
  </section>;
}
