"use client";

import { Component, type ReactNode } from "react";
import { play } from "@/styles/play";

const panels = () => new Map([...document.querySelectorAll("#screen [data-panel]")].map((panel) => [panel, panel.getBoundingClientRect()]));

/**
 * When something opens beside the page, the page's panels slide to their new places instead of jumping.
 * `when` says that it opened or closed. Mark the panels with `data-panel`.
 * A class, because only a class can look at the page just before React changes it.
 */
export class MakeRoom extends Component<{ when: unknown; children: ReactNode }> {
  getSnapshotBeforeUpdate(before: { when: unknown }) { return before.when === this.props.when ? null : panels(); }

  componentDidUpdate(_props: unknown, _state: unknown, was: ReturnType<typeof panels> | null) {
    if (!was) return;
    for (const [panel, now] of panels()) {
      const from = was.get(panel), dx = (from?.left ?? 0) - now.left, dy = (from?.top ?? 0) - now.top;
      if (from?.width && now.width && Math.abs(dx) + Math.abs(dy) > 1.5) play(panel, [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], "side");
    }
  }

  render() { return this.props.children; }
}
