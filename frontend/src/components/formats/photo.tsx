"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef } from "react";
import { answer, api } from "@/api/client";
import { queries } from "@/api/queries";
import { shrinkPicture } from "@/lib/shrink-picture";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import styles from "./formats.module.css";

class CannotOpen extends Error { constructor() { super("That picture couldn’t be opened. Try a JPEG or PNG."); } }

/** The person's photo, for the formats that have a place for one. `wanted` is how many of their picks do. */
export function Photo({ wanted }: { wanted: number }) {
  const client = useQueryClient(), saved = useQuery(queries.photo()), files = useRef<HTMLInputElement>(null), key = queries.photo().queryKey;
  const address = useMemo(() => (saved.data ? URL.createObjectURL(saved.data) : null), [saved.data]);
  useEffect(() => () => { if (address) URL.revokeObjectURL(address); }, [address]);

  const save = useMutation({
    mutationFn: async (file: Blob) => {
      const small = await shrinkPicture(file).catch(() => { throw new CannotOpen(); });
      await answer(api.PUT("/photo", { body: small as never, bodySerializer: (body: unknown) => body as Blob, headers: { "Content-Type": "image/jpeg" } }));
      return small;
    },
    onSuccess: (small) => client.setQueryData(key, small),
  });
  const remove = useMutation({ mutationFn: () => answer(api.DELETE("/photo")), onSuccess: () => client.setQueryData(key, null) });
  const put = (file: Blob) => { remove.reset(); save.mutate(file); }, takeAway = () => { save.reset(); remove.mutate(); };

  const busy = save.isPending ? "Saving" : remove.isPending ? "Removing" : null;
  return (
    <section className={styles.photo} aria-label="Your photo">
      <div className={styles.who}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <span className={styles.face} data-busy={busy ? true : undefined}>{address ? <img src={address} alt="Your photo" /> : <Icon name="profile" size={30} />}</span>
        <h2>Your photo <small>Optional</small></h2>
        <div>
          {busy ? <p role="status">{busy}</p> : (
            <>
              <Button size="small" onClick={() => files.current?.click()}>{address ? "Replace" : "Add a photo"}</Button>
              {address && <Button size="small" look="outline" onClick={takeAway}>Remove</Button>}
            </>
          )}
        </div>
        <input ref={files} type="file" hidden accept="image/*" aria-label={address ? "Replace your photo" : "Add a photo"} onChange={(event) => { const [file] = event.target.files ?? []; event.target.value = ""; if (file) put(file); }} />
      </div>
      {save.error instanceof CannotOpen ? <p className={styles.wrong} role="alert">{save.error.message}</p>
        : save.error ? <p className={styles.wrong} role="alert">Your photo wasn’t saved. <button type="button" className={styles.link} onClick={() => put(save.variables!)}>Try again</button></p>
        : remove.error ? <p className={styles.wrong} role="alert">Your photo wasn’t removed. <button type="button" className={styles.link} onClick={takeAway}>Try again</button></p>
        : !address && wanted > 0 && !busy && !saved.isPending ? <p className={styles.hint}>{wanted === 1 ? "One of your picks has" : `${wanted} of your picks have`} a place for a photo.</p> : null}
      <p className={styles.custom}>The agent follows each country’s custom.</p>
      <dl>
        <div><dt>Photo left off</dt><dd>US, Canada, UK, Ireland, Australia, New Zealand, or when the country isn’t known</dd></div>
        <div><dt>Photo used, if you add one</dt><dd>Germany, Austria, Switzerland, France and the Gulf</dd></div>
      </dl>
    </section>
  );
}
