import { AgentCheck } from "./agent-check";
import styles from "./page.module.css";

// Temporary. Live Activity takes this address when the first screens are built.
export default function Page() {
  return (
    <main className={styles.page}>
      {/* eslint-disable-next-line @next/next/no-img-element -- two fixed sizes, nothing to optimise */}
      <img src="/brand/botanical-lockup-1x.png" srcSet="/brand/botanical-lockup-1x.png 1x, /brand/botanical-lockup-2x.png 2x" width={176} height={34} alt="botanical." />
      <h1>The base is ready</h1>
      <p>No screens are built yet. This line comes through the API:</p>
      <AgentCheck />
    </main>
  );
}
