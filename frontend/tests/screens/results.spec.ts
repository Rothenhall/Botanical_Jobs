import { expect, test, type Page } from "@playwright/test";
import { expectNoAccessibilityFaults, expectToFit, isPhone, emptyAccount, setCall } from "./help";

const open = async (page: Page, more = "") => { await page.goto(`/pipeline/results${more}`); await expect(page.getByRole("heading", { name: "Pipeline" })).toBeVisible(); };
const chart = (page: Page) => page.getByRole("group", { name: /^Chart\./ });

test("answers whether a better match gets more replies", async ({ page }) => {
  await open(page);
  await expect(page.getByRole("heading", { name: "Does a better match get more replies?" })).toBeVisible();
  await expect(page.getByText(/^At 90% and up, \d+ of \d+ got a reply/)).toBeAttached();
  await chart(page).focus();
  await page.keyboard.press("ArrowRight");
  await expect(chart(page)).toContainText(/Under 75% match: \d+ sent, \d+ got a reply/);
  await page.keyboard.press("ArrowRight");
  await expect(chart(page)).toContainText("75 to 79% match");
});

test("the same numbers are there as a table", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Table", exact: true }).click();
  await expect(page.getByRole("row", { name: /90% match and up/ })).toBeVisible();
  await page.getByRole("button", { name: "Day", exact: true }).click();
  await expect(page.getByRole("row").nth(1)).toContainText("Today so far");
  await expect(page.getByRole("row")).toHaveCount(15);
  await page.getByRole("button", { name: "30 days" }).click();
  await expect(page.getByRole("row")).toHaveCount(31);
});

test("days, lines and the daily limit", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Day", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Applications by day" })).toBeVisible();
  await page.getByRole("button", { name: "Show daily limit" }).click();
  await expect(chart(page).getByText("Daily limit")).toBeVisible();
  await page.getByRole("button", { name: "Line", exact: true }).click();
  // One of the two always stays
  await page.getByRole("button", { name: "Hide Sent" }).click();
  await expect(page.getByRole("button", { name: "Show Sent" })).toBeVisible();
  await page.getByRole("button", { name: "Hide Got a reply" }).click();
  await expect(page.getByRole("button", { name: "Hide Got a reply" })).toBeVisible();
});

test("shows where every application stands, and goes back to the board", async ({ page }) => {
  await open(page);
  const where = page.getByRole("region", { name: "Where they stand" });
  await expect(where.getByRole("listitem")).toHaveCount(5);
  await page.getByRole("group", { name: "Layout" }).getByRole("button", { name: "Board" }).click();
  await expect(page).toHaveURL(/\/pipeline$/);
});

test("nothing sent yet, and a failure", async ({ page }) => {
  await open(page, "?sample=getResults:error");
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await setCall(page, "getResults", null);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(chart(page)).toBeVisible();
  await open(page);
  await emptyAccount(page);
  await open(page);
  await expect(page.getByText(/^Nothing sent yet/)).toBeVisible();
});

test("fits the window at every size", async ({ page }) => {
  test.skip(isPhone(), "Sizes are set here");
  await expectToFit(page, async () => { await open(page); await expect(chart(page)).toBeVisible(); });
});

test("has no accessibility faults", async ({ page }) => {
  await open(page);
  await expect(chart(page)).toBeVisible();
  await expectNoAccessibilityFaults(page);
  await page.getByRole("button", { name: "Table", exact: true }).click();
  await expectNoAccessibilityFaults(page);
});
