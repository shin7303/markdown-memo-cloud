import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("ランディングページにcritical/serious違反がない", async ({ page }) => {
  await page.goto("/");
  const result = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
  expect(
    result.violations
      .filter((violation) => ["critical", "serious"].includes(violation.impact ?? ""))
      .map((violation) => violation.id),
  ).toEqual([]);

  const contrastFailures = await page.locator("main").evaluate((main) => {
    const parseColor = (color: string) =>
      (color.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number) as [number, number, number];
    const luminance = (color: [number, number, number]) => {
      const [red, green, blue] = color.map((channel) => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    };
    const backgroundColor = (element: Element) => {
      let current: Element | null = element;
      while (current) {
        const color = getComputedStyle(current).backgroundColor;
        if (color !== "rgba(0, 0, 0, 0)" && color !== "transparent") return parseColor(color);
        current = current.parentElement;
      }
      return [255, 255, 255] as [number, number, number];
    };

    return [...main.querySelectorAll("*")].flatMap((element) => {
      const hasOwnText = [...element.childNodes].some(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
      );
      const style = getComputedStyle(element);
      if (!hasOwnText || style.display === "none" || style.visibility === "hidden") return [];
      const foreground = luminance(parseColor(style.color));
      const background = luminance(backgroundColor(element));
      const ratio =
        (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);
      const fontSize = Number.parseFloat(style.fontSize);
      const fontWeight = Number.parseInt(style.fontWeight, 10) || 400;
      const largeText = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
      return ratio >= (largeText ? 3 : 4.5)
        ? []
        : [{ text: element.textContent?.trim(), ratio: ratio.toFixed(2) }];
    });
  });
  expect(contrastFailures).toEqual([]);
});
