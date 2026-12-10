"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import type { ClassTiming, Program } from "../data";
import { classOptions } from "../class-options";
import { MOTION_CHANGE_EVENT, afterLoader, markWebGLFailed, scenes, webglHeroEnabled } from "../motion";
import { EnquiryLink } from "./enquiry-panel";

type Three = typeof import("three");
type Loaders = {
  GLTFLoader: typeof import("three/addons/loaders/GLTFLoader.js").GLTFLoader;
  RoomEnvironment: typeof import("three/addons/environments/RoomEnvironment.js").RoomEnvironment;
};
type Kind = "bells" | "plate" | "upright";

/* One object for each discipline: textured models made from generated photographs (see
   design-assets/SOURCE-CREDITS.md). A program without one shows its own photograph instead. */
const OBJECTS: Record<string, { model: string; still: string; caption: string; kind: Kind }> = {
  bharatanatyam: { model: "/academy/3d/ghungroo.glb", still: "/academy/3d/ghungroo.webp", caption: "Ghungroo, the dancer’s ankle bells", kind: "bells" },
  kuchipudi: { model: "/academy/3d/kuchipudi-plate.glb", still: "/academy/3d/kuchipudi-plate.webp", caption: "Brass plate and pot for Tarangam", kind: "plate" },
  sangeetham: { model: "/academy/3d/tanpura.glb", still: "/academy/3d/tanpura.webp", caption: "Tanpura, the drone behind the singer", kind: "upright" },
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));

async function createScene(THREE: Three, loaders: Loaders, holder: HTMLElement, section: HTMLElement, models: (string | null)[], kinds: Kind[]) {
  const scene = new THREE.Scene();
  const key = new THREE.DirectionalLight("#ffd9a0", 2.6); key.position.set(2, 3, 4);
  const rim = new THREE.DirectionalLight("#ff5a6a", 1.6); rim.position.set(-3, -1, -3);
  scene.add(key, rim);
  const camera = new THREE.PerspectiveCamera(32, 1, .01, 100);

  // Each model is centred and scaled so its longest side is 2 units; `size` keeps its proportions for fitting.
  const turns: ({ group: InstanceType<Three["Group"]>; size: InstanceType<Three["Vector3"]> } | null)[] = models.map(() => null);
  const loader = new loaders.GLTFLoader();
  const load = async (index: number) => {
    const url = models[index];
    if (!url) return;
    const gltf = await loader.loadAsync(url);
    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const unit = 2 / Math.max(size.x, size.y, size.z);
    model.position.sub(box.getCenter(new THREE.Vector3()));
    const holderGroup = new THREE.Group();
    holderGroup.scale.setScalar(unit);
    holderGroup.add(model);
    const group = new THREE.Group();
    group.add(holderGroup);
    group.visible = false;
    scene.add(group);
    turns[index] = { group, size: size.multiplyScalar(unit) };
  };
  // The first discipline's object is needed straight away; the others load behind it.
  const first = models.findIndex(Boolean);
  await load(first);
  let disposed = false;
  const canvas = document.createElement("canvas");
  holder.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.matchMedia("(pointer: coarse)").matches ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new loaders.RoomEnvironment(), .04).texture;
  scene.environment = environment;
  void (async () => { for (let index = first + 1; index < models.length && !disposed; index++) await load(index).catch((error: unknown) => console.warn("A discipline model could not load.", error)); })();

  const fine = window.matchMedia("(pointer: fine)").matches;
  const pointer = { x: 0, eased: 0 };
  const move = (event: PointerEvent) => { pointer.x = event.clientX / window.innerWidth - .5; };
  if (fine) window.addEventListener("pointermove", move);
  let width = 0, height = 0, frame = 0, visible = true, shown = false;
  let viewW = 1, viewH = 1;
  const render = (now: number) => {
    frame = 0;
    const t = now / 1000;
    if (holder.clientWidth !== width || holder.clientHeight !== height) {
      width = holder.clientWidth; height = holder.clientHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.position.set(0, 0, camera.aspect < 1 ? 6 : 4.2);
      camera.updateProjectionMatrix();
      viewH = 2 * camera.position.z * Math.tan(camera.fov * Math.PI / 360);
      viewW = viewH * camera.aspect;
    }
    pointer.eased += (pointer.x - pointer.eased) * .06;
    const wide = width >= 900;
    const at = scenes.chapters * models.length;
    let lit = 0;
    turns.forEach((turn, index) => {
      if (!turn) return;
      const local = at - index;
      // It drops in from above (the first one while the section scrolls into view), swings to rest,
      // then falls away below the screen as the next discipline's object drops in. (It used to shrink
      // into the distance, which left a small object alone in an empty scene between disciplines.)
      const arrive = index === 0 ? scenes.enter : clamp((local + .08) / .3);
      const depart = index === models.length - 1 ? 0 : clamp((local - .84) / .16);
      turn.group.visible = arrive > 0 && depart < 1;
      if (!turn.group.visible) return;
      const show = 1 - Math.pow(1 - arrive, 3);
      const fall = depart * depart;
      lit = Math.max(lit, show * (1 - fall));
      const swing = (1 - arrive) * Math.sin(arrive * 10) * .5;
      const sway = Math.sin(clamp(local) * Math.PI * 2) * .5 * show;
      const kind = kinds[index];
      if (kind === "plate") turn.group.rotation.set(.55 + Math.sin(t * .6) * .04, t * .35 + local * 1.6 + pointer.eased * .4, swing * .6);
      else if (kind === "upright") turn.group.rotation.set(.04, -.35 + sway * 1.1 + Math.sin(t * .5) * .1 + pointer.eased * .5, Math.sin(t * .8) * .03 + swing * .5);
      else turn.group.rotation.set(.3 + Math.sin(t * .6) * .05 - clamp(local) * .2, -1.05 + show * .58 + sway + pointer.eased * .4, Math.sin(t * .8) * .04 + swing);
      // Fit it in its place: to the right of the copy on wide screens, between the heading and the copy on phones.
      const availW = viewW * (wide ? .36 : .84), availH = viewH * (wide ? .6 : .32);
      const tall = kind === "plate" ? 1.55 : turn.size.y;
      const fit = Math.min(availW / Math.max(turn.size.x, turn.size.z, .4), availH / Math.max(tall, .4));
      turn.group.scale.setScalar(fit * (.62 + .38 * show) * (1 - .2 * fall));
      turn.group.rotation.y += fall * 1.2;
      const baseX = wide ? viewW * .2 : 0, baseY = wide ? -viewH * .02 : viewH * .19;
      turn.group.position.set(baseX, baseY + Math.sin(t * 1.1) * .04 * show + (1 - show) * viewH * .9 - fall * viewH, -fall * .5);
    });
    key.intensity = 2.6 * (.25 + .75 * lit);
    rim.intensity = 1.6 * lit;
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
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    document.removeEventListener("visibilitychange", wake);
    window.removeEventListener("pointermove", move);
    scene.traverse((object) => {
      const mesh = object as InstanceType<Three["Mesh"]>;
      mesh.geometry?.dispose();
      const material = mesh.material as InstanceType<Three["MeshStandardMaterial"]> | InstanceType<Three["MeshStandardMaterial"]>[] | undefined;
      (Array.isArray(material) ? material : material ? [material] : []).forEach((item) => {
        [item.map, item.normalMap, item.roughnessMap, item.metalnessMap].forEach((texture) => texture?.dispose());
        item.dispose();
      });
    });
    environment.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
}

/**
 * What students learn: one chapter per discipline, each with its own object (ghungroo, the brass
 * Tarangam plate, the tanpura), what students learn and its class times. site-motion.tsx pins the
 * section, writes its progress to `scenes.chapters` (and the approach to `scenes.enter`), and moves
 * the copy; the objects are drawn in WebGL. With reduced motion, Pause animations or no WebGL, the
 * objects are photographs, and without the pinned scene the chapters simply follow one another.
 */
export function DisciplineChapters({ programs, schedules, title }: { programs: Program[]; schedules: ClassTiming[]; title: string }) {
  const holderRef = useRef<HTMLDivElement>(null);
  const models = programs.map((program) => OBJECTS[program.slug]?.model ?? "").join("\n");
  const kinds = programs.map((program) => OBJECTS[program.slug]?.kind ?? "bells").join("\n");
  useLayoutEffect(() => {
    const holder = holderRef.current;
    const section = holder?.closest<HTMLElement>(".chapters");
    if (!holder || !section || !models.replace(/\n/g, "")) return;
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
        Promise.all([import("three"), import("three/addons/loaders/GLTFLoader.js"), import("three/addons/environments/RoomEnvironment.js")])
          .then(([THREE, gltf, room]) => createScene(THREE, { GLTFLoader: gltf.GLTFLoader, RoomEnvironment: room.RoomEnvironment }, holder, section, models.split("\n").map((url) => url || null), kinds.split("\n") as Kind[]))
          .then((cleanup) => { if (cancelled) cleanup(); else dispose = cleanup; })
          .catch((error: unknown) => { console.warn("The 3D objects could not start, so their photographs are shown.", error); markWebGLFailed(); if (!cancelled) delete section.dataset.gl; });
      });
    };
    begin();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.addEventListener("change", begin);
    window.addEventListener(MOTION_CHANGE_EVENT, begin);
    return () => { stop?.(); delete section.dataset.gl; reduced.removeEventListener("change", begin); window.removeEventListener(MOTION_CHANGE_EVENT, begin); };
  }, [models, kinds]);

  return <section className="chapters" id="what-we-teach" aria-labelledby="chapters-title">
    <div className="chapters-pin">
      <div className="chapters-glow" aria-hidden="true" />
      <div className="chapters-gl" ref={holderRef} aria-hidden="true" />
      <h2 className="chapters-title" id="chapters-title">{title}</h2>
      {programs.map((program, index) => {
        const object = OBJECTS[program.slug];
        const count = classOptions(program, schedules).length;
        return <article className="chapter" id={`learn-${program.slug}`} key={program.id} aria-labelledby={`chapter-${program.id}`} data-model={object ? "" : undefined}>
          <p className="chapter-word" aria-hidden="true">{program.name}</p>
          <figure className={object ? "chapter-object" : "chapter-object is-photo"}>
            <div><Image src={object?.still ?? program.image} alt={object ? "" : `${program.name} at Sri Vari Padalu Academy`} fill sizes="(max-width: 900px) 70vw, 36vw" style={{ objectFit: object ? "contain" : "cover" }} unoptimized /></div>
            {object && <figcaption>{object.caption}</figcaption>}
          </figure>
          <div className="chapter-copy">
            <p className="chapter-eyebrow"><span>{String(index + 1).padStart(2, "0")}</span>{program.eyebrow}</p>
            <h3 id={`chapter-${program.id}`}><Link href={`/programs#${program.slug}`}>{program.name}</Link></h3>
            <p className="chapter-text">{program.description}</p>
            {program.highlights.length > 0 && <ul className="chapter-points">{program.highlights.slice(0, 4).map((item) => <li key={item}>{item}</li>)}</ul>}
            <div className="chapter-actions">
              <EnquiryLink className="button-link" programSlug={program.slug}>{count ? `See ${count} class ${count === 1 ? "time" : "times"}` : "Ask about class times"}<ArrowRight aria-hidden="true" /></EnquiryLink>
            </div>
          </div>
        </article>;
      })}
      <ol className="chapter-steps" aria-label="Disciplines">{programs.map((program, index) => <li key={program.id}><a href={`#learn-${program.slug}`}><i aria-hidden="true" /><span>{String(index + 1).padStart(2, "0")}</span>{program.name}</a></li>)}</ol>
    </div>
  </section>;
}
