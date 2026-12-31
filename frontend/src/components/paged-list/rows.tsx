"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";
import { SLIDE, stepDelay, timing } from "@/styles/motion";
import styles from "./paged-list.module.css";

/**
 * One page of rows. They rise one after another, glide to make room, and slip away when removed. Turning the page slides all of them.
 * Give it `key={page}`, and `from` as 1 or -1 for the direction it was reached from.
 */
export const Rows = <Item extends { id: string }>({ name, items, from, row }: { name: string; items: Item[]; from: number; row: (item: Item) => ReactNode }) => {
  // Only a new order makes them glide. When the page around them moves, they go with it.
  const order = items.map((item) => item.id).join();
  return (
  <m.ul className={styles.rows} aria-label={name} initial={from ? { opacity: 0, x: from * SLIDE, filter: "blur(4px)" } : false} animate={{ opacity: 1, x: 0, filter: "blur(0px)" }} transition={timing.swap}>
    <AnimatePresence mode="popLayout">
      {items.map((item, i) => (
        <m.li key={item.id} layout="position" layoutDependency={order}
          initial={from ? false : { opacity: 0, y: 10, filter: "blur(3px)" }}
          // All that `exit` changes is here too: a row can come back while it is leaving
          animate={{ opacity: 1, x: 0, y: 0, scale: 1, filter: "blur(0px)", transition: { ...timing.content, delay: stepDelay(i), layout: timing.list } }}
          exit={{ opacity: 0, x: -SLIDE, scale: 0.97, transition: timing.arrive }}>
          {row(item)}
        </m.li>
      ))}
    </AnimatePresence>
  </m.ul>
  );
};
