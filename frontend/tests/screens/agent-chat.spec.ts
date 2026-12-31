import { expect, test, type Page } from "@playwright/test";
import { expectNoAccessibilityFaults, expectToFit, isPhone, setCall } from "./help";

const agent = (page: Page) => page.getByRole("button", { name: "Agent", exact: true });
const chat = (page: Page) => page.getByRole("complementary", { name: "Chat with your agent" });
const field = (page: Page) => page.getByLabel("Message the agent");
const log = (page: Page) => page.getByRole("log", { name: "Conversation" });
const open = async (page: Page, path = "/") => { await page.goto(path); await agent(page).click(); await expect(chat(page)).toBeVisible(); };
const ask = async (page: Page, text: string) => { await field(page).fill(text); await field(page).press("Enter"); await expect(chat(page).getByText("Thinking")).toHaveCount(0); };

test("opens from any page, says hello, and gives the focus back", async ({ page }) => {
  for (const path of ["/", "/attention", "/pipeline", "/profile"]) {
    await open(page, path);
    await expect(chat(page).getByRole("heading", { name: "Ask me anything, Asha" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(chat(page)).toHaveCount(0);
    await expect(agent(page)).toBeFocused();
  }
});

test("knows what is on screen, and suggests questions that fit", async ({ page }) => {
  await open(page, "/pipeline/saltmarsh");
  await expect(chat(page).getByText("Looking at Saltmarsh application")).toBeVisible();
  await chat(page).getByRole("button", { name: "Why did you pick Saltmarsh?" }).click();
  await expect(log(page)).toContainText("% match. What fits:");
  await expect(log(page).getByRole("link", { name: /Saltmarsh/ })).toBeVisible();
});

test("answers with facts, a comparison and more questions", async ({ page }) => {
  await open(page);
  await ask(page, "What do you know about me?");
  await expect(log(page).getByRole("definition").first()).toBeVisible();
  await expect(log(page).getByRole("link", { name: "Open your profile" })).toBeVisible();
  await ask(page, "Why am I getting rejected?");
  await expect(log(page).getByText("Average match score")).toBeVisible();
  await log(page).getByRole("button", { name: "What’s missing from my profile?" }).click();
  await expect(log(page)).toContainText("Employers often ask for these");
});

test("saves a fact when told, and the page shows it", async ({ page }) => {
  test.skip(isPhone(), "The chat covers the page on a phone");
  await open(page, "/profile");
  await ask(page, "Remember my shoe size is 43");
  await expect(log(page)).toContainText("Saved. I’ll use this from now on.");
  await page.getByRole("region", { name: "What the agent knows" }).getByRole("button", { name: "Next page" }).click();
  await expect(page.locator("#screen").getByText("Shoe size")).toBeVisible();
});

test("applies to a pasted link, and pauses when asked", async ({ page }) => {
  await open(page);
  await ask(page, "https://jobs.example.com/bluefern/product-engineer");
  await expect(log(page)).toContainText("On it.");
  await ask(page, "pause");
  await expect(log(page)).toContainText("Paused. Nothing moves until you resume.");
  await expect(page.getByRole("banner").getByRole("button", { name: "Resume", exact: true })).toBeVisible();
});

test("puts a suggested answer in the box, and leaves sending it to the person", async ({ page }) => {
  await page.goto("/attention?show=questions");
  const box = page.locator("#screen textarea");
  await expect(box).toBeVisible();
  await page.getByRole("button", { name: "Ask the agent" }).click();
  await chat(page).getByRole("button", { name: "Use this answer" }).click();
  const answer = await log(page).locator("blockquote").last().textContent({ timeout: 1_000 }).catch(() => null);
  if (isPhone()) await expect(chat(page)).toHaveCount(0);
  await expect(box).toBeFocused();
  await expect(box).toHaveValue(answer ?? /\S/);
});

test("keeps a message that wasn't sent, and tries again", async ({ page }) => {
  await open(page);
  await setCall(page, "sendMessage", "error");
  await field(page).fill("What are you doing now?");
  await field(page).press("Enter");
  await expect(log(page).getByRole("alert")).toContainText("Not sent.");
  await expect(log(page).getByText("What are you doing now?")).toBeVisible();
  await setCall(page, "sendMessage", null);
  await log(page).getByRole("button", { name: "Try again" }).click();
  await expect(log(page)).toContainText("I’m working on");
  await expect(log(page).getByRole("alert")).toHaveCount(0);
});

test("shows that it is thinking, and goes on while closed", async ({ page }) => {
  await open(page);
  await setCall(page, "sendMessage", "slow");
  await field(page).fill("Hello");
  await field(page).press("Enter");
  await expect(chat(page).getByRole("img", { name: "Thinking" })).toBeVisible();
  await chat(page).getByRole("button", { name: "Close the chat" }).click();
  await agent(page).click();
  await expect(log(page).getByText("You: Hello")).toBeVisible();
  await expect(log(page)).toContainText("Hi Asha.", { timeout: 10_000 });
});

test("says when the conversation didn't load", async ({ page }) => {
  await page.goto("/");
  await expect(agent(page)).toBeVisible();
  await setCall(page, "listMessages", "error");
  await agent(page).click();
  await expect(log(page).getByText("The conversation didn’t load.")).toBeVisible({ timeout: 15_000 });
  await setCall(page, "listMessages", null);
  await log(page).getByRole("button", { name: "Try again" }).click();
  await expect(chat(page).getByRole("heading", { name: /Ask me anything/ })).toBeVisible();
});

test("clears the chat, and can take that back", async ({ page }) => {
  await open(page);
  await ask(page, "Thanks");
  await expect(log(page)).toContainText("Any time.");
  await chat(page).getByRole("button", { name: "Clear the chat" }).click();
  await expect(chat(page).getByRole("heading", { name: /Ask me anything/ })).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(log(page)).toContainText("Any time.");
});

test("keeps a half-written message, and starts a new line with Shift and Enter", async ({ page }) => {
  await open(page);
  await field(page).fill("One");
  await field(page).press("Shift+Enter");
  await field(page).pressSequentially("two");
  await page.reload();
  await agent(page).click();
  await expect(field(page)).toHaveValue("One\ntwo");
});

test("practising for an interview asks the agent", async ({ page }) => {
  await page.goto("/pipeline/saltmarsh");
  await page.getByRole("button", { name: "Prepare", exact: true }).click();
  await page.getByRole("button", { name: "Practise with the agent" }).click();
  await expect(log(page)).toContainText("Here’s one they’re likely to ask:");
});

test("on a phone, choosing a page closes the chat", async ({ page }) => {
  test.skip(!isPhone(), "Beside the page elsewhere");
  await open(page);
  await page.getByRole("navigation", { name: "Screens" }).getByRole("link", { name: /Pipeline/ }).click();
  await expect(chat(page)).toHaveCount(0);
  await expect(page).toHaveURL(/pipeline/);
});

test("has no accessibility faults", async ({ page }) => {
  await open(page);
  await ask(page, "Why am I getting rejected?");
  await page.waitForTimeout(2_500); // the answer arrives word by word
  await expectNoAccessibilityFaults(page);
});

for (const [path, name] of [["/", "Live Activity"], ["/attention", "Needs Attention"], ["/pipeline", "Pipeline"], ["/pipeline/results", "Results"], ["/profile", "Profile"], ["/profile/formats", "Résumé formats"]]) {
  test(`${name} fits beside the chat at every size`, async ({ page }) => {
    test.slow();
    await open(page, path);
    await expectToFit(page, () => expect(chat(page)).toBeVisible());
  });
}
