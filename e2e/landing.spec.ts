import { expect, test } from "@playwright/test";
test("ランディングページを表示する", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Markdownで書いて、どの端末からでも読める。" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "無料で始める" }).first()).toBeVisible();
});
