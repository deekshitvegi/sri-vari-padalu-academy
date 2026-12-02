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

/** Scroll state of the opening, written by the scroll scenes and read by the WebGL opening. */
export const heroScroll = { exit: 0, pinned: false };

/** The pinned programs scene tells the explorer which program the scroll has reached. */
export const PROGRAM_SCROLL_EVENT = "academy-program-scroll";
/** The explorer asks the pinned programs scene to scroll to a chosen program. */
export const PROGRAM_PICK_EVENT = "academy-program-pick";

/** Sent when the page curtain starts lifting, so the opening animation can begin underneath it. */
export const CURTAIN_LIFT_EVENT = "academy-curtain-lift";
