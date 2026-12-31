"use client";

import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useCallback, useRef, useState } from "react";
import type { Schemas } from "@/api/client";
import { queries } from "@/api/queries";
import { classes } from "@/lib/classes";
import { count } from "@/lib/format";
import { timing } from "@/styles/motion";
import { shake } from "@/styles/play";
import { Button, IconButton } from "../button/button";
import { Bone } from "../skeleton/skeleton";
import { aboutFormat } from "./about";
import { FormatWindow } from "./format-window";
import styles from "./formats.module.css";
import { Photo } from "./photo";
import { Preview, usePreview } from "./preview";

type Format = Schemas["Format"];
type Filter = Partial<Pick<Format, "pages" | "columns" | "photo">> & { picked?: boolean };

const CHOICES = [
  { key: "pages", name: "Pages", options: [{ value: 1, label: "1 page" }, { value: 2, label: "2 pages" }] },
  { key: "columns", name: "Columns", options: [{ value: 1, label: "1 column" }, { value: 2, label: "2 columns" }] },
  { key: "photo", name: "Photo", options: [{ value: true, label: "Photo" }, { value: false, label: "No photo" }] },
] as const;

/**
 * Choosing the layouts the agent may write in, with an optional photo. At least one stays picked.
 * Its owner keeps `picks` and saves them. Until they are known nothing can be ticked, or a tick would replace the saved ones.
 */
export function FormatPicker({ picks: known, onChange }: { /** `undefined` while they load */ picks: string[] | undefined; onChange: (picks: string[]) => void }) {
  const list = useQuery(queries.formats()), all = list.data ?? [], picks = known ?? [], waiting = list.isPending || (!known && !list.isError), [filter, setFilter] = useState<Filter>({}), [note, setNote] = useState<string | null>(null);
  const [seen, setSeen] = useState<{ id: string; among: string[]; open: boolean } | null>(null), top = useRef<HTMLDivElement>(null);
  const shown = all.filter((format) => CHOICES.every(({ key }) => filter[key] === undefined || format[key] === filter[key]) && (!filter.picked || picks.includes(format.id))), order = shown.map((format) => format.id);

  const toggle = (id: string) => {
    const picked = picks.includes(id);
    if (picked && picks.length === 1) { setNote("Keep at least one. Pick another first."); shake(document.activeElement); return; }
    setNote(null);
    onChange(picked ? picks.filter((it) => it !== id) : [...picks, id]);
  };
  const narrow = (to: Filter) => { setFilter(to); setNote(null); top.current?.querySelectorAll("[data-scrolls]").forEach((box) => box.scrollTo(0, 0)); };
  const step = useCallback((by: 1 | -1) => { setNote(null); setSeen((now) => now && { ...now, id: now.among[(now.among.indexOf(now.id) + by + now.among.length) % now.among.length] }); }, []);

  const large = all.find((format) => format.id === seen?.id), filtered = Boolean(filter.picked) || CHOICES.some(({ key }) => filter[key] !== undefined), off = !list.data || !known;
  return (
    <div ref={top} className={styles.picker}>
      <div className={styles.layout} data-scrolls>
        <div className={styles.bar}>
          <div className={styles.filters}>
            {CHOICES.map(({ key, name, options }) => (
              <span key={key} role="group" aria-label={name}>
                {options.map(({ value, label }) => <button key={label} type="button" data-fill aria-pressed={filter[key] === value} disabled={off} onClick={() => narrow({ ...filter, [key]: filter[key] === value ? undefined : value })}>{label}</button>)}
              </span>
            ))}
            <button type="button" data-fill aria-pressed={Boolean(filter.picked)} disabled={off} onClick={() => narrow({ ...filter, picked: !filter.picked })}>{picks.length} picked</button>
          </div>
          <p role="status" className={classes(note && styles.note)}>{note ?? (waiting ? "Loading" : off ? "" : filtered ? `${shown.length} of ${all.length}` : count(all.length, "format"))}</p>
        </div>

        <div className={styles.scroll} role="group" aria-label="Résumé formats" aria-busy={waiting || undefined} data-scrolls>
          {waiting ? <Loading />
            : !list.data ? <div className={styles.none} role="alert"><h2>The formats didn’t load</h2><p>Your picks are safe. {list.error?.message}</p><Button look="primary" busy={list.isFetching} onClick={() => list.refetch()}>Try again</Button></div>
            : !shown.length ? <div className={styles.none}><h2>No format matches</h2><p>Remove a filter to see more.</p><Button look="primary" onClick={() => narrow({})}>Clear filters</Button></div>
            : (
              <ul className={styles.grid}>
                <AnimatePresence mode="popLayout" initial={false}>
                  {shown.map((format) => (
                    <m.li key={format.id} className={styles.item} layout="position" layoutDependency={order.join()} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1, transition: { ...timing.content, layout: timing.list } }} exit={{ opacity: 0, scale: 0.97, transition: timing.leave }}>
                      <Card format={format} picked={picks.includes(format.id)} onToggle={() => toggle(format.id)} onView={() => { setNote(null); setSeen({ id: format.id, among: order, open: true }); }} />
                    </m.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
        </div>

        <div className={styles.side}>
          <Photo wanted={all.filter((format) => format.photo && picks.includes(format.id)).length} />
          <section className={styles.warning} aria-label="Hiring software"><p>Some hiring software misreads photos and two columns.</p><button type="button" className={styles.link} disabled={off} onClick={() => narrow({ columns: 1, photo: false })}>Show 1 column, no photo</button></section>
        </div>
      </div>
      {seen && large && <FormatWindow open={seen.open} format={large} at={seen.among.indexOf(large.id)} of={seen.among.length} picked={picks.includes(large.id)} note={note} onStep={step} onPick={() => toggle(large.id)} onClose={() => { setNote(null); setSeen((now) => now && { ...now, open: false }); }} />}
    </div>
  );
}

const Loading = () => (
  <ul className={styles.grid} aria-hidden="true">
    {Array.from({ length: 10 }, (_, i) => <li key={i} className={styles.item}><div className={styles.card}><span className={styles.pick}><span className={classes(styles.preview, styles.loading)} /><span className={styles.words}><Bone width="70%" height={16} /><Bone width="90%" height={12} /></span></span></div></li>)}
  </ul>
);

function Card({ format, picked, onToggle, onView }: { format: Format; picked: boolean; onToggle: () => void; onView: () => void }) {
  const { id, name, description } = format, preview = usePreview();
  return (
    <div className={classes(styles.card, picked && styles.picked)}>
      <button type="button" className={styles.pick} role="checkbox" aria-checked={picked} aria-label={name} aria-describedby={`format-${id}`} onClick={onToggle}>
        <span className={styles.hole} />
        <span className={styles.words}><b><i className={styles.tick} /><span>{name}</span></b><span id={`format-${id}`}><span className={styles.short}>{aboutFormat(format)}</span>{description}</span></span>
      </button>
      <div className={styles.over}>
        <Preview format={format} preview={preview} />
        {preview.state !== "failed" && <IconButton icon="expand" label={`View ${name} larger`} data-tip={undefined} className={styles.zoom} onClick={onView} />}
      </div>
    </div>
  );
}
