export const MOTION_CHANGE_EVENT = "academy-motion-change";

export function prefersReducedMotion() {
  return typeof window !== "undefined" && (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.motion === "paused"
  );
}

let webglFailed = false;

/** Called when the WebGL hero cannot start, so the plain photo and its CSS motion are used instead. */
export function markWebGLFailed() {
  webglFailed = true;
}

/** The WebGL hero runs when motion is on and the browser supports WebGL 2. */
export function webglHeroEnabled() {
  return typeof window !== "undefined" && !webglFailed && !prefersReducedMotion() && typeof WebGL2RenderingContext !== "undefined";
}

/** Scroll progress of pinned homepage scenes, written by site-motion.tsx and read by their WebGL. */
export const scenes = { enter: 0, chapters: 0, globe: 0 };

/** Scroll progress over which the gallery globe flattens into its wall (WebGL and flat cards alike). */
export const GLOBE_FLAT = { from: .5, to: .82 };


/** Sent when the page curtain starts lifting, so the opening animation can begin underneath it. */
export const CURTAIN_LIFT_EVENT = "academy-curtain-lift";

/**
 * Resolves once the first-visit loader is out of the way (straight away when there is none). The 3D
 * scenes wait for it, so loading three.js, models and textures never competes with the loader's
 * particles for the main thread or the GPU. Their photographs show until then.
 */
export function afterLoader(): Promise<void> {
  if (typeof document === "undefined") return Promise.resolve();
  const loading = document.documentElement.dataset.loader === "on" || document.querySelector<HTMLElement>(".route-curtain")?.dataset.mode === "loader";
  if (!loading) return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const settle = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(cap);
      window.removeEventListener(CURTAIN_LIFT_EVENT, lifted);
      // Start when the browser is next idle, once the curtain (about a second) has finished lifting.
      if ("requestIdleCallback" in window) window.requestIdleCallback(() => resolve(), { timeout: 1200 });
      else resolve();
    };
    const lifted = () => window.setTimeout(settle, 1000);
    window.addEventListener(CURTAIN_LIFT_EVENT, lifted, { once: true });
    // The loader always ends within a few seconds; never hold the scenes back longer than this.
    const cap = window.setTimeout(settle, 7000);
  });
}
