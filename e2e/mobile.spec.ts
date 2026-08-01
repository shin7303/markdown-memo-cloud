import { expect, test } from "@playwright/test";
test.use({ viewport: { width: 375, height: 812 } });
test("モバイルのランディングに横スクロールがない", async ({ page }) => {
  await page.goto("/");
  const width = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(width).toBeTruthy();
});
