"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CURTAIN_LIFT_EVENT, prefersReducedMotion } from "../motion";
import { startHologram, type Hologram } from "../hologram";

const EASE = "cubic-bezier(.76, 0, .24, 1)";
const EDITOR = /^\/(admin|fullyeditmode)(\/|$)/;

/** Carries the curtain on upward to reveal the new page, then hides it. */
function liftCurtain(curtain: HTMLDivElement | null, coveredAt: { current: string | null }) {
  const root = document.documentElement;
  coveredAt.current = null;
  if (!curtain || curtain.hidden) { delete root.dataset.curtain; return; }
  root.dataset.curtain = "lifting";
  window.dispatchEvent(new Event(CURTAIN_LIFT_EVENT));
  const up = curtain.animate([{ transform: "translateY(0)" }, { transform: "translateY(calc(-100% - 24px))" }], { duration: 780, delay: 90, easing: EASE, fill: "forwards" });
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    window.clearTimeout(timer);
    curtain.hidden = true;
    delete curtain.dataset.mode;
    curtain.style.transform = "";
    curtain.getAnimations().forEach((animation) => animation.cancel());
    curtain.querySelector(".route-curtain-mark")?.getAnimations().forEach((animation) => animation.cancel());
    delete root.dataset.curtain;
  };
  // Also finish on a timer, in case the animation is cancelled or its end is never reported.
  const timer = window.setTimeout(finish, 1400);
  void up.finished.then(finish, finish);
}

/**
 * Page transitions: a maroon curtain edged with the temple border rises to cover the page,
 * the next page loads underneath, and the curtain carries on upward to reveal it.
 * Enquiry links, new tabs, modified clicks, same-page links and editor routes navigate normally.
 */
export function RouteCurtain({ brand }: { brand: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const curtainRef = useRef<HTMLDivElement>(null);
  const coveredAt = useRef<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    let fallback = 0;
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || prefersReducedMotion()) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      const curtain = curtainRef.current;
      if (!link || !curtain || coveredAt.current || link.hasAttribute("data-enquiry") || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname || EDITOR.test(url.pathname)) return;
      // Cancelling here stops the Link navigating; its own click handler (closing menus) still runs.
      event.preventDefault();
      coveredAt.current = window.location.pathname;
      curtain.hidden = false;
      const cover = curtain.animate([{ transform: "translateY(calc(100% + 24px))" }, { transform: "translateY(0)" }], { duration: 620, easing: EASE, fill: "forwards" });
      curtain.querySelector(".route-curtain-mark")?.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 500, delay: 260, easing: "ease-out", fill: "both" });
      void cover.finished.then(() => {
        root.dataset.curtain = "covered";
        router.push(url.pathname + url.search + url.hash);
        // If the next page never arrives, lift the curtain anyway.
        fallback = window.setTimeout(() => { if (coveredAt.current) liftCurtain(curtainRef.current, coveredAt); }, 6000);
      }, () => undefined);
    };
    document.addEventListener("click", onClick, true);
    return () => { document.removeEventListener("click", onClick, true); window.clearTimeout(fallback); };
  }, [router]);

  // First visit: the curtain starts down (set before paint in layout.tsx) and counts up while the
  // opening photo loads; the dancer then forms as a particle hologram (hologram.ts) and the curtain lifts. Once scripts run it takes at most about four seconds.
  useEffect(() => {
    const root = document.documentElement;
    const curtain = curtainRef.current;
    // The curtain's mode survives an effect that runs twice (React development mode).
    if (!curtain || (root.dataset.loader !== "on" && curtain.dataset.mode !== "loader")) return;
    curtain.style.transform = "none";
    curtain.hidden = false;
    curtain.dataset.mode = "loader";
    delete root.dataset.loader;
    coveredAt.current = window.location.pathname;
    const count = curtain.querySelector<HTMLElement>(".route-curtain-count");
    const portrait = document.querySelector<HTMLImageElement>("img[data-loader-portrait]");
    const started = performance.now();
    let frame = 0;
    let done = 0;
    let hologram: Hologram | null | undefined;
    // The particles circle the counter ring until they stream out to form the dancer. The ring only
    // moves when the window is resized, so it is measured then rather than on every frame.
    let ringAt: { x: number; y: number; r: number } | null = null;
    const measureRing = () => { const box = count?.getBoundingClientRect(); ringAt = box ? { x: box.left + box.width / 2, y: box.top + box.height / 2, r: box.width / 2 } : { x: innerWidth / 2, y: innerHeight / 2, r: 52 }; };
    const forgetRing = () => { ringAt = null; };
    window.addEventListener("resize", forgetRing);
    const ring = () => { if (!ringAt) measureRing(); return ringAt!; };
    const ready = () => document.readyState === "complete";
    const step = () => {
      // The short minimum counts from the start of page load, so a slow start never adds waiting.
      const sinceLoad = performance.now();
      // The particles start once the scroll scenes are built (site-motion.tsx clears data-intro), so
      // that one-off setup never freezes them; if it is slow, the count waits a little at 99.
      if (hologram === undefined && root.dataset.intro !== "pending" && portrait?.complete && portrait.naturalWidth) {
        try { hologram = startHologram(curtain, portrait, ring); } catch { hologram = null; }
      }
      const counted = (ready() && sinceLoad > 1100) || sinceLoad - started > 1800;
      const finished = counted && (hologram !== undefined || sinceLoad - started > 2600);
      const value = finished ? 100 : Math.min(ready() ? 99 : 90, Math.round(sinceLoad / 11));
      if (count) { count.textContent = String(value).padStart(3, "0"); count.style.setProperty("--done", String(value / 100)); }
      if (finished) {
        // With the hologram, wait while the particles form the dancer, then lift.
        if (hologram) { hologram.form(); curtain.dataset.phase = "form"; }
        done = window.setTimeout(() => liftCurtain(curtainRef.current, coveredAt), hologram ? 1900 : 160);
        return;
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    // The curtain takes about a second to lift; stop drawing once it has gone.
    const stopHologram = () => { hologram?.stop(); hologram = null; delete curtain.dataset.phase; };
    window.addEventListener(CURTAIN_LIFT_EVENT, () => window.setTimeout(stopHologram, 1400), { once: true });
    return () => { cancelAnimationFrame(frame); window.clearTimeout(done); stopHologram(); window.removeEventListener("resize", forgetRing); };
  }, []);

  // The new page has rendered under the curtain: lift it before the browser paints.
  useLayoutEffect(() => {
    if (coveredAt.current && coveredAt.current !== pathname) liftCurtain(curtainRef.current, coveredAt);
  }, [pathname]);

  return <div ref={curtainRef} className="route-curtain" hidden aria-hidden="true">
    <div className="temple-border route-curtain-edge" />
    <span className="route-curtain-mark">{brand}</span>
    <span className="route-curtain-count">000</span>
    <div className="temple-border route-curtain-edge is-bottom" />
  </div>;
}
