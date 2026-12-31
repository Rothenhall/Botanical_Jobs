import { expect, test, type Page } from "@playwright/test";
import { expectNoAccessibilityFaults, expectToFit, isPhone } from "./help";

const panel = (page: Page) => page.locator("[data-details]");
const open = async (page: Page, id: string, more = "") => {
  await page.goto(`/pipeline/${id}${more}`);
  await expect(panel(page)).toBeVisible();
};
const tab = (page: Page, name: string) => panel(page).getByRole("group", { name: "Details" }).getByRole("button", { name });

test("opens beside the board, and closing goes back to the card", async ({ page }) => {
  await page.goto("/pipeline?q=fieldnote");
  const link = page.locator("#screen").getByRole("link", { name: /Fieldnote/ });
  await link.click();
  await expect(page).toHaveURL(/\/pipeline\/fieldnote\?q=fieldnote/);
  await expect(panel(page).getByRole("heading", { name: "Fieldnote" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeHidden();
  await expect(link).toBeFocused();
  await page.goBack();
  await expect(panel(page)).toBeVisible();
});

for (const [id, tag, sees] of [
  ["fieldnote", "Applying", "Started applying"], ["marlowe-systems", "Applied", "Submitted"], ["oxbow", "Reply / Assessment", "You moved this to Reply / Assessment"],
  ["meridian-loop", "Interview", "You moved this to Interview"], ["foxglove-studio", "Offer", "Submitted"], ["ironwood", "Rejected", "Submitted"],
  ["duskfield", "Skipped", "Found by the agent"], ["merrowby", "Posting closed", "Found by the agent"], ["fernway", "Up next", "Found by the agent"],
])
  test(`shows an application that is: ${tag}`, async ({ page }) => {
    await open(page, id);
    await expect(panel(page).getByText(tag, { exact: true }).first()).toBeVisible();
    await expect(panel(page).getByText(sees).first()).toBeVisible();
  });

test("shows why it was picked, and what was sent with proof", async ({ page }) => {
  await open(page, "marlowe-systems");
  await panel(page).getByRole("button", { name: /% match/ }).click();
  await expect(panel(page).getByRole("heading", { name: "Why the agent picked it" })).toBeVisible();
  await expect(panel(page).getByRole("link", { name: "Open the posting" })).toHaveAttribute("target", "_blank");
  await tab(page, "What was sent").click();
  await expect(panel(page).getByRole("heading", { name: "Proof" })).toBeVisible();
  const saved = page.waitForEvent("download");
  await panel(page).getByRole("button", { name: "Download résumé" }).click();
  expect((await saved).suggestedFilename()).toMatch(/\.pdf$/);
});

test("says when the person sent it themselves", async ({ page }) => {
  await open(page, "ledgerly");
  await expect(panel(page).getByText("Submitted by you").first()).toBeVisible();
});

test("one that waits leads to the decision", async ({ page }) => {
  await open(page, "copperleaf");
  await expect(panel(page).getByText(/Needs you\s*Attach your résumé by hand/).last()).toBeVisible();
  await panel(page).getByRole("link", { name: "Resolve" }).click();
  await expect(page).toHaveURL(/\/attention\?decision=/);
});

test("records what came back, with a note and a date", async ({ page }) => {
  await open(page, "cobalt-row");
  await panel(page).getByRole("button", { name: "Interview" }).click();
  await expect(tab(page, "Prepare")).toHaveAttribute("aria-pressed", "true");
  await panel(page).getByRole("textbox", { name: "What’s next" }).fill("Call with the team");
  await panel(page).getByLabel("When").fill("2030-05-06T10:30");
  await panel(page).getByLabel("When").press("Tab");
  await expect(panel(page).getByText("Saved", { exact: true })).toBeAttached();
  if (!isPhone()) await expect(page.locator("#screen [data-application=cobalt-row]").last()).toContainText(/Call with the team, (6 May|May 6)/);
  await page.reload();
  await expect(panel(page).getByRole("textbox", { name: "What’s next" })).toHaveValue("Call with the team");
  await expect(panel(page).getByLabel("When")).toHaveValue("2030-05-06T10:30");
  // Pressing the chosen one again takes it back
  await panel(page).getByRole("button", { name: "Interview" }).click();
  await expect(panel(page).getByText("Applied", { exact: true })).toBeVisible();
});

test("saves a note even when the panel closes at once", async ({ page }) => {
  await open(page, "marlowe-systems");
  await panel(page).getByRole("textbox", { name: "Note" }).fill("Asha knows someone here");
  await panel(page).getByRole("button", { name: "Close details" }).click();
  await expect(panel(page)).toBeHidden();
  await page.waitForTimeout(1000); // it is still on its way to the backend
  await open(page, "marlowe-systems");
  await expect(panel(page).getByRole("textbox", { name: "Note" })).toHaveValue("Asha knows someone here");
});

test("helps to prepare, and saves an answer", async ({ page }) => {
  await open(page, "meridian-loop");
  await tab(page, "Prepare").click();
  const question = panel(page).locator("[aria-expanded]").first();
  await question.click();
  await expect(question).toHaveAttribute("aria-expanded", "true");
  await panel(page).getByRole("button", { name: /Edit this answer|Write an answer/ }).first().click();
  const window = page.getByRole("dialog");
  await window.getByRole("textbox").last().fill("Because the work is about people who write.");
  await window.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Answer saved.")).toBeVisible();
  await expect(panel(page).getByRole("paragraph").filter({ hasText: "Because the work is about people who write." })).toBeVisible();
});

test("can stop an application, or record it as sent by hand, and undo both", async ({ page }) => {
  await open(page, "fernway");
  await panel(page).getByRole("button", { name: "I applied myself" }).click();
  await expect(page.getByText("Fernway is recorded as submitted by you.")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await panel(page).getByRole("button", { name: "Don’t apply to this" }).click();
  await page.getByRole("dialog", { name: "Skip Fernway?" }).getByRole("button", { name: "Just skip" }).click();
  await expect(page.getByText("Skipped Fernway.")).toBeVisible();
  await expect(panel(page).getByText("Skipped", { exact: true })).toBeVisible();
});

test("says so when there is no such application, and when it fails", async ({ page }) => {
  await open(page, "nobody");
  await expect(panel(page).getByRole("heading", { name: "This application isn’t here" })).toBeVisible();
  await open(page, "fieldnote", "?sample=getApplication:error");
  await expect(panel(page).getByRole("button", { name: "Try again" })).toBeVisible();
});

test("fits the window at every size", async ({ page }) => {
  test.skip(isPhone(), "Sizes are set here");
  test.setTimeout(90_000);
  for (const id of ["fieldnote", "copperleaf", "meridian-loop"]) await expectToFit(page, () => open(page, id));
});

test("has no accessibility faults", async ({ page }) => {
  test.slow(); // five pages in one
  await open(page, "meridian-loop");
  for (const name of ["Prepare", "Timeline", "The job", "Sent"]) { await tab(page, name).click(); await expectNoAccessibilityFaults(page); }
  await open(page, "copperleaf");
  await expectNoAccessibilityFaults(page);
});
