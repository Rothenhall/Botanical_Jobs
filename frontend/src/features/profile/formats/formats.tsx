"use client";

import { useQuery } from "@tanstack/react-query";
import { queries } from "@/api/queries";
import { useFormatPicks } from "@/api/use-format-picks";
import { Button, IconButtonLink } from "@/components/button/button";
import { FormatPicker } from "@/components/formats/format-picker";
import { Icon } from "@/components/icon/icon";
import { Failed } from "@/components/notice/notice";
import { routes } from "@/lib/routes";
import styles from "./formats.module.css";

/** The layouts the agent may write résumés in. Every tick saves itself. */
export function Formats() {
  const saved = useQuery(queries.profile()), save = useFormatPicks();
  const picks = save.picks ?? saved.data?.formats;
  return (
    <div className={styles.page}>
      <header>
        <IconButtonLink icon="left" label="Back to Profile" href={routes.preferences} />
        <div><h1>Résumé formats</h1><p>For each job, the agent writes a new résumé in one of your picks.</p></div>
        <div className={styles.status} role="status">{save.failed ? <><b>Your picks aren’t saved</b><Button size="small" onClick={save.again}>Try again</Button></> : save.saving ? "Saving" : save.picks ? <><Icon name="check" />Saved</> : null}</div>
      </header>
      <div className={styles.rest}>{saved.isError && !picks ? <Failed what="Your picks" error={saved.error} onRetry={() => saved.refetch()} retrying={saved.isFetching} /> : <FormatPicker picks={picks} onChange={save.change} />}</div>
    </div>
  );
}
