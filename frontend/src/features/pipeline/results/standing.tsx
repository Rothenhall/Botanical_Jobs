"use client";

import { useEffect, useRef, useState } from "react";
import type { Schemas } from "@/api/client";
import { play, timingOf } from "@/styles/play";
import styles from "./results.module.css";

type Stage = Schemas["Results"]["stages"][number]["key"];
// Always in this order and in these colours, whatever the numbers are
const kinds: { key: Stage; name: string }[] = [{ key: "reply", name: "Reply" }, { key: "interview", name: "Interview" }, { key: "offer", name: "Offer" }, { key: "applied", name: "Waiting" }, { key: "rejected", name: "Rejected" }];
const RADIUS = 40, ROUND = 2 * Math.PI * RADIUS;

/** Where every sent application stands, as a ring and as a list. Pointing at one brings it forward. */
export function Standing({ sent, stages }: { sent: number; stages: Schemas["Results"]["stages"] }) {
  const ring = useRef<SVGSVGElement>(null), middle = useRef<HTMLElement>(null), [on, setOn] = useState<Stage | null>(null);
  const parts = kinds.map((kind) => ({ ...kind, n: stages.find((s) => s.key === kind.key)?.count ?? 0 })).filter((part) => part.n);
  const lengths = parts.map((part) => (part.n / sent) * ROUND), starts = lengths.map((_, i) => lengths.slice(0, i).reduce((sum, length) => sum + length, 0));
  const chosen = parts.find((part) => part.key === on);

  // The ring sweeps round once, one part after another
  useEffect(() => {
    const total = timingOf("gauge").duration;
    let before = 0;
    ring.current?.querySelectorAll("circle").forEach((part) => {
      const share = parseFloat(getComputedStyle(part).strokeDasharray) / ROUND;
      play(part, [{ strokeDasharray: `0.01px ${ROUND}px` }, {}], "gauge", { delay: before * total * 0.6, duration: total * Math.max(0.35, share), easing: "linear" });
      before += share;
    });
  }, []);
  useEffect(() => { play(middle.current, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], "arrive"); }, [on]);

  const pointAt = (key: Stage) => ({ "data-on": on === key || undefined, "data-off": (on && on !== key) || undefined, onPointerEnter: () => setOn(key) });
  return (
    <div className={styles.standing} onPointerLeave={() => setOn(null)}>
      <div className={styles.ring} aria-hidden="true">
        <svg ref={ring} viewBox="0 0 108 108">{parts.map((part, i) => <circle key={part.key} data-kind={part.key} {...pointAt(part.key)} cx={54} cy={54} r={RADIUS} strokeDasharray={`${Math.max(1, lengths[i] - 2)}px ${ROUND}px`} strokeDashoffset={-starts[i]} />)}</svg>
        <p><b ref={middle}>{chosen?.n ?? sent}</b><span>{chosen?.name.toLowerCase() ?? "sent"}</span></p>
      </div>
      <ul>{parts.map((part) => <li key={part.key} data-kind={part.key} {...pointAt(part.key)}><i />{part.name}<b>{part.n}</b></li>)}</ul>
    </div>
  );
}
