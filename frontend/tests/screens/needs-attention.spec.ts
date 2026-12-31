import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const isPhone = () => test.info().project.name === "phone";
const open = async (page: Page, id?: string, more = "") => {
  await page.goto(`/attention?${new URLSearchParams(id ? { decision: `decision-${id}` } : {})}${more}`);
  await expect(page.locator("article h2").first()).toBeVisible();
};
/** The company, or "2 applications", then the decision */
const title = (page: Page) => page.locator("article h2").nth(1);
const place = (page: Page) => page.locator("article").getByText(/^\d+ of \d+$/);

test("shows the most urgent decision first, and moves between them", async ({ page }) => {
  await open(page);
  await expect(title(page)).toHaveText("Prove you’re a person");
  await expect(place(page)).toHaveText("1 of 10");
  await page.getByRole("button", { name: "Next decision" }).click();
  await expect(title(page)).toHaveText("Attach your résumé by hand");
  await page.keyboard.press("j");
  await expect(title(page)).toHaveText("What is your notice period?");
  await page.keyboard.press("k");
  await expect(title(page)).toHaveText("Attach your résumé by hand");
  await page.reload();
  await expect(title(page)).toHaveText("Attach your résumé by hand");
});

test("chooses a decision from the list, and turns its pages without losing it", async ({ page }) => {
  test.skip(isPhone(), "Phones have the arrows instead of the list");
  await open(page);
  const list = page.getByRole("region", { name: "Open decisions" });
  await list.getByRole("link", { name: /Ready to submit/ }).click();
  await expect(title(page)).toHaveText("Ready to submit");
  await expect(list.getByRole("link", { name: /Ready to submit/ })).toHaveAttribute("aria-current", "true");
  await list.getByRole("button", { name: "Next page" }).click();
  await expect(list.getByText(/^2 of/)).toBeVisible();
  await expect(title(page)).toHaveText("Ready to submit");
});

test("opens on the filter the link asks for", async ({ page }) => {
  await open(page, undefined, "show=questions");
  await expect(place(page)).toHaveText("1 of 4");
  await expect(title(page)).toHaveText("What is your notice period?");
  await page.getByRole("button", { name: /^Manual/ }).click();
  await expect(place(page)).toHaveText("1 of 6");
});

test("one answer settles both jobs, and Undo brings it back as it was", async ({ page }) => {
  await open(page, "notice");
  await expect(page.getByRole("heading", { name: "2 applications" })).toBeVisible();
  await page.keyboard.press("2");
  await expect(page.getByRole("button", { name: /^30 days/ })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Answer & continue" }).click();
  await expect(page.getByText("Answered for Kestrel Labs and Quillstack.")).toBeVisible();
  await expect(title(page)).not.toHaveText("What is your notice period?");
  await expect(place(page)).toHaveText(/of 9$/);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(title(page)).toHaveText("What is your notice period?");
  await expect(page.getByRole("textbox")).toHaveValue("30 days");
});

test("asks for an answer when there is none, and minds the word limit", async ({ page }) => {
  await open(page, "healthcare");
  await page.getByRole("button", { name: "Answer & continue" }).click();
  await expect(page.locator("article").getByRole("alert")).toHaveText("Write an answer first.");
  await open(page, "latency");
  await page.getByRole("textbox").fill("word ".repeat(153));
  await expect(page.getByText("153 of 150 words")).toBeVisible();
  await page.getByRole("button", { name: "Answer & continue" }).click();
  await expect(page.locator("article").getByRole("alert")).toHaveText("The form takes 150 words at most. Take out 3.");
});

test("keeps a half-written answer", async ({ page }) => {
  await open(page, "healthcare");
  await page.getByRole("textbox").fill("My mother is a nurse, and");
  await page.getByRole("button", { name: "Next decision" }).click();
  await expect(title(page)).not.toHaveText("What draws you to working in healthcare?");
  await page.getByRole("button", { name: "Previous decision" }).click();
  await expect(page.getByRole("textbox")).toHaveValue("My mother is a nurse, and");
  await page.reload();
  await expect(page.getByRole("textbox")).toHaveValue("My mother is a nurse, and");
});

test("typing j, k or 1 in an answer is only typing", async ({ page }) => {
  await open(page, "office");
  await page.getByRole("textbox").pressSequentially("jk1");
  await expect(page.getByRole("textbox")).toHaveValue("jk1");
  await expect(title(page)).toHaveText("Can you be in the Bengaluru office two days a week?");
});

test("a manual step stays open until the person says it is done", async ({ page }) => {
  await open(page, "harbourline");
  const site = page.getByRole("link", { name: "Open harbourline.example" });
  await expect(site).toHaveAttribute("target", "_blank");
  await site.evaluate((link) => link.addEventListener("click", (event) => event.preventDefault()));
  await site.click();
  await expect(title(page)).toHaveText("Prove you’re a person");
  await page.getByRole("button", { name: "I’ve done it" }).click();
  await expect(page.getByText("Step done for Harbourline.")).toBeVisible();
  await expect(place(page)).toHaveText(/of 9$/);
});

test("gives the file for a failed upload", async ({ page }) => {
  await open(page, "copperleaf");
  const saved = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download résumé" }).click();
  expect((await saved).suggestedFilename()).toBe("resume_copperleaf.pdf");
});

test("takes the email code", async ({ page }) => {
  await open(page, "quarrystone");
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByText("Enter the code first.")).toBeVisible();
  await page.getByRole("textbox", { name: "Code from the email" }).fill("204816");
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByText("Step done for Quarrystone.")).toBeVisible();
});

for (const [press, says] of [["Yes, it arrived", "Overstory is recorded as submitted."], ["No, submit again", "The agent will submit to Overstory once more."]])
  test(`did it arrive? ${press}`, async ({ page }) => {
    await open(page, "overstory");
    await page.getByRole("button", { name: press }).click();
    await expect(page.getByText(says)).toBeVisible();
  });

test("records an application the person sent, approves one, and puts one off", async ({ page }) => {
  await open(page, "cinderpath");
  await page.getByRole("button", { name: "I submitted it myself" }).click();
  await expect(page.getByText("Cinderpath is recorded as submitted by you.")).toBeVisible();
  await open(page, "windrow");
  await page.getByRole("button", { name: "Submit it" }).click();
  await expect(page.getByText("Windrow is approved.")).toBeVisible();
  await open(page, "harbourline");
  await page.getByRole("button", { name: "Later" }).click();
  await expect(page.getByText("Moved to the end of the list.")).toBeVisible();
  await expect(title(page)).not.toHaveText("Prove you’re a person");
});

test("skips a job, with a reason", async ({ page }) => {
  await open(page, "copperleaf");
  const ask = page.getByRole("button", { name: "Skip this job" });
  await ask.click();
  await expect(page.getByRole("dialog", { name: "Skip Copperleaf?" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(ask).toBeFocused();
  await ask.click();
  await page.getByRole("button", { name: "Never apply to Copperleaf" }).click();
  await expect(page.getByText("Skipped. The agent won’t apply to Copperleaf again.")).toBeVisible();
});

test("keeps the answer when saving fails, and says why", async ({ page }) => {
  await open(page, "office", "&sample=answerDecision:error");
  await page.getByRole("button", { name: "Yes, once I relocate" }).click();
  await page.getByRole("button", { name: "Answer & continue" }).click();
  await expect(page.getByText("Something went wrong on our side. Try again.")).toBeVisible();
  await expect(page.getByRole("textbox")).toHaveValue("Yes, once I relocate");
});

test("says so when a link points at something already settled", async ({ page }) => {
  await open(page, "gone");
  await expect(title(page)).toHaveText("Prove you’re a person");
  if (!isPhone()) await expect(page.getByText("The one you followed is already settled.")).toBeVisible();
});

test("shows a failure with a way to try again", async ({ page }) => {
  await page.goto("/attention?sample=listDecisions:error");
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
});

test("says you are all caught up when nothing is open", async ({ page }) => {
  await open(page);
  await Promise.all([page.waitForEvent("load"), page.evaluate(() => (window as unknown as { sampleData: { newAccount: () => void } }).sampleData.newAccount())]);
  await expect(page.getByRole("heading", { name: "You’re all caught up" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to Live Activity" })).toBeVisible();
});

test("fits the window at every size, for every decision", async ({ page }) => {
  test.skip(isPhone(), "Sizes are set here");
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height] of [[1720, 1000], [1440, 900], [1280, 720], [1366, 660], [1024, 768], [768, 1024], [430, 932], [390, 844], [360, 740]]) {
    await page.setViewportSize({ width, height });
    await open(page);
    for (let i = 0; i < 10; i++) {
      await page.waitForTimeout(80);
      await expect(page.locator("article h2:not(header h2)")).toHaveCount(1);
      const wrong = await page.evaluate(() => {
        const screen = document.querySelector("#screen")!, found: string[] = [];
        if (screen.scrollHeight > screen.clientHeight + 1) found.push("the screen scrolls");
        for (const it of screen.querySelectorAll("button, a")) {
          const box = it.getBoundingClientRect();
          if (box.width > 2 && (box.right > innerWidth + 1 || box.bottom > innerHeight + 1 || (it.tagName === "BUTTON" && it.scrollWidth > it.clientWidth + 1))) found.push(`"${it.textContent}" is cut off`);
        }
        const panel = [...document.querySelectorAll("article h2:not(header h2)")].at(-1)?.parentElement; // the one that arrived, not one still leaving
        if (panel && panel.scrollHeight > panel.clientHeight + 1) found.push(`the decision scrolls by ${panel.scrollHeight - panel.clientHeight}`);
        return found;
      });
      expect(wrong, `${width} x ${height}, ${await title(page).innerText()}`).toEqual([]);
      await page.getByRole("button", { name: "Next decision" }).click();
    }
  }
});

test("has no accessibility faults", async ({ page }) => {
  for (const id of ["notice", "copperleaf", "windrow"]) {
    await open(page, id);
    await page.waitForTimeout(500);
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
  }
  await page.getByRole("button", { name: "Skip this job" }).click();
  await page.waitForTimeout(500);
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
});
