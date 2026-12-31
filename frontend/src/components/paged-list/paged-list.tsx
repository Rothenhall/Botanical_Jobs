"use client";

import { keepPreviousData, useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Empty, Failed } from "../notice/notice";
import { Pager } from "../pager/pager";
import { Bone, BoneRow } from "../skeleton/skeleton";
import { classes } from "@/lib/classes";
import { useFit } from "@/lib/use-fit";
import { useSwipe } from "@/lib/use-swipe";
import { Rows } from "./rows";
import styles from "./paged-list.module.css";

interface Page<Item> { items: Item[]; page: number; total: number }

/** One page of a list that the backend gives whole. For `select` in `query`. */
export const pageOf = <Item,>(items: Item[], { page, pageSize }: { page: number; pageSize: number }): Page<Item> => ({ items: items.slice((page - 1) * pageSize, page * pageSize), page, total: items.length });

interface Props<Item> {
  /** What is listed, for people: "Recent activity" */
  name: string;
  /** The heading, or the buttons that choose a list. The pages sit beside it. */
  head: ReactNode;
  // Each call has its own key and answer type; only the page of items matters here.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  query: (page: { page: number; pageSize: number }) => UseQueryOptions<any, Error, Page<Item>, any>;
  row: (item: Item) => ReactNode;
  empty: ReactNode;
  /** Changes when it becomes a different list, such as after a search. It then starts at the first page. */
  start?: string;
  pagerAt?: "head" | "foot";
  /** Rows over the whole width, or short values two in a row */
  look?: "rows" | "cells";
}

/**
 * A list that never scrolls. It asks the backend for as many rows as fit, and has pages for the rest.
 * It makes no calls while hidden.
 */
export function PagedList<Item extends { id: string }>({ name, head, query, row, empty, start = "", pagerAt = "head", look = "rows" }: Props<Item>) {
  const [box, fits] = useFit(look);
  const [{ page, from, of }, setPage] = useState({ page: 1, from: 0, of: start });
  if (of !== start) setPage({ page: 1, from: 0, of: start });
  const list = useQuery({ ...query({ page, pageSize: Math.max(1, fits) }), enabled: fits > 0, placeholderData: keepPreviousData });

  const pages = list.data && fits ? Math.max(1, Math.ceil(list.data.total / fits)) : 1;
  // The last page can disappear, when its last row is removed or the box grows
  if (list.data && !list.isPlaceholderData && page > pages) setPage({ page: pages, from: 1, of: start });

  const turn = (to: number) => setPage({ page: to, from: to > page ? 1 : -1, of: start }), moving = useRef<HTMLDivElement>(null);
  const swipe = useSwipe(moving, { axis: "x", can: (way) => page + way >= 1 && page + way <= pages, onSwipe: (way) => turn(page + way) });
  const pager = <Pager page={Math.min(page, pages)} pages={pages} onChange={turn} />;

  return (
    <>
      {pagerAt === "head" ? <header className={styles.head}>{head}{pager}</header> : head}
      <div ref={box} className={classes(styles.box, look === "cells" && styles.cells)} onPointerDown={swipe} style={{ "--rows": (look === "cells" ? fits / 2 : fits) || 1 } as CSSProperties}>
        <div ref={moving} className={styles.moving}>
        {list.isError && !list.data ? <Failed what={name} error={list.error} onRetry={() => list.refetch()} retrying={list.isFetching} />
          : !list.data ? <ul className={styles.rows} aria-busy="true" aria-label={`${name}, loading`}>{Array.from({ length: fits }, (_, i) => <li key={i}>{look === "cells" ? <Bone height="100%" radius={12} /> : <BoneRow />}</li>)}</ul>
          : !list.data.items.length ? (typeof empty === "string" ? <Empty>{empty}</Empty> : empty)
          : <Rows key={list.data.page} name={name} items={list.data.items.slice(0, fits)} from={from} row={row} />}
        </div>
      </div>
      {pagerAt === "foot" && <footer className={styles.foot}>{pager}</footer>}
    </>
  );
}
