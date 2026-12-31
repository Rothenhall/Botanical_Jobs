import { ButtonLink } from "@/components/button/button";
import { routes } from "@/lib/routes";
import styles from "./not-built-yet.module.css";

/** Temporary. Stands in for a screen until it is built, so every link leads somewhere. */
export const NotBuiltYet = ({ name }: { name: string }) => (
  <div className={styles.page}><h1>{name}</h1><p>This screen isn’t built yet.</p><ButtonLink href={routes.live}>Back to Live Activity</ButtonLink></div>
);
