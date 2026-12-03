"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import type { Program } from "../data";
import { MOTION_CHANGE_EVENT, markWebGLFailed, scenes, webglHeroEnabled } from "../motion";

type Three = typeof import("three");
const MODEL = "/academy/3d/ghungroo.glb";

async function createScene(THREE: Three, loaders: { GLTFLoader: typeof import("three/addons/loaders/GLTFLoader.js").GLTFLoader; RoomEnvironment: typeof import("three/addons/environments/RoomEnvironment.js").RoomEnvironment }, holder: HTMLElement, section: HTMLElement) {
  const gltf = await new loaders.GLTFLoader().loadAsync(MODEL);
  const canvas = document.createElement("canvas");
  holder.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.matchMedia("(pointer: coarse)").matches ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new loaders.RoomEnvironment(), .04).texture;

  const scene = new THREE.Scene();
  scene.environment = environment;
  const key = new THREE.DirectionalLight("#ffd9a0", 2.6); key.position.set(2, 3, 4);
  const rim = new THREE.DirectionalLight("#ff5a6a", 1.6); rim.position.set(-3, -1, -3);
  scene.add(key, rim);
  const camera = new THREE.PerspectiveCamera(32, 1, .01, 100);
  const turn = new THREE.Group();
  const model = gltf.scene;
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  model.position.sub(box.getCenter(new THREE.Vector3()));
  model.scale.setScalar(2 / Math.max(size.x, size.y, size.z));
  turn.add(model);
  scene.add(turn);

  const fine = window.matchMedia("(pointer: fine)").matches;
  const pointer = { x: 0, eased: 0 };
  const move = (event: PointerEvent) => { pointer.x = event.clientX / window.innerWidth - .5; };
  if (fine) window.addEventListener("pointermove", move);
  let width = 0, height = 0, frame = 0, visible = true, shown = false;
  const render = (now: number) => {
    frame = 0;
    const t = now / 1000;
    const p = scenes.ghungroo;
    if (holder.clientWidth !== width || holder.clientHeight !== height) {
      width = holder.clientWidth; height = holder.clientHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.position.set(0, 0, camera.aspect < 1 ? 6 : 4.2);
      camera.updateProjectionMatrix();
    }
    pointer.eased += (pointer.x - pointer.eased) * .06;
    // It drops in from above the frame, swings to rest and lights up; the light fades in with it.
    const appear = Math.min(1, Math.max(0, p / .26));
    const show = 1 - Math.pow(1 - appear, 3);
    const swing = (1 - appear) * Math.sin(appear * 10) * .5;
    const leave = Math.min(1, Math.max(0, (p - .9) / .1));
    key.intensity = 2.6 * (.25 + .75 * show);
    rim.intensity = 1.6 * show;
    // The model's back was inferred from one photograph, so it sways around its front instead of spinning.
    turn.rotation.set(.3 + Math.sin(t * .6) * .05 - p * .2, -1.05 + show * .58 + Math.sin(p * Math.PI * 2) * .5 * show + pointer.eased * .4, Math.sin(t * .8) * .04 + swing);
    // Fit the ghungroo (about 2.2 units wide at full size) to the screen: smaller between the labels
    // on wide screens, and within the width of a phone.
    const wide = width >= 900;
    const across = 2 * camera.position.z * Math.tan(camera.fov * Math.PI / 360) * camera.aspect;
    turn.scale.setScalar((.6 + show * .5 - leave * .3) * Math.min(wide ? .72 : 1, across * .8 / 2.2));
    turn.position.set(0, Math.sin(t * 1.1) * .04 * show + (wide ? 0 : .5) + (1 - show) * 3.2, 0);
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
    scene.traverse((object) => {
      const mesh = object as InstanceType<Three["Mesh"]>;
      mesh.geometry?.dispose();
      const material = mesh.material as InstanceType<Three["Material"]> | InstanceType<Three["Material"]>[] | undefined;
      (Array.isArray(material) ? material : material ? [material] : []).forEach((item) => item.dispose());
    });
    environment.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
}

/**
 * After the opening, a 3D ghungroo drops into a pool of warm light and the disciplines are labelled
 * around it. site-motion.tsx pins the section and writes its progress to `scenes.ghungroo`. With
 * reduced motion, Pause animations or no WebGL, a still photograph of the ghungroo is shown instead.
 */
export function GhungrooStage({ programs }: { programs: Program[] }) {
  const holderRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const holder = holderRef.current;
    const section = holder?.closest<HTMLElement>(".ghungroo-stage");
    if (!holder || !section) return;
    let stop: (() => void) | undefined;
    const begin = () => {
      stop?.(); stop = undefined;
      delete section.dataset.gl;
      if (!webglHeroEnabled()) return;
      let cancelled = false;
      let dispose: (() => void) | undefined;
      stop = () => { cancelled = true; dispose?.(); };
      Promise.all([import("three"), import("three/addons/loaders/GLTFLoader.js"), import("three/addons/environments/RoomEnvironment.js")])
        .then(([THREE, gltf, room]) => createScene(THREE, { GLTFLoader: gltf.GLTFLoader, RoomEnvironment: room.RoomEnvironment }, holder, section))
        .then((cleanup) => { if (cancelled) cleanup(); else dispose = cleanup; })
        .catch((error: unknown) => { console.warn("The 3D ghungroo could not start, so its photograph is shown.", error); markWebGLFailed(); if (!cancelled) delete section.dataset.gl; });
    };
    begin();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.addEventListener("change", begin);
    window.addEventListener(MOTION_CHANGE_EVENT, begin);
    return () => { stop?.(); delete section.dataset.gl; reduced.removeEventListener("change", begin); window.removeEventListener(MOTION_CHANGE_EVENT, begin); };
  }, []);

  return <section className="ghungroo-stage" aria-label="What students learn">
    <div className="ghungroo-pin">
      <div className="ghungroo-glow" aria-hidden="true" />
      <div className="ghungroo-gl" ref={holderRef} aria-hidden="true" />
      <div className="ghungroo-still" aria-hidden="true"><Image src="/academy/3d/ghungroo.webp" alt="" fill sizes="(max-width: 900px) 80vw, 40vw" style={{ objectFit: "contain" }} unoptimized /></div>
      <ol className="ghungroo-specs">{programs.map((program, index) => <li key={program.id} className={index % 2 ? "is-right" : "is-left"}><small>{program.eyebrow}</small><b>{program.name}</b><p>{program.description}</p></li>)}</ol>
    </div>
  </section>;
}
