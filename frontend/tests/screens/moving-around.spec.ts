import { expect, test } from "@playwright/test";
import { isPhone, swipe } from "./help";

/** How the pages feel: what follows a finger, what stays put, and what happens for people who asked for less motion */

test("the old page fades out and is gone, and the new one can be used at once", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Today at a glance" })).toBeVisible();
  await page.getByRole("navigation", { name: "Screens" }).getByRole("link", { name: /Profile/ }).click();
  await expect(page.getByRole("heading", { name: "Tell the agent more" })).toBeVisible();
  await expect(page.locator("main")).toHaveCount(1); // the fading copy has been taken away
});

test("nothing moves for people who asked for less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("navigation", { name: "Screens" }).getByRole("link", { name: /Pipeline/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Pipeline" })).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && Number(a.effect?.getComputedTiming().duration) > 20).length)).toBe(0);
});

test("swiping moves between open decisions and between applications", async ({ page }) => {
  test.skip(!isPhone(), "Swipes are for fingers");
  await page.goto("/attention");
  const place = page.getByRole("group", { name: "Choose decision" });
  await expect(place.getByText("1 of 10")).toBeVisible();
  await swipe(page.getByRole("article"), -160);
  await expect(place.getByText("2 of 10")).toBeVisible();
  await page.waitForTimeout(700);
  await swipe(page.getByRole("article"), 160);
  await expect(place.getByText("1 of 10")).toBeVisible();

  await page.goto("/");
  const hero = page.getByRole("region", { name: "Current application" });
  await expect(hero.getByText("1 of 2")).toBeVisible();
  await swipe(hero, -160);
  await expect(hero.getByText("2 of 2")).toBeVisible();
});

test("pulling the chat down closes it", async ({ page }) => {
  test.skip(!isPhone(), "Swipes are for fingers");
  await page.goto("/");
  await page.getByRole("button", { name: "Agent", exact: true }).click();
  const chat = page.getByRole("complementary", { name: "Chat with your agent" });
  await expect(chat).toBeVisible();
  await page.waitForTimeout(500);
  await swipe(chat.locator("header"), 0, 200);
  await expect(chat).toHaveCount(0);
});

test("the arrows keep the focus while the application changes", async ({ page }) => {
  await page.goto("/");
  const next = page.getByRole("region", { name: "Current application" }).getByRole("button", { name: "Next application" });
  await next.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("region", { name: "Current application" }).getByText("2 of 2")).toBeVisible();
  await expect(next).toBeFocused();
});

test("a message stays while it is pointed at", async ({ page }) => {
  test.skip(isPhone(), "Fingers don’t hover");
  await page.goto("/profile");
  await page.getByRole("list", { name: "Documents" }).getByRole("button", { name: /^Delete/ }).first().click();
  const undo = page.getByRole("button", { name: "Undo" });
  await expect(undo).toBeVisible();
  await undo.hover();
  await page.waitForTimeout(7_600);
  await expect(undo).toBeVisible();
});
