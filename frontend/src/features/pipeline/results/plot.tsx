"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { count } from "@/lib/format";
import { play } from "@/styles/play";
import styles from "./results.module.css";
import { useBlend } from "./use-blend";

export interface Group { label: string; long: string; sent: number; replied: number }
export type Series = "sent" | "replied";

const LEFT = 34, RIGHT = 10, BOTTOM = 26, TOP = 14, GRACE_MS = 180;
const stepOf = (most: number) => (most <= 5 ? 1 : most <= 10 ? 2 : most <= 25 ? 5 : most <= 50 ? 10 : Math.ceil(most / 100) * 20);
const roundUp = (most: number) => Math.max(stepOf(most) * 2, Math.ceil(most / stepOf(most)) * stepOf(most));

/** A line that bends gently through its points, and never past them */
const through = (points: [number, number][]) => points.map(([x, y], i) => {
  if (!i) return `M${x} ${y}`;
  const [px, py] = points[i - 1], middle = (px + x) / 2;
  return `C${middle} ${py} ${middle} ${y} ${x} ${y}`;
}).join("");

interface Props {
  groups: Group[];
  as: "bars" | "line";
  hidden: Series[];
  /** The one pointed at in the legend. The other steps back. */
  singled: Series | null;
  /** A line across the chart, or `null` */
  limit: number | null;
}

/** Applications sent, and how many got a reply. Bars turn into lines and back. The arrow keys read it group by group. */
export function Plot(props: Props) {
  const box = useRef<HTMLDivElement>(null), [size, setSize] = useState<{ width: number; height: number } | null>(null), [at, setAt] = useState<number | null>(null), leaving = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { groups } = props;
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setSize({ width: Math.round(entry.contentRect.width), height: Math.round(entry.contentRect.height) }));
    if (box.current) watch.observe(box.current);
    return () => { watch.disconnect(); clearTimeout(leaving.current); };
  }, []);

  const point = (event: PointerEvent<HTMLElement>) => {
    clearTimeout(leaving.current);
    const { left, width } = event.currentTarget.getBoundingClientRect(), band = (width - LEFT - RIGHT) / groups.length;
    setAt(Math.max(0, Math.min(groups.length - 1, Math.floor((event.clientX - left - LEFT) / band))));
  };
  const step = (event: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (event.key === "Escape") setAt(null);
    if (!by) return;
    event.preventDefault();
    setAt((was) => Math.max(0, Math.min(groups.length - 1, was === null ? (by > 0 ? 0 : groups.length - 1) : was + by)));
  };
  const said = (g: Group) => `${g.long}: ${g.sent} sent, ${g.replied} got a reply`;
  return (
    <div ref={box} className={styles.plot} tabIndex={0} role="group" aria-label="Chart. Use the left and right arrow keys to read it, or choose Table." data-no-swipe
      onPointerMove={point} onPointerDown={point} onPointerLeave={() => { leaving.current = setTimeout(() => setAt(null), GRACE_MS); }} onKeyDown={step} onBlur={() => setAt(null)}>
      {size && size.width > 0 && size.height > 60 && <Drawing {...props} {...size} at={at} />}
      <span className="visually-hidden" aria-live="polite">{at !== null && groups[at] ? said(groups[at]) : ""}</span>
    </div>
  );
}

function Drawing({ groups, as, hidden, singled, limit, width, height, at }: Props & { width: number; height: number; at: number | null }) {
  const n = groups.length, shows = (series: Series) => (hidden.includes(series) ? 0 : 1);
  const most = roundUp(Math.max(1, ...groups.flatMap((g) => [shows("sent") * g.sent, shows("replied") * g.replied]), limit ?? 0));
  const [lastLimit, setLastLimit] = useState(limit ?? 0);
  if (limit !== null && limit !== lastLimit) setLastLimit(limit);

  // First how the chart is, then every value
  const target = [most, as === "line" ? 1 : 0, shows("sent"), shows("replied"), limit === null ? 0 : 1, ...groups.map((g) => g.sent), ...groups.map((g) => g.replied)];
  const settled = 5, late = target.map((_, i) => (i < settled ? 0 : (0.55 * ((i - settled) % n)) / n));
  const [max, lined, sentOn, repliedOn, limitOn, ...values] = useBlend(target, target.map((value, i) => (i === 4 || i >= settled ? 0 : value)), late);

  const x1 = width - RIGHT, y0 = height - BOTTOM, band = (x1 - LEFT) / n, x = (i: number) => LEFT + band * (i + 0.5), y = (value: number) => y0 - ((y0 - TOP) * value) / max;
  const bar = Math.min(54, band * 0.62), every = Math.max(1, Math.ceil(60 / band)), ticks = Array.from({ length: Math.floor(most / stepOf(most)) + 1 }, (_, i) => i * stepOf(most));
  const all = [{ series: "sent" as const, on: sentOn, values: values.slice(0, n) }, { series: "replied" as const, on: repliedOn, values: values.slice(n) }];
  const hot = at === null ? null : groups[at], top = hot ? Math.min(...all.map(({ series, values: v }) => (hidden.includes(series) ? y0 : y(v[at!])))) : 0;

  return (
    <>
      <svg width={width} height={height} aria-hidden="true">
        {ticks.map((tick) => <g key={tick} className={styles.tick}><line data-base={!tick || undefined} x1={LEFT} x2={x1} y1={y(tick)} y2={y(tick)} /><text x={26} y={y(tick) + 4} textAnchor="end">{tick}</text></g>)}
        {hot && <line className={styles.guide} style={{ translate: `${x(at!)}px 0` }} x1={0} x2={0} y1={10} y2={y0} />}
        {all.map(({ series, on, values: v }) => (
          <g key={series} data-series={series} opacity={on * (singled && singled !== series ? 0.25 : 1)} className={styles.series}>
            {v.map((value, i) => { const wide = bar * (1 - lined) + 3 * lined, high = Math.max(0, y0 - y(value)); return <rect key={i} x={x(i) - wide / 2} y={y0 - high} width={wide} height={high} rx={Math.min(5, wide / 2, high / 2)} opacity={(1 - lined * 0.9) * (at === null || at === i ? 1 : 0.45)} />; })}
            <path d={through(v.map((value, i) => [x(i), y(value)]))} pathLength={1} strokeDashoffset={1 - Math.min(1, lined * 1.02)} opacity={lined} />
            {v.map((value, i) => <circle key={i} cx={x(i)} cy={y(value)} r={at === i ? 6.5 : 3.5} opacity={at === i ? 1 : lined} />)}
          </g>
        ))}
        {limitOn > 0.01 && <g className={styles.limit}><path d={`M${LEFT} ${y(lastLimit)}H${LEFT + (x1 - LEFT) * limitOn}`} /><text x={x1 - 10} y={y(lastLimit) + 17} textAnchor="end" opacity={limitOn}>Daily limit</text></g>}
        {groups.map((g, i) => (n - 1 - i) % every ? null : <text key={g.label} className={styles.axis} x={i === n - 1 && band < 44 ? width - 6 : x(i)} y={height - 6} textAnchor={i === n - 1 && band < 44 ? "end" : "middle"}>{g.label}</text>)}
      </svg>
      {hot && <Card group={hot} x={x(at!)} y={top} width={width} />}
    </>
  );
}

/** Glides to whatever is pointed at, and stays inside the chart */
function Card({ group: { long, sent, replied }, x, y, width }: { group: Group; x: number; y: number; width: number }) {
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => { play(card.current, [{ opacity: 0, scale: "0.94" }, { opacity: 1, scale: "1" }], "tip"); }, []);
  const half = 96, left = Math.max(half, Math.min(width - half, x));
  return (
    <div ref={card} className={styles.card} style={{ transform: `translate(${left - half}px, ${Math.max(0, y - 96)}px)`, width: half * 2 }} aria-hidden="true">
      <p>{long}</p><b>{count(sent, "application")} sent</b><p><i />{replied} got a reply{sent > 0 && `, ${Math.round((replied / sent) * 100)}%`}</p>
    </div>
  );
}
