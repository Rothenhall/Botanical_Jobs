"use client";

import { keepPreviousData, useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Empty, Failed } from "../notice/notice";
import { Pager } from "../pager/pager";
import { BoneRow } from "../skeleton/skeleton";
import { useFit } from "@/lib/use-fit";
import { Rows } from "./rows";
import styles from "./paged-list.module.css";


interface Page<Item> { items: Item[]; page: number; total: number }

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
}

/**
 * A list that never scrolls. It asks the backend for as many rows as fit, and has pages for the rest.
 * It makes no calls while hidden.
 */
export function PagedList<Item extends { id: string }>({ name, head, query, row, empty }: Props<Item>) {
  const [box, fits] = useFit();
  const [{ page, from }, setPage] = useState({ page: 1, from: 0 });
  const list = useQuery({ ...query({ page, pageSize: Math.max(1, fits) }), enabled: fits > 0, placeholderData: keepPreviousData });

  const pages = list.data && fits ? Math.max(1, Math.ceil(list.data.total / fits)) : 1;
  // The last page can disappear, when its last row is removed or the box grows
  if (list.data && !list.isPlaceholderData && page > pages) setPage({ page: pages, from: 1 });

  return (
    <>
      <header className={styles.head}>{head}<Pager page={Math.min(page, pages)} pages={pages} onChange={(to) => setPage({ page: to, from: to > page ? 1 : -1 })} /></header>
      <div ref={box} className={styles.box} style={{ "--rows": fits || 1 } as CSSProperties}>
        {list.isError && !list.data ? <Failed what={name} error={list.error} onRetry={() => list.refetch()} retrying={list.isFetching} />
          : !list.data ? <ul className={styles.rows} aria-busy="true" aria-label={`${name}, loading`}>{Array.from({ length: fits }, (_, i) => <li key={i}><BoneRow /></li>)}</ul>
          : !list.data.items.length ? <Empty>{empty}</Empty>
          : <Rows key={list.data.page} name={name} items={list.data.items.slice(0, fits)} from={from} row={row} />}
      </div>
    </>
  );
}
