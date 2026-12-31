import { play } from "@/styles/play";

interface Start { id: string; src: string; filter: string; radius: string; box: DOMRect }
let start: Start | null = null;

const seen = (box: DOMRect) => box.width > 0 && box.bottom > 0 && box.top < window.innerHeight && box.right > 0 && box.left < window.innerWidth;

/** Remembers where an application's picture is, just before the page changes */
export function takeOff(id: string, picture: HTMLImageElement | null | undefined) {
  const box = picture?.getBoundingClientRect(), look = picture && getComputedStyle(picture);
  start = picture && box && look && seen(box) ? { id, src: picture.currentSrc || picture.src, filter: look.filter, radius: look.borderRadius, box } : null;
}

/** Flies the remembered picture to its new place, so the eye can follow one application from a card to its details and back */
export function land(id: string, picture: HTMLImageElement | null | undefined, token: "expand" | "collapse") {
  const from = start;
  start = null;
  const to = picture?.getBoundingClientRect();
  if (!picture || !to?.width || !seen(to) || from?.id !== id) return;
  const flying = Object.assign(document.createElement("img"), { src: from.src, alt: "" });
  Object.assign(flying.style, { position: "fixed", zIndex: "46", maxWidth: "none", objectFit: "cover", pointerEvents: "none", filter: from.filter });
  document.body.append(flying);
  const at = (box: DOMRect, radius: string) => ({ left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`, borderRadius: radius });
  const flight = play(flying, [at(from.box, from.radius), at(to, getComputedStyle(picture).borderRadius)], token, { fill: "both" });
  if (!flight) return flying.remove();
  const hidden = picture.animate([{ opacity: 0 }, { opacity: 0 }], { duration: Number(flight.effect?.getTiming().duration) });
  flight.onfinish = flight.oncancel = () => { flying.remove(); hidden.cancel(); };
}
