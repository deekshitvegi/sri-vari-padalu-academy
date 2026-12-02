"use client";

import { useEffect } from "react";
import { MOTION_CHANGE_EVENT, prefersReducedMotion } from "../motion";

const HOT = "a[href], button, [role='tab'], summary, label, select";
const MAGNETIC = ".button-link";

/**
 * On mouse and trackpad: a ring trails the pointer and grows over links and buttons, and main
 * buttons lean toward the pointer. The system pointer stays visible. Off for touch, reduced motion
 * and Pause animations.
 */
export function Cursor() {
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    let stop: (() => void) | undefined;
    const start = () => {
      stop?.();
      stop = undefined;
      if (!fine.matches || prefersReducedMotion()) return;
      const root = document.documentElement;
      const ring = document.createElement("div");
      ring.className = "cursor-ring";
      ring.setAttribute("aria-hidden", "true");
      document.body.appendChild(ring);
      root.dataset.cursor = "on";
      const at = { x: -100, y: -100 };
      const shown = { x: -100, y: -100, scale: .4, target: 1 };
      let frame = 0;
      let pulled: HTMLElement | null = null;
      const loop = () => {
        frame = 0;
        shown.x += (at.x - shown.x) * .22;
        shown.y += (at.y - shown.y) * .22;
        shown.scale += (shown.target - shown.scale) * .18;
        ring.style.transform = `translate3d(${shown.x}px, ${shown.y}px, 0) translate(-50%, -50%) scale(${shown.scale})`;
        if (Math.abs(at.x - shown.x) + Math.abs(at.y - shown.y) + Math.abs(shown.target - shown.scale) > .05) frame = requestAnimationFrame(loop);
      };
      const release = () => { if (pulled) { pulled.style.translate = ""; pulled = null; } };
      const move = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        at.x = event.clientX;
        at.y = event.clientY;
        const target = event.target instanceof Element ? event.target : null;
        const hot = target?.closest(HOT);
        const photo = target?.closest(".discipline-visual, .program-band, .archive-sticky");
        shown.target = hot ? 1.9 : photo ? 2.6 : 1;
        ring.classList.toggle("is-hot", Boolean(hot));
        ring.style.opacity = "1";
        const magnet = target?.closest<HTMLElement>(MAGNETIC) ?? null;
        if (magnet !== pulled) release();
        if (magnet) {
          const box = magnet.getBoundingClientRect();
          const dx = (event.clientX - box.left - box.width / 2) * .22;
          const dy = (event.clientY - box.top - box.height / 2) * .3;
          magnet.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
          pulled = magnet;
        }
        if (!frame) frame = requestAnimationFrame(loop);
      };
      const hide = () => { ring.style.opacity = "0"; release(); };
      const press = () => { shown.scale *= .8; if (!frame) frame = requestAnimationFrame(loop); };
      document.addEventListener("pointermove", move, { passive: true });
      document.addEventListener("pointerdown", press, { passive: true });
      document.documentElement.addEventListener("pointerleave", hide);
      stop = () => {
        cancelAnimationFrame(frame);
        release();
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerdown", press);
        document.documentElement.removeEventListener("pointerleave", hide);
        ring.remove();
        delete root.dataset.cursor;
      };
    };
    start();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    fine.addEventListener("change", start);
    reduced.addEventListener("change", start);
    window.addEventListener(MOTION_CHANGE_EVENT, start);
    return () => {
      stop?.();
      fine.removeEventListener("change", start);
      reduced.removeEventListener("change", start);
      window.removeEventListener(MOTION_CHANGE_EVENT, start);
    };
  }, []);
  return null;
}
