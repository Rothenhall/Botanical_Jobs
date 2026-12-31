"use client";

import { usePathname } from "next/navigation";
import { Component } from "react";
import { routes } from "@/lib/routes";
import { STAGGER } from "@/styles/motion";
import { play, stillPreferred, timingOf } from "@/styles/play";

const RISE_MS = 480, MOST = 12;

/** Opening an application or another view of the pipeline is not a new page */
const pageAt = (pathname: string) => (pathname.startsWith(routes.pipeline) ? routes.pipeline : pathname);

/** A picture of the page as it is now. It can't be used, read aloud or found by its ids. */
function copyOf(screen: HTMLElement) {
  const copy = screen.cloneNode(true) as HTMLElement, box = screen.getBoundingClientRect();
  for (const element of [copy, ...copy.querySelectorAll("[id]")]) element.removeAttribute("id");
  copy.inert = true;
  copy.ariaHidden = "true";
  Object.assign(copy.style, { position: "fixed", zIndex: "3", left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`, pointerEvents: "none" });
  return copy;
}

/** The old page fades, then the new one arrives with its panels one after another. A class, because only a class can look at the page just before React changes it. */
class Turn extends Component<{ page: string }> {
  getSnapshotBeforeUpdate(before: { page: string }) {
    const screen = before.page !== this.props.page && !stillPreferred() && document.getElementById("screen");
    return screen ? copyOf(screen) : null;
  }

  componentDidUpdate(_props: unknown, _state: unknown, old: HTMLElement | null) {
    const screen = old && document.getElementById("screen");
    if (!screen) return;
    screen.parentElement!.append(old);
    const leaving = play(old, [{ opacity: 1 }, { opacity: 0 }], "leave", { fill: "both" });
    if (leaving) leaving.onfinish = leaving.oncancel = () => old.remove(); else old.remove();
    const wait = timingOf("leave").duration;
    play(screen, [{ opacity: 0 }, { opacity: 1 }], "arrive", { delay: wait });
    [...screen.querySelectorAll<HTMLElement>("[data-panel]")].filter((panel) => panel.offsetParent).slice(0, MOST)
      .forEach((panel, i) => play(panel, [{ transform: "translateY(14px)" }, { transform: "none" }], "arrive", { delay: wait + i * STAGGER * 1_000, duration: RISE_MS }));
  }

  render() { return null; }
}

export const PageTurn = () => <Turn page={pageAt(usePathname())} />;
