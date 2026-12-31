import Image from "next/image";
import { classes } from "@/lib/classes";
import styles from "./cover.module.css";

const COVERS = 31; // public/covers/01.webp to 31.webp

const TINTS = [0, 0, 160, 300]; // turns of the colour wheel, so two applications rarely look the same

function pick(id: string) {
  let hash = 0x811c9dc5; // FNV-1a: spreads similar ids far apart
  for (const letter of id) hash = Math.imul(hash ^ letter.charCodeAt(0), 0x01000193) >>> 0;
  return { file: String((hash % COVERS) + 1).padStart(2, "0"), tint: TINTS[(hash >>> 8) % TINTS.length] };
}

/** The picture for one application. The same application always gets the same one. It is not the company's logo. */
export function Cover({ id, className }: { id: string; className?: string }) {
  const { file, tint } = pick(id);
  return <Image className={classes(styles.cover, className)} style={tint ? { filter: `hue-rotate(${tint}deg)` } : undefined} src={`/covers/${file}.webp`} alt="" width={480} height={480} unoptimized />;
}

/** One decision can be about several applications: shows the first two */
export const CoverStack = ({ ids }: { ids: string[] }) => (
  <span className={styles.stack}>{ids.slice(0, 2).map((id) => <Cover key={id} id={id} />)}</span>
);
