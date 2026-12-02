"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { titleWindow } from "../title-window";
import { CURTAIN_LIFT_EVENT, MOTION_CHANGE_EVENT, PROGRAM_PICK_EVENT, PROGRAM_SCROLL_EVENT, heroScroll, prefersReducedMotion, webglHeroEnabled } from "../motion";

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
const CARDS = [
  ".section-copy", ".manifesto-copy > :not([data-highlight])", ".faculty-title > a", ".program-explorer-detail", ".home-class-schedule",
  ".program-detail-copy", ".faculty-profile > div:last-child", ".story-chapter-copy", ".steps-list > li", ".steps-action",
  ".option-grid article", ".faq-list > *", ".event-card", ".forms-list article", ".about-note > p", ".contact-card", ".social-card",
  ".video-card", ".builder-block", ".gallery-filters", ".gallery-status",
].join(", ");
const IMAGE_BOXES = ".schedule-visual, .program-detail-image, .faculty-profile-image, .story-chapter-image";

/** Builds every scroll scene for the current page and returns a function that removes them all. */
function build({ gsap, ScrollTrigger, Lenis }: Engine, main: HTMLElement, landOnHash: boolean) {
  const mm = gsap.matchMedia();
  let pendingHash = landOnHash;
  mm.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 900px)", tall: "(min-height: 700px)", fine: "(pointer: fine)" }, (context) => {
    const { motion, wide, tall, fine } = context.conditions as { motion: boolean; wide: boolean; tall: boolean; fine: boolean };
    if (!motion) return;
    const cleanups: (() => void)[] = [];
    const q = (selector: string, scope: Element | Document = main) => Array.from(scope.querySelectorAll<HTMLElement>(selector));
    const one = (selector: string, scope: Element | Document = main) => scope.querySelector<HTMLElement>(selector);
    const words = (scope: Element | null) => (scope ? q(".word-mask > .word", scope) : []);
    const footer = one(".site-footer", document);

    // Smooth wheel scrolling on mouse and trackpad. Dialogs and the menu keep native scrolling.
    let smooth: InstanceType<Engine["Lenis"]> | undefined;
    if (fine) {
      const lenis = new Lenis({ lerp: .09, prevent: (node) => document.body.style.overflow === "hidden" || Boolean(node.closest("dialog, .site-header, [data-lenis-prevent]")) });
      smooth = lenis;
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      // A late Lenis timer would re-add its class after destroy; stopping first resets that state.
      cleanups.push(() => { gsap.ticker.remove(tick); gsap.ticker.lagSmoothing(500, 33); lenis.stop(); lenis.destroy(); });
    }

    // Opening: the photo wipes up, the headline flips in word by word, then the rest follows.
    // After a page transition the opening waits for the curtain to start lifting.
    const intro = gsap.timeline({ defaults: { ease: EASE }, delay: .05 });
    // Under the page curtain (first-visit loader or a page change) the opening waits for the lift.
    if (document.documentElement.dataset.curtain === "covered") {
      intro.pause();
      const play = () => { window.clearTimeout(fallback); gsap.delayedCall(.3, () => intro.play()); };
      const fallback = window.setTimeout(play, 3000);
      window.addEventListener(CURTAIN_LIFT_EVENT, play, { once: true });
      cleanups.push(() => { window.clearTimeout(fallback); window.removeEventListener(CURTAIN_LIFT_EVENT, play); });
    } else if (document.documentElement.dataset.curtain) intro.delay(.4);
    // When WebGL draws the opening photo (hero-webgl.tsx), it owns the photo's reveal, tilt and exit.
    const webgl = webglHeroEnabled();
    const stage = one(".discipline-stage");
    if (stage) {
      const frame = one(".discipline-photo-frame", stage);
      if (frame && !webgl) intro.from(frame, { clipPath: "inset(100% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" }, 0).from(q(".discipline-scene img", stage), { scale: 1.45, duration: 2.2 }, 0);
      if (words(stage).length) intro.from(words(one("h1", stage)), WORD_RISE, .3);
      intro.from(q(".discipline-copy > :not(h1), .discipline-visual figcaption", stage), { y: 36, opacity: 0, duration: 1.1, stagger: .08 }, .6);

      // Leaving the opening. With WebGL on wide screens the stage holds still while the arch opens out
      // to fill the screen and the headline words fly past the camera; otherwise the copy drifts up.
      const pinHero = Boolean(webgl && wide);
      heroScroll.pinned = pinHero;
      heroScroll.exit = 0;
      const leave = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: {
        trigger: stage, start: "top top", end: pinHero ? "+=110%" : "bottom top", pin: pinHero, scrub: pinHero ? .6 : true, anticipatePin: 1,
        onUpdate: (self) => { heroScroll.exit = self.progress; },
      } });
      cleanups.push(() => { heroScroll.pinned = false; heroScroll.exit = 0; });
      if (pinHero) {
        const masks = q("h1 .word-mask", stage);
        masks.forEach((mask, index) => leave.to(mask, { z: 520 + (index % 3) * 160, xPercent: (index % 2 ? 1 : -1) * (30 + index * 12), yPercent: -60 - index * 18, rotateX: -35, rotateY: (index % 2 ? 1 : -1) * 18, opacity: 0, transformPerspective: 900, duration: .5 }, index * .04));
        // Containers only: the opening timeline animates the words and items inside them.
        // autoAlpha hides faded elements entirely, so they never catch clicks meant for the tabs.
        leave.to(q(".discipline-copy", stage), { autoAlpha: 0, y: -90, duration: .35 }, .18)
          .to(q(".discipline-visual", stage), { autoAlpha: 0, duration: .2 }, 0)
          .to({}, { duration: .4 }, .6);
      } else {
        leave.to(q(".discipline-copy", stage), wide ? { yPercent: -24, opacity: 0 } : { opacity: .35 }, 0)
          .to(q(webgl ? ".discipline-visual figcaption" : ".discipline-visual", stage), { rotateX: 30, scale: .78, yPercent: 16, opacity: .25, transformPerspective: 1200, transformOrigin: "50% 0%" }, 0);
      }

      // The photo follows the pointer in 3D.
      if (fine && frame && !webgl) {
        gsap.set(frame, { transformPerspective: 1000 });
        const tilt = { x: 0, y: 0 };
        const apply = () => gsap.set(frame, { rotateX: tilt.x, rotateY: tilt.y });
        const turnX = gsap.quickTo(tilt, "x", { duration: .9, ease: "power3", onUpdate: apply });
        const turnY = gsap.quickTo(tilt, "y", { duration: .9, ease: "power3", onUpdate: apply });
        const move = (event: PointerEvent) => {
          const box = stage.getBoundingClientRect();
          turnY(((event.clientX - box.left) / box.width - .5) * 16);
          turnX(((event.clientY - box.top) / box.height - .5) * -12);
        };
        const rest = () => { turnX(0); turnY(0); };
        stage.addEventListener("pointermove", move);
        stage.addEventListener("pointerleave", rest);
        cleanups.push(() => { stage.removeEventListener("pointermove", move); stage.removeEventListener("pointerleave", rest); });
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
      .filter((heading) => heading.querySelector(".word-mask") && !heading.closest(".archive-feature, dialog"))
      .forEach((heading) => gsap.from(words(heading), { ...WORD_RISE, scrollTrigger: { trigger: heading, start: "top 90%", once: true } }));

    // Display headings assemble letter by letter out of a 3D scatter, and scatter again scrolling back.
    [...q("h2"), ...(footer ? q("h2", footer) : [])].filter((heading) => heading.querySelector(".char")).forEach((heading) => {
      gsap.fromTo(q(".char", heading), {
        x: "random(-280, 280)", y: "random(-200, 200)", z: "random(-900, 450)",
        rotateX: "random(-200, 200)", rotateY: "random(-200, 200)", rotateZ: "random(-90, 90)", opacity: 0, transformPerspective: 900,
      }, {
        x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, rotateZ: 0, opacity: 1, ease: "power3.out", stagger: { each: .012, from: "random" },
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

    // Programs: the panels rise in 3D. On wide, tall screens the section is pinned and scrolling opens
    // each program in turn; choosing a panel scrolls to its place so scroll and selection agree.
    const programStage = one(".program-stage");
    const explorer = programStage && one(".program-explorer", programStage);
    if (programStage && explorer) {
      const bands = q(".program-band", explorer);
      gsap.from(bands, { yPercent: 40, rotateX: -30, z: -200, opacity: 0, transformPerspective: 1400, transformOrigin: "50% 100%", ease: "power3.out", stagger: .08, scrollTrigger: { trigger: programStage, start: "top 85%", end: "top 20%", scrub: 1 } });
      if (wide && tall && bands.length > 1) {
        let reached = -1;
        const scene = ScrollTrigger.create({
          trigger: programStage, start: "top top", end: () => "+=" + Math.round(window.innerHeight * .7 * bands.length), pin: true, anticipatePin: 1,
          onUpdate: (self) => {
            const index = Math.min(bands.length - 1, Math.floor(self.progress * bands.length));
            if (index !== reached) { reached = index; explorer.dispatchEvent(new CustomEvent(PROGRAM_SCROLL_EVENT, { detail: index })); }
          },
        });
        const pick = (event: Event) => {
          if (!scene.isActive) return;
          const top = scene.start + (scene.end - scene.start) * ((event as CustomEvent<number>).detail + .5) / bands.length;
          if (smooth) smooth.scrollTo(top, { duration: 1.1 }); else window.scrollTo({ top, behavior: "smooth" });
        };
        explorer.addEventListener(PROGRAM_PICK_EVENT, pick);
        cleanups.push(() => explorer.removeEventListener(PROGRAM_PICK_EVENT, pick));
      }
    }

    // Stage photo: the title is cut out of a dark panel and the view zooms through one of its letters
    // until the whole photo fills the screen; then the real heading and links arrive. Pinned on wide screens.
    const archive = one(".archive-feature");
    const archiveFrame = archive && one(".archive-sticky", archive);
    if (archive && archiveFrame) {
      const canvas = one(".title-window", archive) as HTMLCanvasElement | null;
      const title = canvas?.dataset.title ?? "";
      const scene = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: wide
        ? { trigger: archive, start: "top top", end: "+=160%", pin: true, scrub: .8, anticipatePin: 1 }
        : { trigger: archive, start: "top 85%", end: "bottom 60%", scrub: .8 } });
      if (canvas && title) {
        canvas.hidden = false;
        const cutout = titleWindow(canvas, title);
        const zoom = { value: 0 };
        scene.to(zoom, { value: 1, duration: .6, ease: "power1.in", onUpdate: () => cutout.draw(zoom.value) }, 0)
          .to(canvas, { opacity: 0, duration: .08 }, .55);
        const resize = () => cutout.resize();
        window.addEventListener("resize", resize);
        cleanups.push(() => { window.removeEventListener("resize", resize); canvas.hidden = true; gsap.set(canvas, { clearProps: "opacity" }); });
      } else {
        scene.fromTo(archiveFrame, { clipPath: wide ? "inset(18% 24% 18% 24%)" : "inset(10% 8% 10% 8%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", duration: .6 }, 0);
      }
      scene.fromTo(q(".archive-sticky > img", archive), { scale: 1.35 }, { scale: 1, ease: "power2.out", duration: .7 }, 0)
        .from(q(".archive-shade", archive), { opacity: 0, duration: .2 }, .55)
        .from(words(one("h2", archive)), { yPercent: 118, rotateX: -80, opacity: 0, transformPerspective: 800, transformOrigin: "50% 100%", stagger: .03, duration: .2 }, .66)
        .from(q(".archive-copy > :not(h2)", archive), { y: 40, opacity: 0, stagger: .05, duration: .15 }, .78)
        .to({}, { duration: .1 }, .9);
    }

    // Teacher rows hinge down like cards; their portraits pop in.
    q(".faculty-stack").forEach((stack) => {
      const trigger = { trigger: stack, start: "top 88%", once: true };
      gsap.from(q(".faculty-disclosure", stack), { y: 70, rotateX: -55, opacity: 0, transformOrigin: "50% 0%", transformPerspective: 900, duration: 1.1, ease: EASE, stagger: .1, clearProps: "transform,opacity", scrollTrigger: trigger });
      gsap.from(q(".faculty-thumb", stack), { scale: .2, rotate: -14, opacity: 0, duration: 1.1, ease: "back.out(1.6)", stagger: .1, delay: .15, clearProps: "transform,opacity", scrollTrigger: { ...trigger } });
    });

    // Homepage teachers: over a row, that teacher's portrait follows the pointer and leans with its speed.
    const teacherRows = wide && fine ? q(".home-light .faculty-row") : [];
    if (teacherRows.length) {
      const float = document.createElement("div");
      float.className = "faculty-float";
      float.setAttribute("aria-hidden", "true");
      const portrait = document.createElement("img");
      portrait.alt = "";
      float.appendChild(portrait);
      document.body.appendChild(float);
      gsap.set(float, { xPercent: -50, yPercent: -50, scale: .6 });
      const toX = gsap.quickTo(float, "x", { duration: .7, ease: "power3" });
      const toY = gsap.quickTo(float, "y", { duration: .7, ease: "power3" });
      const lean = gsap.quickTo(float, "rotation", { duration: .9, ease: "power3" });
      let lastX = 0;
      const follow = (event: PointerEvent) => {
        toX(event.clientX - 220);
        toY(event.clientY);
        lean(gsap.utils.clamp(-14, 14, (event.clientX - lastX) * .8));
        lastX = event.clientX;
      };
      const enter = (event: PointerEvent) => {
        const source = (event.currentTarget as HTMLElement).querySelector("img");
        if (!source) return;
        portrait.src = source.currentSrc || source.src;
        if (!Number(gsap.getProperty(float, "opacity"))) { gsap.set(float, { x: event.clientX - 220, y: event.clientY }); lastX = event.clientX; }
        gsap.to(float, { opacity: 1, scale: 1, duration: .45, ease: "power3.out", overwrite: "auto" });
      };
      const leave = () => gsap.to(float, { opacity: 0, scale: .6, duration: .35, ease: "power2.in", overwrite: "auto" });
      teacherRows.forEach((row) => { row.addEventListener("pointerenter", enter); row.addEventListener("pointermove", follow); row.addEventListener("pointerleave", leave); });
      cleanups.push(() => { teacherRows.forEach((row) => { row.removeEventListener("pointerenter", enter); row.removeEventListener("pointermove", follow); row.removeEventListener("pointerleave", leave); }); float.remove(); });
    }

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
    const benders = fine ? q(".gallery-tile, .story-chapter-image, .video-card, .event-card") : [];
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
      const land = () => { target.scrollIntoView({ block: "start", behavior: "instant" }); ScrollTrigger.update(); return scrollY; };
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
