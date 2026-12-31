import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

/** What every screen is checked for, in one place */

export const isPhone = () => test.info().project.name === "phone";

export const sizes = [[1720, 1000], [1440, 900], [1280, 720], [1366, 660], [1024, 768], [768, 1024], [430, 932], [390, 844], [360, 740]] as const;

interface SampleData { set: (id: string, mode: "error" | "offline" | "slow" | "empty" | null) => void; newAccount: () => void; emptyAccount: () => void; reset: () => void }
const sampleData = async (page: Page, run: (data: SampleData) => void) => { await page.waitForFunction("window.sampleData"); return page.evaluate(`(${run})(window.sampleData)`); };

/** Breaks one call while the page is open, or puts it right again with `null` */
export const setCall = async (page: Page, id: string, mode: "error" | "offline" | "slow" | "empty" | null) => { await page.waitForFunction("window.sampleData"); return page.evaluate(([call, how]) => (window as unknown as { sampleData: SampleData }).sampleData.set(call!, how as null), [id, mode] as const); };

/** Starts over as someone who has just signed up. The page loads again. */
export const newAccount = (page: Page) => Promise.all([page.waitForEvent("load"), sampleData(page, (data) => data.newAccount())]);

/** Starts over as someone who is set up, but has nothing found, sent or saved yet. The page loads again. */
export const emptyAccount = (page: Page) => Promise.all([page.waitForEvent("load"), sampleData(page, (data) => data.emptyAccount())]);

/** The page never scrolls, and nothing in it is cut off */
export const faults = (page: Page) => page.evaluate(() => {
  const screen = document.querySelector("#screen")!, found: string[] = [];
  if (screen.scrollHeight > screen.clientHeight + 1) {
    const end = screen.getBoundingClientRect().bottom, deepest = [...screen.querySelectorAll("*")].filter((it) => it.getBoundingClientRect().bottom > end + 1).map((it) => `${it.tagName} ${it.className}`).slice(0, 4);
    found.push(`the screen scrolls by ${screen.scrollHeight - screen.clientHeight}: ${deepest.join(", ")}`);
  }
  if (document.documentElement.scrollWidth > innerWidth) found.push("the page is wider than the window");
  const scrolls = (it: Element | null): boolean => Boolean(it && it !== screen && (/auto|scroll/.test(getComputedStyle(it).overflowY) || scrolls(it.parentElement)));
  for (const it of screen.querySelectorAll("button, a, input")) {
    const box = it.getBoundingClientRect(), name = it.textContent || it.getAttribute("aria-label");
    if (box.width <= 2 || getComputedStyle(it).visibility === "hidden") continue;
    const panel = it.closest("section")?.getBoundingClientRect();
    if (panel && panel.width > 2 && (box.right > panel.right + 1 || box.left < panel.left - 1)) found.push(`"${name}" sticks out of its panel`);
    if (box.right > innerWidth + 1 || (box.bottom > innerHeight + 1 && !scrolls(it)) || (it.tagName === "BUTTON" && it.scrollWidth > it.clientWidth + 1)) found.push(`"${name}" is cut off`);
  }
  return found;
});

/** Nothing is left over from a movement: it is not shifted, shrunk or faded */
export const expectInPlace = (part: Locator) => expect.poll(() => part.evaluate((it) => { const { transform, opacity } = getComputedStyle(it); return `${transform} ${opacity}`; })).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\)) 1$/);

/** Checks the page as it is now at every size, and lists every size that is wrong */
export async function expectToFit(page: Page, ready: () => Promise<unknown>) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await ready();
    await page.waitForTimeout(150);
    // A row that is on its way out may still be there for a moment
    await expect.configure({ soft: true }).poll(() => faults(page), { message: `${width} x ${height}`, timeout: 3_000 }).toEqual([]);
  }
}

export async function expectNoAccessibilityFaults(page: Page) {
  await page.waitForTimeout(700); // what fades in has too little contrast until it is there. Examples in empty fields never stop fading, so they are left out
  expect((await new AxeBuilder({ page }).exclude("[data-hint]").analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
}

/** Moves a finger over something. Playwright can tap, but not swipe. */
export const swipe = (part: Locator, dx: number, dy = 0) => part.evaluate(async (element, [x, y]) => {
  const box = element.getBoundingClientRect(), from = { x: box.left + box.width / 2, y: box.top + 20 };
  const send = (type: string, at: number, target: EventTarget) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: "touch", pointerId: 7, isPrimary: true, clientX: from.x + x! * at, clientY: from.y + y! * at }));
  send("pointerdown", 0, element);
  for (let i = 1; i <= 8; i++) { await new Promise((done) => setTimeout(done, 16)); send("pointermove", i / 8, document); }
  send("pointerup", 1, document);
}, [dx, dy]);
