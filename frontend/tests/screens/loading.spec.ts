import { expect, test } from "@playwright/test";

type Watched = Window & { moved: number; watching: boolean };

/** Answers never arrive together. Here each call takes its own time, and nothing that is already there may jump. */
for (const [path, name] of [["/", "Live Activity"], ["/attention", "Needs Attention"], ["/pipeline", "Pipeline"], ["/pipeline?view=list", "Pipeline as a list"], ["/pipeline/marlowe", "Application details"], ["/pipeline/results", "Results"], ["/profile", "Profile"], ["/profile/formats", "Résumé formats"]]) {
  test(`${name} does not move while it loads`, async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as Watched, real = window.fetch; let calls = 0;
      window.fetch = async (...input) => { const slow = String((input[0] as Request).url ?? input[0]).includes("/api/"); if (slow) await new Promise((go) => setTimeout(go, (calls++ * 370) % 1_300)); return real(...input); };
      w.moved = 0;
      new PerformanceObserver((all) => { for (const entry of all.getEntries() as unknown as { value: number; sources: { node: Element }[] }[]) { w.moved += entry.value; console.log(`moved ${entry.value.toFixed(3)}: ${entry.sources.map((s) => (s.node as HTMLElement)?.className).join(" | ")}`); } }).observe({ type: "layout-shift", buffered: true });
    });
    const seen: string[] = [];
    page.on("console", (message) => { if (message.text().startsWith("moved")) seen.push(message.text()); });
    await page.goto(path);
    await page.waitForTimeout(3_500);
    expect(await page.evaluate(() => (window as unknown as Watched).moved), seen.join("\n")).toBeLessThan(0.02);
  });
}
