"use client";

import { useState, type CSSProperties } from "react";
import { CoverStack } from "@/components/cover/cover";
import { Pager } from "@/components/pager/pager";
import { Rows } from "@/components/paged-list/rows";
import { Row } from "@/components/row/row";
import { Segmented } from "@/components/segmented/segmented";
import { dayInSentence, isSoon, names } from "@/lib/format";
import { takeOff } from "@/lib/fly";
import { routes } from "@/lib/routes";
import { useFit } from "@/lib/use-fit";
import { filtered } from "@/lib/open-decision";
import { effort, type Decision } from "./decisions";
import styles from "./needs-attention.module.css";
import type { Inbox } from "./use-inbox";

/** The left side: every open decision. The page follows the one on screen. */
export function DecisionList({ inbox: { all, decisions, show, at, gone, select, setShow }, current }: { inbox: Inbox; current: Decision }) {
  const [box, fits] = useFit(), size = Math.max(1, fits);
  // Turning a page by hand looks around without changing the decision on screen, until that changes
  const [turned, setTurned] = useState<{ page: number; from: number; since: string } | null>(null);
  const pages = Math.ceil(decisions.length / size), home = Math.floor(at / size) + 1;
  const page = Math.min(pages, turned?.since === current.id ? turned.page : home);
  const quick = current.kind === "question" && (current.options.length > 0 || current.conflict);

  return (
    <section data-panel className={styles.list} aria-label="Open decisions">
      <h1>Needs attention</h1>
      <p className={styles.sum}>{gone ? "The one you followed is already settled." : effort(all)}</p>
      <Segmented label="Show" className={styles.filter} value={show} onChange={setShow} options={[
        { value: "all", label: "All", count: all.length }, { value: "questions", label: "Questions", count: filtered(all, "questions").length }, { value: "steps", label: "Manual", count: filtered(all, "steps").length },
      ]} />
      <div ref={box} className={styles.rows} style={{ "--rows": size } as CSSProperties}>
        {fits > 0 && <Rows key={`${show}-${page}`} name="Open decisions" from={turned?.since === current.id ? turned.from : 0} items={decisions.slice((page - 1) * size, page * size)} row={(decision) => (
          <Row href={routes.decision(decision.id)} current={decision.id === current.id} title={decision.title} picture={<CoverStack ids={decision.applications.map((a) => a.id)} />}
            onClick={(event) => { if (event.metaKey || event.ctrlKey || event.shiftKey) return; event.preventDefault(); takeOff(decision.id, event.currentTarget.querySelector("img")); select(decisions.indexOf(decision)); }}
            detail={<>{decision.postponed ? "Put off. " : isSoon(decision.closesAt) && <em className={styles.soon}>Closes {dayInSentence(decision.closesAt)}. </em>}{names(decision.applications.map((a) => a.company))}</>} />
        )} />}
      </div>
      <footer className={styles.foot}>
        <p className={styles.keys}>{decisions.length > 1 && <><kbd>J</kbd><kbd>K</kbd> to move</>}{quick && <>{decisions.length > 1 && ", "}<kbd>1</kbd> to pick</>}</p>
        <Pager page={page} pages={pages} onChange={(to) => setTurned({ page: to, from: to > page ? 1 : -1, since: current.id })} />
      </footer>
    </section>
  );
}
