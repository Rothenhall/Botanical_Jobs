import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { expectInPlace, emptyAccount } from "./help";

// Every test starts with a fresh browser, so the sample data starts over each time.
const list = (page: Page, name: string) => page.getByRole("list", { name, exact: true }).filter({ visible: true });
const count = (page: Page, name: RegExp) => page.getByRole("region", { name: "Today at a glance" }).getByRole("link", { name });
const isPhone = () => test.info().project.name === "phone";

test("shows the application in progress, today's counts and what needs you", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Running", { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "Current application" }).getByRole("heading")).toHaveText("Fieldnote");
  await expect(count(page, /Submitted today/)).toHaveText(/^8/);
  await expect(count(page, /Manual steps/)).toHaveAttribute("href", "/attention?show=steps");
  await expect(list(page, "Needs attention").getByRole("listitem").first()).toContainText("Prove you’re a person");
  await expect(page.getByRole("navigation").getByRole("link", { name: "Needs Attention, 10 open items" })).toBeVisible();
});

test("fits the window at every size, without scrolling", async ({ page }) => {
  test.skip(isPhone(), "Sizes are set here");
  await page.goto("/");
  await expect(list(page, "Needs attention").getByRole("listitem").first()).toBeVisible();
  for (const [width, height] of [[1720, 1000], [1440, 900], [1280, 720], [1366, 660], [1024, 768], [820, 1180], [768, 1024], [430, 932], [390, 844], [360, 740]]) {
    await page.setViewportSize({ width, height });
    // New rows rise into place first, so this waits until nothing is cut off, and fails if something stays that way
    await expect.poll(() => page.evaluate(() => {
      const screen = document.querySelector("#screen")!, found: string[] = [];
      if (screen.scrollHeight > screen.clientHeight + 1) found.push(`the screen scrolls by ${screen.scrollHeight - screen.clientHeight}`);
      for (const item of screen.querySelectorAll("button, a, h2")) {
        const box = item.getBoundingClientRect(), panel = item.closest("section")?.getBoundingClientRect();
        if (box.width && panel && (box.right > panel.right + 1 || box.bottom > panel.bottom + 1)) found.push(`"${item.textContent || item.getAttribute("aria-label")}" is cut off`);
      }
      return found;
    }), { message: `${width} x ${height}`, timeout: 3000 }).toEqual([]);
  }
});

test("rows end up in place on a slow computer, when the space changes while they move", async ({ page }) => {
  test.skip(isPhone(), "Sizes are set here");
  test.slow();
  await (await page.context().newCDPSession(page)).send("Emulation.setCPUThrottlingRate", { rate: 5 });
  for (const pause of [300, 600]) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(list(page, "Coming up").getByRole("listitem").first()).toBeVisible({ timeout: 25_000 });
    await page.waitForTimeout(pause);
    // The chat takes the third list away, and a wider window brings it back
    await page.getByRole("button", { name: "Agent", exact: true }).click();
    await page.setViewportSize({ width: 1720, height: 1000 });
    await page.waitForTimeout(2_000);
    for (const row of await list(page, "Coming up").getByRole("listitem").all()) await expectInPlace(row);
  }
});

test("does not move while it loads", async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { shift: number }).shift = 0;
    new PerformanceObserver((all) => { for (const entry of all.getEntries()) (window as unknown as { shift: number }).shift += (entry as unknown as { value: number }).value; }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto("/");
  await expect(list(page, "Needs attention").getByRole("listitem").first()).toContainText("Prove");
  await page.waitForTimeout(800);
  expect(await page.evaluate(() => (window as unknown as { shift: number }).shift)).toBeLessThan(0.02);
});

test("pauses, resumes and stops the agent", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByText("Paused", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("On hold")).toBeVisible();
  await page.getByRole("button", { name: "Resume" }).click();
  await expect(page.getByText("Running", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Stop all" }).click();
  await expect(page.getByText("Stopping…")).toBeVisible();
  await expect(page.getByText("Stopped", { exact: true })).toBeVisible({ timeout: 12_000 });
  await expect(page.getByRole("button", { name: "Stop all" })).toBeDisabled();
});

test("Stop wins over a Resume that arrives late", async ({ page }) => {
  test.setTimeout(45_000);
  await page.goto("/?sample=resumeAgent:slow"); // it arrives after 5 seconds
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByText("Paused", { exact: true }).first()).toBeVisible();
  const arrived = page.waitForResponse(/agent\/resume/);
  await page.getByRole("button", { name: "Resume" }).click();
  await page.getByRole("button", { name: "Stop all" }).click();
  await arrived;
  await page.waitForTimeout(1500);
  await expect(page.getByText("Stopped", { exact: true })).toBeVisible({ timeout: 8_000 });
  await page.waitForTimeout(5000); // and it stays stopped
  await expect(page.getByText("Stopped", { exact: true })).toBeVisible();
});

test("says why a control did not work, and puts the status back", async ({ page }) => {
  await page.goto("/?sample=pauseAgent:error");
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByText("Something went wrong on our side. Try again.")).toBeVisible();
  await expect(page.getByText("Running", { exact: true })).toBeVisible();
});

test("removes a job from Up next, and brings it back with Undo", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Up next/ }).filter({ visible: true }).click();
  const first = list(page, "Up next").getByRole("listitem").first(), name = await first.locator("b").innerText();
  await first.getByRole("button", { name: `Don’t apply to ${name}` }).click();
  await expect(page.getByText(`The agent won’t apply to ${name}.`)).toBeVisible();
  await expect(first.locator("b")).not.toHaveText(name);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("Undone.")).toBeVisible();
  await expect(first.locator("b")).toHaveText(name);
});

test("turns the pages of a list", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "Needs attention" }), first = list(page, "Needs attention").getByRole("listitem").first(), before = await first.innerText();
  await expect(section.getByRole("button", { name: "Previous page" })).toBeDisabled();
  await section.getByRole("button", { name: "Next page" }).click();
  await expect(section.getByText(/^2 of/)).toBeVisible();
  await expect(first).not.toHaveText(before);
});

test("each part fails on its own, and Try again brings it back", async ({ page }) => {
  await page.goto("/?sample=listDecisions:error,getOverview:error");
  const needs = page.getByRole("region", { name: "Needs attention" });
  await expect(needs.getByRole("alert")).toContainText("Needs attention didn’t load.", { timeout: 15_000 });
  await expect(page.getByText("Today’s counts didn’t load.")).toBeVisible();
  await expect(page.getByRole("region", { name: "Current application" }).getByRole("heading")).toHaveText("Fieldnote");
  await page.evaluate(() => (window as unknown as { sampleData: { set: (id: string, mode: null) => void } }).sampleData.set("listDecisions", null));
  await needs.getByRole("button", { name: "Try again" }).click();
  await expect(list(page, "Needs attention").getByRole("listitem").first()).toContainText("Prove you’re a person");
});

test("a new account sees what will appear, not blank boxes", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Running", { exact: true })).toBeVisible();
  await emptyAccount(page);
  await expect(page.getByText("Nothing needs you right now.")).toBeVisible();
  await expect(page.getByRole("region", { name: "Current application" }).getByRole("heading")).toHaveText("Paused");
  await expect(page.getByRole("button", { name: "Resume the agent" })).toBeVisible();
});

test("asks for hidden lists only when they are opened", async ({ page }) => {
  test.skip(!isPhone(), "Only phones show one list at a time");
  const asked: string[] = [];
  page.on("request", (request) => asked.push(request.url()));
  await page.goto("/");
  await expect(list(page, "Needs attention").getByRole("listitem").first()).toBeVisible();
  expect(asked.filter((url) => url.includes("/activity"))).toEqual([]);
  await page.getByRole("button", { name: "Activity", exact: true }).filter({ visible: true }).click();
  await expect(list(page, "Recent activity").getByRole("listitem").first()).toBeVisible();
});

test("has no accessibility faults a machine can find, and no errors in the console", async ({ page }) => {
  const errors: string[] = [];
  // Next.js fetches the styles of nearby screens early, and Chrome notes when they are not used within seconds. That is on purpose.
  page.on("console", (message) => { if (["error", "warning"].includes(message.type()) && !message.text().includes("was preloaded using link preload")) errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(list(page, "Needs attention").getByRole("listitem").first()).toBeVisible();
  await page.waitForTimeout(600);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  expect(errors).toEqual([]);
});
