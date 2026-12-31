import { expect, test } from "@playwright/test";
import { expectToFit, isPhone } from "./help";

/**
 * Real companies have longer names than the sample, and real lists more pages.
 * This writes the longest likely words and numbers over what is on screen, and checks that everything still fits.
 */
const stretch = () => {
  const write = (selector: string, text: string) => document.querySelectorAll(selector).forEach((it) => { if (it.textContent !== text) it.textContent = text; });
  write("#screen [aria-label^='Choose '] > span[aria-live]", "88 of 88");
  write("#screen [aria-pressed] b, #screen [aria-pressed] span > b", "88");
  write("#screen section[aria-label='Current application'] h2", "Hammersmith & Fulham Healthcare Partners");
  write("#screen section[aria-label='Current application'] h2 + p > span:first-child", "Senior Principal Product Infrastructure Engineer, Growth");
};

for (const [path, name] of [["/", "Live Activity"], ["/attention", "Needs Attention"], ["/pipeline", "Pipeline"], ["/pipeline?view=list", "Pipeline as a list"], ["/profile", "Profile"]]) {
  for (const chat of [false, true]) test(`${name} fits long names and big numbers${chat ? ", beside the chat" : ""}`, async ({ page }) => {
    test.skip(isPhone(), "Sizes are set here");
    test.slow();
    await page.goto(path);
    await expect(page.locator("#screen").getByRole("listitem").filter({ visible: true }).first()).toBeVisible();
    if (chat) await page.getByRole("button", { name: "Agent", exact: true }).click();
    await page.evaluate(`setInterval(${stretch}, 30)`); // the page writes over it when something changes
    await expectToFit(page, () => page.waitForTimeout(100));
  });
}
