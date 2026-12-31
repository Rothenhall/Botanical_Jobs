import { expect, test, type Page } from "@playwright/test";
import { expectNoAccessibilityFaults, expectToFit, isPhone, newAccount, setCall } from "./help";

test.use({ timezoneId: "Asia/Kolkata" });

const resume = (name = "resume_product_2026.pdf") => ({ name, mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 sample") });
const heading = (page: Page, name: string) => page.getByRole("heading", { level: 1, name });
const next = (page: Page) => page.getByRole("button", { name: "Continue" });
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });
const says = (page: Page, text: string | RegExp) => expect(page.locator("main p[role=status]")).toHaveText(text);

/** Adds a résumé and stops at a step */
async function goTo(page: Page, step: 1 | 2 | 3 | 4 | 5 | 6 | 7) {
  await page.getByRole("link", { name: "Set up my agent" }).click();
  await expect(heading(page, "Add your résumé")).toBeVisible();
  if (step === 1) return;
  await page.locator("input[type=file]").setInputFiles(resume());
  await expect(page.getByText(/Read\. \d facts found/)).toBeVisible({ timeout: 15_000 });
  const titles = ["Is this right?", "Four quick answers", "What are you looking for?", "Pick your résumé formats", "How much should it do alone?", "Ready to go"];
  for (const title of titles.slice(0, step - 1)) { await next(page).click(); await expect(heading(page, title)).toBeVisible(); }
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Live Activity" })).toBeAttached();
  await newAccount(page);
  await expect(heading(page, "Stop filling in job applications")).toBeVisible();
});

test("any page sends a new account to the welcome page", async ({ page }) => {
  await expect(page).toHaveURL(/\/welcome$/);
  await page.goto("/pipeline");
  await expect(page).toHaveURL(/\/welcome$/);
  await expect(page.getByRole("navigation", { name: "Screens" })).toHaveCount(0);
});

test("someone who is set up can't start over by accident", async ({ page }) => {
  await Promise.all([page.waitForEvent("load"), page.evaluate("sampleData.reset()")]);
  await page.goto("/welcome");
  await expect(page).toHaveURL(/\/$/);
});

test("goes from a résumé to a working agent", async ({ page }) => {
  test.slow();
  await goTo(page, 2);
  await says(page, "Here’s what I found. Fix anything I got wrong.");
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Asha Menon");
  await expect(page.getByText("Check this")).toHaveCount(2);
  await page.getByLabel(/^Location/).fill("Bengaluru, India");
  await expect(page.getByText("Check this")).toHaveCount(1);
  await next(page).click();

  await expect(heading(page, "Four quick answers")).toBeVisible();
  await button(page, "30 days").click();
  await expect(button(page, "30 days")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("group", { name: "What pay do you expect?" }).getByRole("button", { name: "Something else" }).click();
  await page.keyboard.type("₹50 lakh a year");
  await page.keyboard.press("Enter");
  await expect(button(page, "₹50 lakh a year")).toHaveAttribute("aria-pressed", "true");
  await next(page).click();

  await expect(heading(page, "What are you looking for?")).toBeVisible();
  await expect(button(page, "Product engineer")).toHaveAttribute("aria-pressed", "true");
  await button(page, "Remote India").click();
  await page.getByRole("slider", { name: "Minimum pay" }).fill("4000000");
  await expect(page.getByText("₹40 lakh a year")).toBeVisible();
  await next(page).click();

  await page.getByRole("checkbox", { name: "Compact", exact: true }).click();
  await next(page).click();
  await button(page, /Ask only when unsure/).click();
  await page.getByRole("slider", { name: "Daily limit" }).fill("10");
  await next(page).click();

  await says(page, "I found three jobs that fit. Take a look before I start.");
  await button(page, /^Apply to/).first().click();
  await expect(button(page, /^Skipped/)).toHaveCount(1);
  await button(page, "Start with 2 applications").click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText("/ 10")).toBeVisible();

  // What was chosen is what the agent now uses
  await page.goto("/profile");
  if (!isPhone()) await expect(page.getByText("Bengaluru, India")).toBeVisible();
  if (!isPhone()) await expect(page.getByText("30 days", { exact: true })).toBeVisible(); // on a phone it is a few pages on
});

test("going back keeps what was chosen, and a reload stays on the step", async ({ page }) => {
  await goTo(page, 3);
  await button(page, "60 days").click();
  await button(page, "Back").click();
  await expect(heading(page, "Is this right?")).toBeVisible();
  await next(page).click();
  await expect(button(page, "60 days")).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(heading(page, "Four quick answers")).toBeVisible();
  await expect(button(page, "60 days")).toHaveAttribute("aria-pressed", "true");
  await button(page, "Skip").click();
  await expect(heading(page, "What are you looking for?")).toBeVisible();
});

test("someone who left halfway carries on", async ({ page }) => {
  await goTo(page, 2);
  await page.goto("/");
  await page.getByRole("link", { name: "Carry on" }).click();
  await expect(heading(page, "Is this right?")).toBeVisible();
});

test("a link to a later step can't skip the résumé", async ({ page }) => {
  await page.goto("/welcome?step=5");
  await expect(heading(page, "Add your résumé")).toBeVisible();
  await expect(next(page)).toBeDisabled();
});

test("says why a file was refused, and takes another", async ({ page }) => {
  await goTo(page, 1);
  await setCall(page, "uploadDocument", "error");
  await page.locator("input[type=file]").setInputFiles(resume());
  await expect(page.getByRole("alert").filter({ hasText: /\S/ })).toBeVisible();
  await expect(next(page)).toBeDisabled();
  await setCall(page, "uploadDocument", null);
  await page.locator("input[type=file]").setInputFiles(resume("second.pdf"));
  await expect(page.getByText(/facts found/)).toBeVisible({ timeout: 15_000 });
});

test("needs a name, and says when saving failed", async ({ page }) => {
  await goTo(page, 2);
  await page.getByLabel("Name", { exact: true }).fill("");
  await next(page).click();
  await expect(page.getByText("Write your name.")).toBeVisible();
  await page.getByLabel("Name", { exact: true }).fill("Asha M");
  await setCall(page, "saveProfile", "error");
  await next(page).click();
  await expect(page.locator("footer").getByRole("alert")).toHaveText(/\S/);
  await setCall(page, "saveProfile", null);
  await next(page).click();
  await expect(heading(page, "Four quick answers")).toBeVisible();
});

test("starts without first matches", async ({ page }) => {
  await goTo(page, 6);
  await setCall(page, "findFirstMatches", "empty");
  await next(page).click();
  await says(page, "Nothing fits yet. Start me, and I’ll keep looking.");
  await button(page, "Start looking for jobs").click();
  await expect(page).toHaveURL(/\/$/);
});

test("can look again when the search failed", async ({ page }) => {
  await goTo(page, 6);
  await setCall(page, "findFirstMatches", "error");
  await next(page).click();
  await expect(page.getByText("The first jobs didn’t load.")).toBeVisible({ timeout: 15_000 });
  await setCall(page, "findFirstMatches", null);
  await button(page, "Try again").click();
  await expect(button(page, "Start with 3 applications")).toBeVisible();
});

test("every step can be used with a keyboard", async ({ page }) => {
  test.skip(isPhone(), "Phones have no keyboard");
  await goTo(page, 3);
  await page.keyboard.press("Tab");
  await expect(button(page, "Right away")).toBeFocused();
});

for (const [step, name] of [[1, "résumé"], [3, "questions"], [5, "formats"], [7, "first jobs"]] as const) {
  test(`${name}: fits every screen, and has no accessibility faults`, async ({ page }) => {
    test.slow();
    await goTo(page, step);
    if (step === 7) await expect(button(page, /^Start with/)).toBeVisible();
    await expectNoAccessibilityFaults(page);
    await expectToFit(page, () => expect(page.getByRole("button", { name: "Back" })).toBeVisible());
  });
}

test("the welcome page fits every screen, and has no accessibility faults", async ({ page }) => {
  await expectNoAccessibilityFaults(page);
  await expectToFit(page, () => expect(page.getByRole("link", { name: "Set up my agent" })).toBeVisible());
});
