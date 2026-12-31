import { expect, test, type Page } from "@playwright/test";
import { expectNoAccessibilityFaults, expectToFit, isPhone, emptyAccount, setCall } from "./help";

const heading = (page: Page) => page.getByRole("heading", { name: "Tell the agent more" });
const facts = (page: Page) => page.getByRole("list", { name: "About you" });
const note = (page: Page) => page.getByRole("textbox", { name: "Notes or a link" });
const dialog = (page: Page) => page.getByRole("dialog");
const known = (page: Page) => page.getByRole("region", { name: "What the agent knows" });
/** On a phone, documents take turns with answers and links */
const showDocuments = async (page: Page) => { if (isPhone()) await page.getByRole("button", { name: "Documents", exact: true }).click(); };

test.beforeEach(async ({ page }) => { await page.goto("/profile"); await expect(heading(page)).toBeVisible(); await expect(facts(page)).toBeVisible(); });

test("reads a note, then says and shows what it found", async ({ page }) => {
  await note(page).fill("Current salary: ₹32 lakh a year");
  await expect(page.getByText("The agent picks out the facts")).toBeVisible();
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("Pasted notes: Added 1 fact.")).toBeVisible();
  await expect(note(page)).toHaveValue("");
  await page.getByRole("button", { name: "What was added" }).click();
  await expect(page.getByText("Added 1 fact.", { exact: true })).toBeVisible();
});

test("saves an address as a link", async ({ page }) => {
  await note(page).fill("https://work.example/asha");
  await expect(page.getByText("Saves as a link")).toBeVisible();
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("Link saved.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Links", exact: true, pressed: true }).filter({ visible: true })).toBeVisible();
});

test("uploads a file and follows it until it is read", async ({ page }) => {
  await showDocuments(page);
  await page.getByLabel("Choose files").setInputFiles({ name: "resume_2027.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4") });
  await expect(page.getByText("Reading resume_2027.pdf")).toBeVisible();
  await expect(page.getByRole("list", { name: "Documents" }).getByText("resume_2027.pdf")).toBeVisible();
  await expect(page.getByText(/resume_2027\.pdf: Kept as a document/)).toBeVisible();
});

test("says why a file was refused", async ({ page }) => {
  await page.getByLabel("Choose files").setInputFiles({ name: "photo.heic", mimeType: "image/heic", buffer: Buffer.from("x") });
  await expect(page.getByText("photo.heic: Use a PDF, Word or text file.")).toBeVisible();
});

test("settles two values that disagree", async ({ page }) => {
  await facts(page).getByRole("button", { name: /Notice period/ }).click();
  await expect(dialog(page).getByText("Two sources disagree. Which one is right?")).toBeVisible();
  await dialog(page).getByRole("button", { name: /30 days/ }).click();
  await expect(dialog(page)).toBeHidden();
  await expect(page.getByText(/Notice period set to 30 days\./)).toBeVisible();
  await expect(page.getByText("60 days or 30 days?")).toBeHidden();
});

test("changes a fact, and deletes it with a way back", async ({ page }) => {
  const title = facts(page).getByRole("button", { name: /Current title/ });
  await title.click();
  await expect(dialog(page).getByText(/Source: /)).toBeVisible();
  await dialog(page).getByRole("textbox", { name: "Answer" }).fill("");
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expect(dialog(page).getByText("Write the answer.")).toBeVisible();
  await dialog(page).getByRole("textbox", { name: "Answer" }).fill("Senior engineer");
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expect(title).toContainText("Senior engineer");
  await title.click();
  await dialog(page).getByRole("button", { name: "Delete" }).click();
  await expect(title).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(title).toBeVisible();
});

test("won’t add the same fact twice", async ({ page }) => {
  await known(page).getByRole("button", { name: "Add a fact" }).click();
  await dialog(page).getByRole("textbox", { name: "Name" }).fill("Current title");
  await dialog(page).getByRole("textbox", { name: "Answer" }).fill("Designer");
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expect(dialog(page).getByText(/You already have “Current title”/)).toBeVisible();
});

test("answers the common questions at once", async ({ page }) => {
  if (isPhone()) { await known(page).getByRole("button", { name: "Add a fact" }).click(); await dialog(page).getByRole("button", { name: "Answer them once" }).click(); }
  else await known(page).getByRole("button", { name: /^4 to add/ }).click();
  await dialog(page).getByRole("textbox", { name: "Current salary" }).fill("₹32 lakh a year");
  await dialog(page).getByRole("textbox", { name: "On-call" }).fill("Happy to join");
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expect(page.getByText(/2 answers saved\./)).toBeVisible();
});

test("asks to check what the agent may have read wrongly, until it is saved", async ({ page }) => {
  const education = facts(page).getByRole("button", { name: /Education/ });
  await expect(education).toContainText("Check this");
  await education.click();
  await expect(dialog(page).getByText("I’m not sure I read this right.")).toBeVisible();
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expect(page.getByText(/^Education set to/)).toBeVisible();
  await expect(page.getByText("Check this")).toHaveCount(0);
});

test("shows where a fact came from", async ({ page }) => {
  await expect(facts(page).getByRole("button").first()).toBeVisible();
  const relocation = facts(page).getByRole("button", { name: /Relocation/ });
  for (let i = 0; i < 4 && !(await relocation.isVisible()); i++) { await known(page).getByRole("button", { name: "Next page" }).click(); await page.waitForTimeout(700); }
  await relocation.click();
  await dialog(page).getByRole("button", { name: "Pasted notes" }).click();
  await expect(dialog(page).getByRole("heading", { name: "Pasted notes" })).toBeVisible();
  await expect(dialog(page).getByText("Original text")).toBeVisible();
});

test("changes a rule, and only that rule", async ({ page }) => {
  await known(page).getByRole("button", { name: "Preferences" }).click();
  const rule = (name: RegExp) => page.getByRole("list", { name: "Preferences" }).getByRole("button", { name });
  const next = page.getByRole("region", { name: "What the agent knows" }).getByRole("button", { name: "Next page" });
  await rule(/Target roles/).click();
  await dialog(page).getByRole("textbox", { name: "Names" }).fill("Design engineer, Design engineer, ");
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expect(rule(/Target roles/)).toContainText(/Design engineer$/);
  for (let i = 0; i < 4 && !(await rule(/Daily limit/).isVisible()); i++) { await next.click(); await page.waitForTimeout(700); }
  await rule(/Daily limit/).click();
  await dialog(page).getByRole("spinbutton").fill("500");
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expect(dialog(page).getByText("Choose a number from 1 to 100.")).toBeVisible();
  await dialog(page).getByRole("spinbutton").fill("12");
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expect(rule(/Daily limit/)).toContainText("12 applications");
});

test("makes another résumé the default", async ({ page }) => {
  await showDocuments(page);
  const list = page.getByRole("list", { name: "Documents" });
  if (isPhone()) await page.getByRole("region", { name: "Documents" }).getByRole("button", { name: "Next page" }).click();
  await list.getByRole("button", { name: "Make default: resume_ai_engineer.pdf" }).click();
  await expect(page.getByText("The agent now starts from resume_ai_engineer.pdf.")).toBeVisible();
  await list.getByRole("button", { name: /^resume_ai_engineer/ }).click();
  await expect(dialog(page).getByText(/starts from this one/)).toBeVisible();
});

test("adds an answer and a link by hand", async ({ page }) => {
  const more = page.getByRole("region", { name: "Answers and links" });
  await more.getByRole("button", { name: "Write an answer" }).click();
  await dialog(page).getByRole("textbox", { name: "Question" }).fill("A project I am proud of");
  await dialog(page).getByRole("textbox", { name: "Your answer" }).fill("The support search tool.");
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expect(more.getByText("A project I am proud of")).toBeVisible();
  await more.getByRole("button", { name: "Links" }).click();
  await more.getByRole("button", { name: "Add a link" }).click();
  await dialog(page).getByRole("textbox", { name: "Link" }).fill("nowhere");
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expect(dialog(page).getByText(/doesn’t look like a web address/)).toBeVisible();
});

test("a new account says what will appear", async ({ page }) => {
  await emptyAccount(page);
  await page.goto("/profile");
  await expect(page.getByText(/Nothing here yet\. Add a résumé/)).toBeVisible();
  await expect(page.getByText(/Nothing saved yet\./)).toBeVisible();
});

test("one list can fail without the others", async ({ page }) => {
  await page.goto("/profile?sample=listFacts:error");
  await expect(page.getByText("About you didn’t load.")).toBeVisible();
  await expect(page.getByRole("list", { name: "Answers" })).toBeVisible();
  await setCall(page, "listFacts", null);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(facts(page)).toBeVisible();
});

test("a link from another screen opens one fact", async ({ page }) => {
  await page.goto("/profile?fact=fact-notice");
  await expect(dialog(page).getByRole("heading", { name: "Notice period" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/profile$/);
});

test("fits every size", async ({ page }) => {
  test.skip(isPhone(), "Sizes are set here");
  await expectToFit(page, () => expect(facts(page)).toBeVisible());
});

test("has no accessibility faults", async ({ page }) => {
  await expectNoAccessibilityFaults(page);
  await facts(page).getByRole("button", { name: /Notice period/ }).click();
  await expectNoAccessibilityFaults(page);
});
