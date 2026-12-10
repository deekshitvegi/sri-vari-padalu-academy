"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { CURTAIN_LIFT_EVENT, GLOBE_FLAT, MOTION_CHANGE_EVENT, prefersReducedMotion, scenes } from "../motion";

type Engine = {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
  Lenis: typeof import("lenis").default;
};
type Vars = Parameters<Engine["gsap"]["from"]>[1];

let engine: Engine | undefined;
let loading: Promise<Engine> | undefined;

/** GSAP, ScrollTrigger and Lenis load after the page renders, so content never waits on them. */
function loadEngine() {
  loading ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("lenis")]).then(([core, scroll, smooth]) => {
    core.gsap.registerPlugin(scroll.ScrollTrigger);
    scroll.ScrollTrigger.config({ ignoreMobileResize: true });
    engine = { gsap: core.gsap, ScrollTrigger: scroll.ScrollTrigger, Lenis: smooth.default };
    return engine;
  });
  return loading;
}

const EASE = "expo.out";
/** Words rise out of their masks and flip up from below the line. */
const WORD_RISE: Vars = { yPercent: 118, rotateX: -80, opacity: 0, transformPerspective: 800, transformOrigin: "50% 100%", duration: 1.2, ease: EASE, stagger: .045 };
/** Letters of a display heading thrown about in 3D, and back in place. */
const SCATTERED: Vars = {
  x: "random(-280, 280)", y: "random(-200, 200)", z: "random(-900, 450)",
  rotateX: "random(-200, 200)", rotateY: "random(-200, 200)", rotateZ: "random(-90, 90)", opacity: 0, transformPerspective: 900,
};
const ASSEMBLED: Vars = { x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, rotateZ: 0, opacity: 1 };
const CARDS = [
  ".section-copy", ".home-class-schedule",
  ".program-detail-copy", ".faculty-profile > div:last-child", ".story-chapter-copy", ".steps-list > li", ".steps-action",
  ".option-grid article", ".faq-list > *", ".event-card", ".forms-list article", ".about-note > p", ".contact-card", ".social-card",
  ".watch-eyebrow", ".watch-copy", ".watch-now", ".watch-list > li", ".builder-block", ".gallery-filters", ".gallery-status",
  ".founder-chapter-body > p", ".founder-ledger > li", ".founder-family",
].join(", ");
const IMAGE_BOXES = ".schedule-visual, .program-detail-image, .faculty-profile-image, .story-chapter-image";

/** Builds every scroll scene for the current page and returns a function that removes them all. */
function build({ gsap, ScrollTrigger, Lenis }: Engine, main: HTMLElement, landOnHash: boolean) {
  const mm = gsap.matchMedia();
  let pendingHash = landOnHash;
  /** Where to scroll to show a discipline chapter inside the pinned scene (set while it is pinned). */
  let chapterTarget: ((target: Element) => number | null) | undefined;
  mm.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 900px)", fine: "(pointer: fine)" }, (context) => {
    const { motion, wide, fine } = context.conditions as { motion: boolean; wide: boolean; fine: boolean };
    if (!motion) return;
    const cleanups: (() => void)[] = [];
    const q = (selector: string, scope: Element | Document = main) => Array.from(scope.querySelectorAll<HTMLElement>(selector));
    const one = (selector: string, scope: Element | Document = main) => scope.querySelector<HTMLElement>(selector);
    const words = (scope: Element | null) => (scope ? q(".word-mask > .word", scope) : []);
    const footer = one(".site-footer", document);

    // Smooth wheel scrolling on mouse and trackpad. Dialogs and the menu keep native scrolling.
    let smooth: InstanceType<typeof Lenis> | undefined;
    if (fine) {
      const lenis = new Lenis({ lerp: .09, prevent: (node) => document.body.style.overflow === "hidden" || Boolean(node.closest("dialog, .site-header, [data-lenis-prevent]")) });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      smooth = lenis;
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      // A late Lenis timer would re-add its class after destroy; stopping first resets that state.
      cleanups.push(() => { gsap.ticker.remove(tick); gsap.ticker.lagSmoothing(500, 33); lenis.stop(); lenis.destroy(); });
    }

    const intro = gsap.timeline({ defaults: { ease: EASE }, delay: .05 });
    // Under the page curtain (first-visit loader or a page change) the opening waits for the lift.
    if (document.documentElement.dataset.curtain === "covered") {
      intro.pause();
      const play = () => { window.clearTimeout(fallback); gsap.delayedCall(.3, () => intro.play()); };
      const fallback = window.setTimeout(play, 5000);
      window.addEventListener(CURTAIN_LIFT_EVENT, play, { once: true });
      cleanups.push(() => { window.clearTimeout(fallback); window.removeEventListener(CURTAIN_LIFT_EVENT, play); });
    } else if (document.documentElement.dataset.curtain) intro.delay(.4);
    // Opening: black bars sweep off sideways, the name rises, the dancer steps up, then the copy.
    const stage = one(".discipline-stage");
    if (stage) {
      const bars = q(".stage-bars i", stage);
      // x as well as xPercent: if the CSS resting place (off to the left) is already showing, GSAP would
      // otherwise keep it as a pixel offset and every other bar would come to rest over the opening.
      gsap.set(bars, { x: 0, xPercent: 0 });
      intro.to(bars, { xPercent: (index: number) => (index % 2 ? 101 : -101), duration: 1.1, ease: "expo.inOut", stagger: { each: .04, from: "random" } }, 0)
        .from(q(".stage-word-line", stage), { yPercent: 110, opacity: 0, duration: 1.2, stagger: .1 }, .35)
        .from(q(".stage-stripe", stage), { scaleX: 0, transformOrigin: "0% 50%", duration: 1, stagger: .1 }, .4)
        .from(q(".stage-dancer", stage), { yPercent: 16, opacity: 0, scale: .92, duration: 1.4 }, .5);
      if (words(stage).length) intro.from(words(one("h1", stage)), WORD_RISE, .7);
      intro.from(q(".discipline-copy > :not(h1), .discipline-tabs a", stage), { y: 24, opacity: 0, duration: .9, stagger: .05 }, .9);

      // Scrolling away, the name spreads and fades, the dancer steps closer and the stripes slide out.
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: stage, start: "top top", end: "bottom top", scrub: true } })
        .to(q(".stage-word", stage), { scale: 1.2, yPercent: -25, letterSpacing: ".05em", opacity: .25 }, 0)
        .to(q(".discipline-visual", stage), { yPercent: 8, scale: 1.06 }, 0)
        .to(q(".stage-stripe", stage), { xPercent: (index: number) => (index ? -60 : 60) }, 0)
        .to(q(".discipline-copy, .discipline-tabs", stage), { autoAlpha: 0, y: -40 }, .3);

      // Letters, dancer and stripes drift apart with the pointer (CSS reads --px and --py).
      if (fine) {
        const drift = { x: 0, y: 0 };
        const apply = () => { stage.style.setProperty("--px", drift.x.toFixed(3)); stage.style.setProperty("--py", drift.y.toFixed(3)); };
        const toX = gsap.quickTo(drift, "x", { duration: .8, ease: "power3", onUpdate: apply });
        const toY = gsap.quickTo(drift, "y", { duration: .8, ease: "power3", onUpdate: apply });
        const move = (event: PointerEvent) => { toX(event.clientX / window.innerWidth - .5); toY(event.clientY / window.innerHeight - .5); };
        window.addEventListener("pointermove", move);
        cleanups.push(() => { window.removeEventListener("pointermove", move); stage.style.removeProperty("--px"); stage.style.removeProperty("--py"); });
      }
    }

    const pageHero = one(".page-hero");
    if (pageHero) {
      const image = one(".page-hero-image", pageHero);
      if (image) intro.fromTo(image, { scale: 1.45 }, { scale: 1.12, duration: 2.2 }, 0);
      if (words(pageHero).length) intro.from(words(one("h1", pageHero)), WORD_RISE, .2);
      intro.from(q(".page-hero-content > :not(h1)", pageHero), { y: 30, opacity: 0, duration: 1, stagger: .08 }, .5);
      // Wide screens: the page holds while the photo folds into a temple arch and the title lifts away.
      if (wide && image) {
        gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: pageHero, start: "top top", end: "+=60%", pin: true, scrub: .6, anticipatePin: 1 } })
          .fromTo(image, { clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)" }, { clipPath: "inset(16% 35% 0% 35% round 999px 999px 0px 0px)", ease: "power2.inOut", duration: 1 }, 0)
          .to(q(".page-hero-overlay", pageHero), { opacity: 0, duration: .5 }, .1)
          .to(q(".page-hero-content", pageHero), { yPercent: -30, opacity: 0, duration: .6 }, .25);
      } else {
        gsap.timeline({ scrollTrigger: { trigger: pageHero, start: 0, end: "bottom top", scrub: true } })
          .to(q(".page-hero-content", pageHero), { yPercent: -45, opacity: 0, ease: "none" }, 0);
      }
    }

    // The gopuram border slides sideways as the page moves past it.
    q(".temple-border", document).forEach((border) => gsap.fromTo(border, { "--border-shift": "0px" }, { "--border-shift": "-240px", ease: "none", scrollTrigger: { trigger: border, start: "top bottom", end: "bottom top", scrub: true } }));

    // Section headings flip up word by word as they arrive.
    [...q("h2"), ...(footer ? q("h2", footer) : [])]
      .filter((heading) => heading.querySelector(".word-mask") && !heading.closest("dialog"))
      .forEach((heading) => gsap.from(words(heading), { ...WORD_RISE, scrollTrigger: { trigger: heading, start: "top 90%", once: true } }));

    // Display headings assemble letter by letter out of a 3D scatter, and scatter again scrolling back.
    [...q("h2"), ...(footer ? q("h2", footer) : [])].filter((heading) => heading.querySelector(".char")).forEach((heading) => {
      gsap.fromTo(q(".char", heading), SCATTERED, {
        ...ASSEMBLED, ease: "power3.out", stagger: { each: .012, from: "random" },
        scrollTrigger: { trigger: heading, start: "top 98%", end: "clamp(top 50%)", scrub: .8 },
      });
    });

    // Fast scrolling splits display type into colour fringes that settle when scrolling stops.
    const root = document.documentElement;
    const fringe = { value: 0 };
    const setFringe = gsap.quickTo(fringe, "value", { duration: .35, ease: "power3", onUpdate: () => root.style.setProperty("--scroll-shift", fringe.value.toFixed(3)) });
    let settle = 0;
    root.dataset.scrollShift = "";
    ScrollTrigger.create({ onUpdate: (self) => {
      setFringe(gsap.utils.clamp(-1, 1, self.getVelocity() / -2600));
      window.clearTimeout(settle);
      settle = window.setTimeout(() => setFringe(0), 90);
    } });
    cleanups.push(() => { window.clearTimeout(settle); delete root.dataset.scrollShift; root.style.removeProperty("--scroll-shift"); });

    // Long statements light up one word at a time while scrolling through them.
    q("[data-highlight]").forEach((text) => gsap.fromTo(q(".word", text), { opacity: .14 }, { opacity: 1, ease: "none", stagger: .12, scrollTrigger: { trigger: text, start: "top 85%", end: "bottom 50%", scrub: .6 } }));

    // What students learn: the first object drops into a pool of light while the section scrolls into
    // view, then the section pins and each discipline takes over in turn: its object (drawn in WebGL
    // by discipline-chapters.tsx, or a photograph without it), its giant name, copy and class times.
    const chapters = one(".chapters");
    const chapterList = chapters ? q(".chapter", chapters) : [];
    if (chapters && chapterList.length) {
      const count = chapterList.length;
      const steps = q(".chapter-steps i", chapters);
      const stills = chapterList.map((chapter) => one(".chapter-object", chapter));
      chapters.dataset.live = wide ? "wide" : "narrow";
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: chapters, start: "top bottom", end: "top top", scrub: .6, onUpdate: (self) => { scenes.enter = self.progress; } } })
        .fromTo(q(".chapters-glow", chapters), { opacity: 0, scale: .6 }, { opacity: 1, scale: 1 }, 0)
        .fromTo(stills[0], { yPercent: -80, opacity: 0, rotate: -16, scale: .8 }, { yPercent: 0, opacity: 1, rotate: 5, scale: 1, ease: "power3.out" }, 0)
        .fromTo(q(".chapter-word", chapterList[0]), { xPercent: 16, opacity: 0 }, { xPercent: 6, opacity: 1 }, .2)
        .from(q(".chapter-copy > *", chapterList[0]), { y: 50, opacity: 0, stagger: .05, ease: "power2.out" }, .45);
      gsap.set(chapterList.slice(1), { autoAlpha: 0 });
      // The 3D objects follow the eased timeline rather than the raw scroll position, so on a fast
      // scroll an object never changes before its copy does (the timeline lasts one unit per chapter).
      const scene = gsap.timeline({ defaults: { ease: "none" }, onUpdate: () => { scenes.chapters = scene.progress(); }, scrollTrigger: { trigger: chapters, start: "top top", end: "+=" + count * 100 + "%", pin: true, scrub: .6, anticipatePin: 1 } });
      chapterList.forEach((chapter, index) => {
        if (index) {
          // One discipline's copy leaves just as the next arrives: they never overlap, and there is no
          // empty beat between them.
          scene.to(chapterList[index - 1], { autoAlpha: 0, y: -30, duration: .08 }, index - .16)
            .fromTo(chapter, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .12 }, index - .08)
            .fromTo(stills[index], { yPercent: -70, rotate: -14, scale: .85 }, { yPercent: 0, rotate: 5, scale: 1, duration: .2, ease: "power3.out" }, index - .06);
        }
        scene.fromTo(q(".chapter-word", chapter), { xPercent: 6 }, { xPercent: -6, duration: 1 }, index)
          .to(stills[index], { rotate: -4, duration: .6 }, index + .25);
        if (steps[index]) scene.fromTo(steps[index], { scaleX: 0 }, { scaleX: 1, duration: 1 }, index);
      });
      // The opening's discipline links and the step links move to that discipline's chapter.
      const reach = (index: number) => {
        const trigger = scene.scrollTrigger;
        return trigger ? trigger.start + (trigger.end - trigger.start) * Math.min(.98, (index + .3) / count) : null;
      };
      chapterTarget = (target) => { const index = chapterList.indexOf(target as HTMLElement); return index < 0 ? null : reach(index); };
      const jump = (event: MouseEvent) => {
        const link = (event.target as Element).closest?.<HTMLAnchorElement>("a[href^='#learn-']");
        if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const target = document.getElementById(link.hash.slice(1));
        const top = target ? chapterTarget?.(target) : null;
        if (top == null) return;
        event.preventDefault();
        history.replaceState(null, "", link.hash);
        if (smooth) smooth.scrollTo(top, { duration: 1.4 });
        else window.scrollTo({ top, behavior: "smooth" });
      };
      document.addEventListener("click", jump);
      cleanups.push(() => { document.removeEventListener("click", jump); chapterTarget = undefined; delete chapters.dataset.live; scenes.enter = 0; scenes.chapters = 0; });
    }

    // Procession: the academy's dancers stand in a line that walks toward the viewer while pinned.
    // The line stops with the last dancer at the front, so the scene never ends on an empty stage.
    const procession = one(".procession");
    const walkers = procession ? q(".walker", procession) : [];
    if (procession && walkers.length) {
      procession.dataset.live = "";
      const travel = (walkers.length - 1) * 1.05 + .15;
      const place = (progress: number) => {
        const W = window.innerWidth, H = window.innerHeight, narrow = W < 900;
        walkers.forEach((walker, index) => {
          const depth = index * 1.05 - progress * travel;
          const shown = depth > -1.2 && depth < 6;
          const scale = 1 / (1 + Math.max(-.6, depth) * .42);
          const x = W * (narrow ? .56 : .64) + depth * W * (narrow ? .05 : .07) + Math.min(0, depth) * W * .35;
          gsap.set(walker, { x, y: -depth * H * .03, xPercent: -50, scale, zIndex: 100 - Math.round(depth * 10), autoAlpha: shown ? Math.min(1, 1.4 - depth * .2) * Math.min(1, (depth + 1.2) * 2) : 0 });
        });
      };
      place(0);
      ScrollTrigger.create({ trigger: procession, start: "top top", end: "+=" + Math.round(travel * 34) + "%", pin: true, anticipatePin: 1, onUpdate: (self) => place(self.progress) });
      cleanups.push(() => { delete procession.dataset.live; });
    }

    // Gallery globe: the photographs tile a turning globe, which then lays flat as a wall.
    const globe = one(".globe");
    const globeTiles = globe ? q(".globe-tile", globe) : [];
    if (globe && globeTiles.length) {
      globe.dataset.live = "";
      const seeds = globeTiles.map((tile, index) => {
        const y = 1 - (index + .5) / globeTiles.length * 2, r = Math.sqrt(1 - y * y), phi = index * Math.PI * (3 - Math.sqrt(5));
        return { tile, lon: Math.atan2(Math.cos(phi) * r, Math.sin(phi) * r), lat: Math.asin(y) };
      });
      const ease = (value: number) => value * value * (3 - 2 * value);
      // When WebGL draws the globe (globe-stage.tsx) it reads the progress; otherwise the photos move as flat cards.
      const place = (progress: number) => {
        scenes.globe = progress;
        if (globe.dataset.gl === "on") return;
        const W = window.innerWidth, H = window.innerHeight, flat = ease(gsap.utils.clamp(0, 1, (progress - GLOBE_FLAT.from) / (GLOBE_FLAT.to - GLOBE_FLAT.from)));
        const R = Math.min(W, H) * (W < 900 ? .36 : .3), spin = progress * 4, size = R * .42;
        const columns = W < 600 ? 4 : 5, cell = Math.min(W * (W < 600 ? .2 : .15), H * .1, 130);
        const rows = Math.ceil(seeds.length / columns);
        if (flat > .97) globe.dataset.flat = ""; else delete globe.dataset.flat;
        seeds.forEach(({ tile, lon: base, lat }, index) => {
          const lon = base + spin;
          const gx = ((index % columns) - (columns - 1) / 2) * cell * 1.08, gy = (Math.floor(index / columns) - (rows - 1) / 2) * cell * 1.08;
          let x = Math.cos(lat) * Math.sin(lon) * R, y = -Math.sin(lat) * R, z = Math.cos(lat) * Math.cos(lon) * R;
          x += (gx - x) * flat; y += (gy - y) * flat; z -= z * flat;
          const side = size + (cell - size) * flat;
          tile.style.width = tile.style.height = side + "px";
          tile.style.transform = `translate3d(${(x - side / 2).toFixed(1)}px, ${(y - side / 2).toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${(lon * 180 / Math.PI * (1 - flat)).toFixed(1)}deg) rotateX(${(-lat * 180 / Math.PI * (1 - flat)).toFixed(1)}deg)`;
        });
      };
      place(0);
      ScrollTrigger.create({ trigger: globe, start: "top top", end: "+=180%", pin: true, anticipatePin: 1, onUpdate: (self) => place(self.progress) });
      cleanups.push(() => { delete globe.dataset.live; delete globe.dataset.flat; scenes.globe = 0; globeTiles.forEach((tile) => { tile.style.removeProperty("transform"); tile.style.removeProperty("width"); tile.style.removeProperty("height"); }); });
    }

    // The founder: her arch opens from the floor like a lit doorway and the light behind her swells; her
    // words follow, and the figures count up once. On the home page this happens as the section scrolls
    // in; her own page (.founder-intro) opens with it, her name assembling letter by letter. The count is
    // drawn by CSS from --count (home.css), so the numbers React rendered are never rewritten.
    const founderSection = one(".founder");
    if (founderSection) {
      const arch = one(".founder-arch", founderSection);
      const portrait = arch ? q("img", arch) : [];
      const halo = q(".founder-halo", founderSection);
      const closed = { clipPath: "inset(100% 0% 0% 0% round 999px 999px 20px 20px)" };
      const open = { clipPath: "inset(0% 0% 0% 0% round 999px 999px 20px 20px)" };
      const opening = founderSection.classList.contains("founder-intro");
      if (opening) {
        intro.fromTo(q("h1 .char", founderSection), SCATTERED, { ...ASSEMBLED, duration: 1.6, ease: "power3.out", stagger: { each: .02, from: "random" } }, .1)
          .fromTo(arch, closed, { ...open, duration: 1.6, ease: "expo.inOut" }, .2)
          .fromTo(portrait, { scale: 1.3 }, { scale: 1, duration: 2.4 }, .2)
          .fromTo(halo, { opacity: 0, scale: .5 }, { opacity: 1, scale: 1, duration: 1.8 }, .6)
          .from(q(".founder-kicker, .founder-role, .founder-quote, .founder-summary, .founder-figures", founderSection), { y: 40, opacity: 0, duration: 1, stagger: .1 }, .9);
      } else {
        gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: founderSection, start: "top 85%", end: "center 60%", scrub: .6 } })
          .fromTo(arch, closed, { ...open, ease: "power2.out" }, 0)
          .fromTo(portrait, { scale: 1.3 }, { scale: 1 }, 0)
          .fromTo(halo, { opacity: 0, scale: .5 }, { opacity: 1, scale: 1 }, .1);
        gsap.from(q(".founder-role, .founder-quote, .founder-summary, .founder-figures, .founder-link", founderSection), { y: 40, opacity: 0, duration: 1, stagger: .1, ease: EASE, scrollTrigger: { trigger: founderSection, start: "top 45%", once: true } });
      }
      q("dd[data-count]", founderSection).forEach((figure) => {
        const counter = { value: 0 };
        const show = () => figure.style.setProperty("--count", String(Math.round(counter.value)));
        // Until it starts, the figure shows its real number; it counts from 0 as it comes into view.
        const count: Vars = { value: Number(figure.dataset.count), duration: 1.6, ease: "power2.out", onStart: () => { show(); figure.dataset.counting = ""; }, onUpdate: show, onComplete: () => { delete figure.dataset.counting; } };
        if (opening) intro.to(counter, count, 1.3);
        else gsap.to(counter, { ...count, scrollTrigger: { trigger: figure, start: "top bottom", once: true } });
        cleanups.push(() => { delete figure.dataset.counting; figure.style.removeProperty("--count"); });
      });
    }

    // Homepage teachers: a deck of arched portraits. Scrolling swings each card away, the next one
    // settles to the front and the teacher's details and large number change with it.
    const teachers = one(".teachers");
    const teacherList = teachers ? q(".teacher", teachers) : [];
    if (teachers && teacherList.length > 1) {
      const count = teacherList.length;
      const cards = teacherList.map((teacher) => one(".teacher-photo", teacher)!);
      const copies = teacherList.map((teacher) => one(".teacher-copy", teacher)!);
      const numbers = teacherList.map((teacher) => one(".teacher-number", teacher)!);
      teachers.dataset.live = "";
      // Cards leave on the side the deck sits nearer, far enough to clear the screen (measured on each refresh).
      const deck = cards[0];
      const away = deck.offsetLeft + deck.offsetWidth / 2 > window.innerWidth * .6 ? 1 : -1;
      const offscreen = () => (away > 0 ? window.innerWidth - deck.offsetLeft + deck.offsetWidth * .5 : -(deck.offsetLeft + deck.offsetWidth * 1.5));
      const rest = (depth: number): Vars => ({ xPercent: depth * 7 * -away, yPercent: depth * -3, rotation: depth ? (depth % 2 ? -6 : 5) : 0, scale: 1 - depth * .07, filter: `brightness(${1 - depth * .18})` });
      cards.forEach((card, index) => gsap.set(card, { zIndex: count - index, transformOrigin: "50% 100%", ...rest(index) }));
      gsap.set([...copies.slice(1), ...numbers.slice(1)], { autoAlpha: 0 });
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: teachers, start: "top bottom", end: "top top", scrub: .6 } })
        .from(cards, { yPercent: 40, rotation: (index) => (index % 2 ? 14 : -12), opacity: 0, stagger: .12, ease: "power3.out" }, 0)
        .from(numbers[0], { yPercent: 30, opacity: 0 }, .2)
        .from(q(":scope > *", copies[0]), { y: 50, opacity: 0, stagger: .06, ease: "power2.out" }, .35);
      // Each teacher gets one unit of scroll: a pause to read, then the swap to the next teacher.
      const scene = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: teachers, start: "top top", end: "+=" + Math.round((count - .5) * 90) + "%", pin: true, scrub: .6, anticipatePin: 1, invalidateOnRefresh: true } });
      for (let index = 0; index < count - 1; index++) {
        const swap = index + .4;
        scene
          .to(cards[index], { x: offscreen, yPercent: -14, rotation: 28 * away, duration: .45, ease: "power2.in" }, swap)
          .to([copies[index], numbers[index]], { autoAlpha: 0, y: -30, duration: .2 }, swap + .02)
          .fromTo([copies[index + 1], numbers[index + 1]], { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: .25, ease: "power2.out" }, swap + .3);
        cards.slice(index + 1).forEach((card, depth) => scene.to(card, { ...rest(depth), duration: .35, ease: "power2.out" }, swap + .25));
      }
      scene.to({}, { duration: .5 }, count - 1);
      cleanups.push(() => { delete teachers.dataset.live; });
    }

    // The video screen tilts up and grows into place, like a screen being raised.
    q(".watch-screen").forEach((screen) => gsap.fromTo(screen, { scale: .8, rotateX: 22, opacity: .2, transformPerspective: 1400, transformOrigin: "50% 100%" }, { scale: 1, rotateX: 0, opacity: 1, ease: "power2.out", scrollTrigger: { trigger: screen, start: "top 96%", end: "top 45%", scrub: 1 } }));

    // Photos wipe open sideways, then drift inside their frames while scrolling.
    q(IMAGE_BOXES).forEach((box, index) => {
      gsap.fromTo(box, { clipPath: index % 2 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut", clearProps: "clip-path", scrollTrigger: { trigger: box, start: "top 85%", once: true } });
      const image = one("img", box);
      if (image) gsap.fromTo(image, { scale: 1.3, yPercent: -7 }, { scale: 1.16, yPercent: 7, ease: "none", scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: true } });
    });
    q(".about-image-break").forEach((band) => {
      gsap.fromTo(band, { clipPath: "inset(12% 10% 12% 10%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out", scrollTrigger: { trigger: band, start: "top 95%", end: "top 30%", scrub: 1 } });
      const image = one("img", band);
      if (image) gsap.fromTo(image, { yPercent: -8, scale: 1.3 }, { yPercent: 8, scale: 1.2, ease: "none", scrollTrigger: { trigger: band, start: "top bottom", end: "bottom top", scrub: true } });
      const label = one(".image-break-label", band);
      if (label) gsap.from(label, { x: -60, opacity: 0, duration: 1, ease: EASE, scrollTrigger: { trigger: band, start: "top 60%", once: true } });
    });

    // The closing panel swings up from below like a lid.
    q(".cta-glow").forEach((panel) => gsap.from(panel, { rotateX: 28, scale: .84, yPercent: 24, opacity: 0, transformPerspective: 1400, transformOrigin: "50% 100%", ease: "power2.out", scrollTrigger: { trigger: panel, start: "top 100%", end: "top 55%", scrub: 1 } }));

    // Cards and copy rise and untilt in batches.
    const cards = [...q(CARDS), ...(footer ? q(".footer-action, .footer-grid > div, .footer-bottom", footer) : [])];
    const tiles = q(".gallery-tile");
    const reveal = (targets: HTMLElement[], hidden: Vars, start: string) => {
      if (!targets.length) return;
      gsap.set(targets, hidden);
      ScrollTrigger.batch(targets, { start, once: true, onEnter: (batch) => gsap.to(batch, { opacity: 1, x: 0, y: 0, z: 0, rotateX: 0, duration: 1.15, ease: EASE, stagger: .08, overwrite: true, clearProps: "transform,opacity" }) });
    };
    reveal(cards, { opacity: 0, y: 64, rotateX: -24, transformPerspective: 1000, transformOrigin: "50% 0%" }, "top 92%");
    reveal(tiles, { opacity: 0, y: 120, z: -140, rotateX: -42, transformPerspective: 1100, transformOrigin: "50% 0%" }, "top 96%");

    // Fast scrolling bends photo cards; they spring straight when scrolling stops.
    const benders = fine ? q(".gallery-tile, .story-chapter-image, .event-card") : [];
    if (benders.length) {
      const bend = gsap.quickSetter(benders, "skewY", "deg");
      const clamp = gsap.utils.clamp(-5, 5);
      const proxy = { skew: 0 };
      ScrollTrigger.create({ onUpdate: (self) => {
        const skew = clamp(self.getVelocity() / -320);
        if (Math.abs(skew) <= Math.abs(proxy.skew)) return;
        proxy.skew = skew;
        gsap.to(proxy, { skew: 0, duration: .9, ease: "power3", overwrite: true, onUpdate: () => bend(proxy.skew) });
      } });
    }

    // Layout changes (filters, opened answers, late images) move trigger points, so measure again.
    let height = main.offsetHeight;
    let timer = 0;
    const resize = new ResizeObserver(() => {
      if (Math.abs(main.offsetHeight - height) < 2) return;
      height = main.offsetHeight;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 180);
    });
    resize.observe(main);
    void document.fonts?.ready.then(() => ScrollTrigger.refresh());
    cleanups.push(() => { resize.disconnect(); window.clearTimeout(timer); });

    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    // Refreshing restores the old scroll position and pinning adds height above later sections,
    // so a page opened from a link such as /programs#kuchipudi is moved to its target again.
    const target = pendingHash && location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    pendingHash = false;
    if (target) {
      const land = () => {
        const top = chapterTarget?.(target);
        if (top != null) window.scrollTo({ top, behavior: "instant" }); else target.scrollIntoView({ block: "start", behavior: "instant" });
        ScrollTrigger.update();
        return scrollY;
      };
      let landed = land();
      // Web fonts can change heights after landing; land again unless the visitor has scrolled since.
      void document.fonts?.ready.then(() => { if (Math.abs(scrollY - landed) < 2) { ScrollTrigger.refresh(); landed = land(); } });
    }
    return () => cleanups.forEach((cleanup) => cleanup());
  });
  return () => mm.revert();
}

/** Scroll scenes run on public pages unless the visitor prefers reduced motion or paused animations. */
export function SiteMotion() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    const root = document.documentElement;
    const release = () => { delete root.dataset.intro; };
    if (pathname.startsWith("/admin") || pathname.startsWith("/fullyeditmode")) { release(); return; }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let teardown: (() => void) | undefined;
    let active = true;
    let firstBuild = true;
    const start = (loaded: Engine) => {
      if (!active) return;
      teardown?.();
      teardown = undefined;
      const main = document.getElementById("main-content");
      if (main && !prefersReducedMotion()) teardown = build(loaded, main, firstBuild);
      firstBuild = false;
      release();
    };
    // Once loaded, scenes build before the browser paints, so new pages never flash their end state.
    const restart = () => { if (engine) start(engine); else loadEngine().then(start, release); };
    restart();
    reduced.addEventListener("change", restart);
    window.addEventListener(MOTION_CHANGE_EVENT, restart);
    return () => {
      active = false;
      teardown?.();
      reduced.removeEventListener("change", restart);
      window.removeEventListener(MOTION_CHANGE_EVENT, restart);
    };
  }, [pathname]);
  return null;
}
