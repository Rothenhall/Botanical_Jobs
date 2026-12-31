import { expect, test, type Page } from "@playwright/test";
import { expectInPlace, expectNoAccessibilityFaults, expectToFit, isPhone, emptyAccount, setCall } from "./help";

const open = async (page: Page, more = "") => {
  await page.goto(`/pipeline${more}`);
  await expect(page.getByRole("heading", { name: "Pipeline" })).toBeVisible();
};
const column = (page: Page, name: string) => page.getByRole("region", { name, exact: true });
const card = (page: Page, company: string) => page.locator("#screen [data-application]").filter({ hasText: company });
const details = (page: Page) => page.locator("[data-details]");
const layout = (page: Page, name: string | RegExp) => page.getByRole("group", { name: "Layout" }).getByRole("button", { name });

/** Picks a card up, holds it over a column, and lets go */
async function drag(page: Page, company: string, to: string) {
  const from = (await card(page, company).boundingBox())!, target = (await column(page, to).boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(target.x + target.width / 2, target.y + 200, { steps: 12 });
  await page.mouse.up();
}

test.describe("the board", () => {
  test("shows each stage with its count, and one stage at a time on a phone", async ({ page }) => {
    await open(page);
    await expect(card(page, "Fieldnote")).toBeVisible();
    if (isPhone()) {
      await expect(column(page, "Interview")).toBeHidden();
      await page.getByRole("group", { name: "Stage" }).getByRole("button", { name: /^Interview/ }).click();
      await expect(card(page, "Meridian Loop")).toBeVisible();
      await expect(card(page, "Fieldnote")).toBeHidden();
      await page.reload();
      await expect(card(page, "Meridian Loop")).toBeVisible();
    } else {
      await expect(column(page, "Interview").getByRole("listitem")).toHaveCount(3);
      await expect(column(page, "Reply / Assessment").getByRole("heading")).toHaveText("Reply / Assessment3");
    }
  });

  test("a card can be dragged to where it now stands, and Undo puts it back", async ({ page }) => {
    test.skip(isPhone(), "One column shows at a time");
    await open(page);
    await expect(card(page, "Marlowe Systems")).toBeVisible();
    await drag(page, "Marlowe Systems", "Interview");
    await expect(column(page, "Interview").getByText("Marlowe Systems")).toBeVisible();
    await expect(page.getByText("Marlowe Systems moved to Interview.")).toBeVisible();
    await expect(details(page)).toBeHidden(); // letting go is not a press
    await page.getByRole("button", { name: "Undo" }).click();
    await expect(column(page, "Applied").getByText("Marlowe Systems")).toBeVisible();
    await expect(column(page, "Interview").getByText("Marlowe Systems")).toBeHidden();
  });

  test("a card goes back when the move is not saved", async ({ page }) => {
    test.skip(isPhone(), "One column shows at a time");
    await open(page, "?sample=updateApplication:error");
    await expect(card(page, "Marlowe Systems")).toBeVisible();
    await drag(page, "Marlowe Systems", "Interview");
    await expect(page.getByText("Something went wrong on our side. Try again.")).toBeVisible();
    await expect(column(page, "Applied").getByText("Marlowe Systems")).toBeVisible();
    await expectInPlace(column(page, "Applied").getByRole("listitem").filter({ hasText: "Marlowe Systems" }));
  });

  test("the agent's own cards cannot be dragged", async ({ page }) => {
    test.skip(isPhone(), "One column shows at a time");
    await open(page);
    await expect(card(page, "Latchkey")).toBeVisible();
    await drag(page, "Latchkey", "Interview");
    await expect(column(page, "Interview").getByText("Latchkey")).toBeHidden();
  });

  test("a column scrolls by itself, and the page does not", async ({ page }) => {
    await open(page);
    const list = column(page, "Applying").getByRole("list");
    await expect(card(page, "Fieldnote")).toBeVisible();
    await list.evaluate((it) => it.scrollTo(0, 400));
    expect(await list.evaluate((it) => it.scrollTop)).toBeGreaterThan(100);
    expect(await page.evaluate(() => document.querySelector("#screen")!.scrollTop + scrollY)).toBe(0);
  });

  test("a waiting card leads straight to the decision", async ({ page }) => {
    await open(page);
    await card(page, "Copperleaf").getByRole("link", { name: /Needs attention/ }).click();
    await expect(page).toHaveURL(/\/attention\?decision=/);
    await expect(page.getByRole("heading", { name: "Attach your résumé by hand" })).toBeVisible();
  });
});

test.describe("finding", () => {
  test("search looks at company and role, stays in the address, and can be cleared", async ({ page }) => {
    await open(page);
    await page.getByRole("searchbox").fill("fieldn");
    await expect(page).toHaveURL(/q=fieldn/);
    await expect(card(page, "Fieldnote")).toBeVisible();
    await expect(card(page, "Latchkey")).toBeHidden();
    await page.reload();
    await expect(page.getByRole("searchbox")).toHaveValue("fieldn");
    await page.getByRole("searchbox").fill("nothing like this");
    await expect(page.getByText("No applications match.")).toBeVisible();
    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(card(page, "Latchkey")).toBeVisible();
    await expect(page.getByRole("searchbox")).toHaveValue("");
  });

  test("opens as Live Activity asks for it", async ({ page }) => {
    await open(page, "?show=today");
    await expect(card(page, "Marlowe Systems")).toBeVisible();
    await expect(card(page, "Cobalt Row").and(page.locator("[data-movable]"))).toBeHidden();
    await open(page, "?show=applying");
    await expect(card(page, "Fieldnote")).toBeVisible();
  });

  test("shows only what needs attention", async ({ page }) => {
    test.skip(isPhone(), "Phones have Needs Attention for this");
    await open(page);
    await page.getByRole("button", { name: /^Needs attention \d/ }).click();
    await expect(card(page, "Fieldnote")).toBeHidden();
    await expect(card(page, "Copperleaf")).toBeVisible();
  });

  test("the list sorts, and Finished keeps what is over", async ({ page }) => {
    await open(page);
    await layout(page, "List").click();
    await page.getByRole("button", { name: "Sort by Company" }).click();
    await expect(page.getByRole("list", { name: "Applications in the Pipeline" }).getByRole("listitem").first()).toContainText("Anchorpoint");
    await page.getByRole("button", { name: "Next page" }).click();
    await expect(page.getByText(/^2 of/)).toBeVisible();
    await layout(page, /^Finished/).click();
    await expect(card(page, "Foxglove Studio")).toBeVisible();
    await expect(page.getByText(/^1 of/)).toBeHidden(); // one page needs no pages
  });
});

test.describe("adding a job", () => {
  const add = async (page: Page, link: string) => {
    await page.getByRole("button", { name: "Add a job" }).click();
    await page.getByRole("textbox", { name: "Job posting link" }).fill(link);
    await page.getByRole("button", { name: "Apply", exact: true }).click();
  };

  test("says what is wrong with a link, then takes a good one", async ({ page }) => {
    await open(page);
    await add(page, "");
    await expect(page.getByText("Paste a link first.")).toBeVisible();
    const field = page.getByRole("textbox", { name: "Job posting link" });
    await field.fill("not a link");
    await page.keyboard.press("Enter");
    await expect(page.getByText("That doesn’t look like a web address. Copy the full link.")).toBeVisible();
    await field.fill("https://heronsgate.example/careers/product-engineer");
    await page.keyboard.press("Enter");
    await expect(page.getByText(/is in line\. The agent reads the posting next\./)).toBeVisible();
    await expect(details(page)).toBeVisible();
    await expect(details(page).getByText("Added by you")).toBeVisible();
  });

  test("a job that is already there can be opened", async ({ page }) => {
    await open(page);
    await add(page, "https://heronsgate.example/careers/product-engineer");
    await expect(details(page)).toBeVisible();
    await details(page).getByRole("button", { name: "Close details" }).click();
    await expect(details(page)).toBeHidden();
    await add(page, "https://heronsgate.example/careers/product-engineer/");
    await page.getByRole("link", { name: "Open it", exact: true }).click();
    await expect(details(page)).toBeVisible();
  });
});

test.describe("heard back?", () => {
  test("asks about one quiet application at a time", async ({ page }) => {
    await open(page);
    const ask = page.locator("#screen").getByRole("region", { name: /^Heard back from/ }).and(page.locator(":not([inert])"));
    await expect(ask).toContainText("Heard back from Cobalt Row?");
    await ask.getByRole("button", { name: "Not yet" }).click();
    await expect(ask).toContainText("Heard back from Millrace?");
    await expect(page.getByText("Asking about Cobalt Row again in five days.")).toBeVisible();
    await ask.getByRole("button", { name: "Interview" }).click();
    await expect(page.getByText("Millrace moved to Interview.")).toBeVisible();
    await expect(ask).toContainText("Heard back from Sundial?");
  });

  test("writes a follow-up to copy", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await open(page);
    const ask = page.locator("#screen").getByRole("region", { name: /^Heard back from/ }).and(page.locator(":not([inert])"));
    await ask.getByRole("button", { name: "Not yet" }).click();
    await ask.getByRole("button", { name: "Follow up" }).click();
    const letter = page.getByRole("dialog", { name: "Follow up with Millrace" });
    await expect(letter.getByRole("textbox")).not.toHaveValue("");
    await letter.getByRole("button", { name: "Copy it" }).click();
    await expect(letter.getByRole("button", { name: "Copied" })).toBeVisible();
    await letter.getByRole("button", { name: "I sent it" }).click();
    await expect(page.getByText("Noted that you followed up with Millrace.")).toBeVisible();
  });
});

test.describe("when things go wrong", () => {
  test("a failure can be tried again", async ({ page }) => {
    for (const view of ["", "?view=list"]) {
      await open(page, `${view}${view ? "&" : "?"}sample=listApplications:error`);
      await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
      await setCall(page, "listApplications", null);
      await page.getByRole("button", { name: "Try again" }).click();
      await expect(card(page, "Fieldnote")).toBeVisible();
    }
  });

  test("an empty board says what comes here", async ({ page }) => {
    await open(page);
    await emptyAccount(page);
    await open(page);
    await expect(page.getByText("Nothing in progress")).toBeVisible();
  });
});

test("fits the window at every size", async ({ page }) => {
  test.skip(isPhone(), "Sizes are set here");
  test.setTimeout(90_000);
  for (const address of ["", "?view=list", "?view=finished"]) await expectToFit(page, async () => { await open(page, address); await expect(page.locator("#screen [data-application]").first()).toBeVisible(); });
});

test("has no accessibility faults", async ({ page }) => {
  for (const address of ["", "?view=list"]) {
    await open(page, address);
    await expect(page.locator("#screen [data-application]").first()).toBeVisible();
    await expectNoAccessibilityFaults(page);
  }
  await page.getByRole("button", { name: "Add a job" }).click();
  await expectNoAccessibilityFaults(page);
});
