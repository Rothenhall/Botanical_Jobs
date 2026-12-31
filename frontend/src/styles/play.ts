/** The names of the timings in tokens.css, without `--t-` */
export type Token = "glide" | "hoverIn" | "hoverOut" | "leave" | "arrive" | "intro" | "expand" | "collapse" | "menu" | "content" | "chat" | "side" | "press" | "pill" | "list" | "swap" | "morph" | "band" | "mark" | "gauge" | "message" | "cycle" | "tip" | "follow";

export const stillPreferred = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A timing from tokens.css, in the shape `element.animate` wants */
export function timingOf(token: Token) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(`--t-${token}`).trim(), space = value.indexOf(" ");
  const length = value.slice(0, space);
  return { duration: parseFloat(length) * (length.endsWith("ms") ? 1 : 1000), easing: value.slice(space + 1) };
}

/** Plays a movement once, with a timing from tokens.css. Does nothing for people who asked for less motion. */
export function play(element: Element | null | undefined, frames: Keyframe[], token: Token, more: KeyframeAnimationOptions = {}) {
  if (!element || stillPreferred()) return null;
  return element.animate(frames, { ...timingOf(token), fill: "backwards", ...more });
}

/** Says "no" without words: for a field that was filled in wrongly */
export const shake = (element: Element | null) => play(element, [0, -5, 4, -3, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), "content");

/** Parts of a panel arrive one after another, once the panel itself is under way */
export const riseInTurn = (parts: Iterable<Element>, after = 80) =>
  [...parts].slice(0, 14).forEach((part, i) => play(part, [{ opacity: 0, transform: "translateY(10px)", filter: "blur(3px)" }, { opacity: 1, transform: "none", filter: "none" }], "content", { delay: after + i * 22 }));
