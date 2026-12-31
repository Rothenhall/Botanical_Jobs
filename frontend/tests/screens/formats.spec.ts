import { expect, test, type Page } from "@playwright/test";
import { expectNoAccessibilityFaults, expectToFit, isPhone, setCall } from "./help";

const card = (page: Page, name: string) => page.getByRole("checkbox", { name, exact: true });
const dialog = (page: Page) => page.getByRole("dialog");
/** A small picture that a browser can open */
const picture = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

test.beforeEach(async ({ page }) => { await page.goto("/profile/formats"); await expect(card(page, "Classic")).toBeVisible(); });

test("saves every tick, and keeps it", async ({ page }) => {
  await card(page, "Compact").click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "3 picked" })).toBeVisible();
  await page.reload();
  await expect(card(page, "Compact")).toBeChecked();
});

test("a tick made just before leaving is saved too", async ({ page }) => {
  await card(page, "Compact").click();
  await page.getByRole("link", { name: "Back to Profile" }).click();
  await expect(page.getByRole("button", { name: /Résumé formats 3 picked/ })).toBeVisible();
});

test("keeps at least one", async ({ page }) => {
  await card(page, "Classic").click();
  await card(page, "Engineering one-page").click();
  await expect(page.getByText("Keep at least one. Pick another first.")).toBeVisible();
  await expect(card(page, "Engineering one-page")).toBeChecked();
});

test("can’t be ticked before the saved picks are known", async ({ page }) => {
  await setCall(page, "getProfile", "slow");
  await page.reload();
  await expect(page.getByRole("button", { name: "0 picked" })).toBeDisabled();
  await expect(card(page, "Classic")).toHaveCount(0);
  await expect(card(page, "Classic")).toBeChecked({ timeout: 10_000 });
});

test("filters, and says when nothing matches", async ({ page }) => {
  await page.getByRole("button", { name: "Show 1 column, no photo" }).click();
  await expect(card(page, "Left sidebar")).toBeHidden();
  await page.getByRole("button", { name: "2 picked" }).click();
  await expect(page.getByText("2 of 25")).toBeVisible();
  await page.getByRole("button", { name: "2 pages" }).click();
  await expect(page.getByText("No format matches")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByText("25 formats")).toBeVisible();
});

test("looks at one after another, larger", async ({ page }) => {
  await page.getByRole("button", { name: "View Classic larger" }).click();
  await expect(dialog(page).getByRole("img", { name: "Page 1 of the Classic format" })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(dialog(page).getByRole("heading", { name: "Compact" })).toBeVisible();
  await dialog(page).getByRole("button", { name: "Pick this format" }).click();
  await expect(dialog(page).getByRole("button", { name: /Compact is picked/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(card(page, "Compact")).toBeChecked();
});

test("adds, replaces and removes a photo", async ({ page }) => {
  await page.getByLabel("Add a photo").setInputFiles({ name: "me.png", mimeType: "image/png", buffer: picture });
  await expect(page.getByRole("img", { name: "Your photo" })).toBeVisible();
  await page.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByRole("button", { name: "Add a photo" })).toBeVisible();
  await page.getByLabel("Add a photo").setInputFiles({ name: "me.png", mimeType: "image/png", buffer: Buffer.from("not a picture") });
  await expect(page.getByText("That picture couldn’t be opened. Try a JPEG or PNG.")).toBeVisible();
});

test("a photo that wasn’t saved can be sent again", async ({ page }) => {
  await setCall(page, "savePhoto", "error");
  await page.getByLabel("Add a photo").setInputFiles({ name: "me.png", mimeType: "image/png", buffer: picture });
  await expect(page.getByText("Your photo wasn’t saved.")).toBeVisible();
  await setCall(page, "savePhoto", null);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("img", { name: "Your photo" })).toBeVisible();
});

test("says when picks aren’t saved", async ({ page }) => {
  await setCall(page, "saveFormatPicks", "error");
  await card(page, "Compact").click();
  await expect(page.getByText("Your picks aren’t saved")).toBeVisible();
  await setCall(page, "saveFormatPicks", null);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
});

test("one preview, or the whole list, can be asked for again", async ({ page }) => {
  await page.goto("/profile/formats?sample=getFormatPreview:error");
  await expect(page.getByText("Preview didn’t load").first()).toBeVisible();
  await setCall(page, "getFormatPreview", null);
  await page.getByRole("button", { name: "Load the Classic preview again" }).click();
  await expect(page.getByRole("button", { name: "View Classic larger" })).toBeVisible();
  await page.goto("/profile/formats?sample=listFormats:error");
  await expect(page.getByText("The formats didn’t load")).toBeVisible();
  await setCall(page, "listFormats", null);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(card(page, "Classic")).toBeVisible();
});

test("fits every size", async ({ page }) => {
  test.skip(isPhone(), "Sizes are set here");
  await expectToFit(page, () => expect(card(page, "Classic")).toBeVisible());
});

test("has no accessibility faults", async ({ page }) => {
  await expectNoAccessibilityFaults(page);
  await page.getByRole("button", { name: "View Classic larger" }).click();
  await expectNoAccessibilityFaults(page);
});
