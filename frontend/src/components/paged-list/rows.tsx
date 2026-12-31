"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";
import { SLIDE, STAGGER, timing } from "@/styles/motion";
import styles from "./paged-list.module.css";

/**
 * One page of rows. They arrive one after another, glide to make room, and leave when removed.
 * Give it `key={page}`, and `from` as 1 or -1 for the direction it was reached from.
 */
export const Rows = <Item extends { id: string }>({ name, items, from, row }: { name: string; items: Item[]; from: number; row: (item: Item) => ReactNode }) => (
  <ul className={styles.rows} aria-label={name}>
    <AnimatePresence mode="popLayout">
      {items.map((item, i) => (
        <m.li key={item.id} layout="position"
          initial={{ opacity: 0, x: from * SLIDE, y: from ? 0 : 8 }}
          animate={{ opacity: 1, x: 0, y: 0, transition: { ...timing.arrive, delay: i * STAGGER, layout: timing.list } }}
          exit={{ opacity: 0, x: -SLIDE, transition: timing.leave }}>
          {row(item)}
        </m.li>
      ))}
    </AnimatePresence>
  </ul>
);
