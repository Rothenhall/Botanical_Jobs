"use client";

import { useQuery } from "@tanstack/react-query";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import ask from "@/assets/tile-ask.webp";
import done from "@/assets/tile-done.webp";
import hand from "@/assets/tile-hand.webp";
import play from "@/assets/tile-play.webp";
import { queries } from "@/api/queries";
import { Button } from "@/components/button/button";
import { RollingNumber } from "@/components/number/number";
import { Bone } from "@/components/skeleton/skeleton";
import { classes } from "@/lib/classes";
import { routes } from "@/lib/routes";
import styles from "./today.module.css";

/** Today at a glance: four counts, each opening its list */
export function Today() {
  const { data, isError, isFetching, refetch } = useQuery(queries.overview());
  const tiles: { look: string; label: string; short?: string; value: number | undefined; art: StaticImageData; href: string }[] = [
    { look: styles.play, label: "Applying now", value: data?.applyingNow, art: play, href: routes.pipelineFor("applying") },
    // A filled-in application waiting for an OK is also a step only the person can do
    { look: styles.hand, label: "Manual steps", value: data && data.manualSteps + data.awaitingApproval, art: hand, href: routes.attentionFor("steps") },
    { look: styles.ask, label: "Unanswered questions", short: "Questions", value: data?.unansweredQuestions, art: ask, href: routes.attentionFor("questions") },
    { look: styles.done, label: "Submitted today", value: data?.submittedToday, art: done, href: routes.pipelineFor("today") },
  ];
  return (
    <section className={styles.today} aria-label="Today at a glance">
      {isError && !data
        ? <p className={styles.failed} role="alert">Today’s counts didn’t load. <Button icon="again" busy={isFetching} onClick={() => refetch()}>Try again</Button></p>
        : tiles.map(({ look, label, short, value, art, href }) => (
          <Link key={label} data-panel className={classes(styles.tile, look)} href={href} aria-busy={value === undefined}>
            <b>{value === undefined ? <Bone width={34} height={34} /> : <RollingNumber value={value} from={0} />}</b>
            <span>{short ? <><span className={styles.long}>{label}</span><span className={styles.short}>{short}</span></> : label}</span>
            <Image src={art} alt="" width={116} height={116} />
          </Link>
        ))}
    </section>
  );
}
