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

      // Gold dust: the pointer sheds a few grains as it moves; they drift, fall and fade.
      const dust = document.createElement("canvas");
      dust.className = "cursor-dust";
      dust.setAttribute("aria-hidden", "true");
      document.body.appendChild(dust);
      const paint = dust.getContext("2d");
      const grains: { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; hue: number }[] = [];
      let dustFrame = 0;
      let last = 0;
      const fit = () => {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        dust.width = Math.round(window.innerWidth * ratio);
        dust.height = Math.round(window.innerHeight * ratio);
        paint?.setTransform(ratio, 0, 0, ratio, 0, 0);
      };
      fit();
      window.addEventListener("resize", fit);
      const drift = (now: number) => {
        dustFrame = 0;
        const dt = Math.min(.05, last ? (now - last) / 1000 : .016);
        last = now;
        if (!paint) return;
        paint.clearRect(0, 0, window.innerWidth, window.innerHeight);
        paint.globalCompositeOperation = "lighter";
        for (let index = grains.length - 1; index >= 0; index--) {
          const grain = grains[index];
          grain.life -= dt;
          if (grain.life <= 0) { grains.splice(index, 1); continue; }
          grain.vy += 260 * dt;
          grain.vx *= .985;
          grain.x += grain.vx * dt;
          grain.y += grain.vy * dt;
          const fade = grain.life / grain.max;
          paint.fillStyle = `hsl(${grain.hue} 85% ${55 + fade * 20}% / ${fade})`;
          paint.beginPath();
          paint.arc(grain.x, grain.y, grain.size * (.4 + fade * .6), 0, Math.PI * 2);
          paint.fill();
        }
        if (grains.length) dustFrame = requestAnimationFrame(drift); else last = 0;
      };
      let previous = { x: -1, y: -1 };
      const shed = (x: number, y: number) => {
        if (previous.x < 0) { previous = { x, y }; return; }
        const dx = x - previous.x;
        const dy = y - previous.y;
        previous = { x, y };
        const count = Math.min(5, Math.floor(Math.hypot(dx, dy) / 9));
        for (let index = 0; index < count && grains.length < 260; index++) {
          const max = .7 + Math.random() * .9;
          grains.push({ x: x - dx * Math.random(), y: y - dy * Math.random(), vx: dx * 3 * Math.random() + (Math.random() - .5) * 90, vy: dy * 3 * Math.random() - 40 - Math.random() * 120, life: max, max, size: .8 + Math.random() * 2.2, hue: 34 + Math.random() * 14 });
        }
        if (grains.length && !dustFrame) dustFrame = requestAnimationFrame(drift);
      };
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
        shed(event.clientX, event.clientY);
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
        cancelAnimationFrame(dustFrame);
        window.removeEventListener("resize", fit);
        dust.remove();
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
