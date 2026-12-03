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
