import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MarkdownPreview } from "@/components/markdown/markdown-preview";

describe("MarkdownPreview", () => {
  it("does not render external images as image requests", () => {
    render(<MarkdownPreview content="![追跡画像](https://example.com/pixel.png)" />);
    expect(screen.getByText("外部画像: 追跡画像")).toHaveAttribute(
      "href",
      "https://example.com/pixel.png",
    );
    expect(document.querySelector("img")).toBeNull();
  });
  it("rejects dangerous link schemes", () => {
    render(<MarkdownPreview content="[危険](javascript:alert(1))" />);
    expect(screen.getByText("危険").tagName).not.toBe("A");
  });
  it("does not execute raw HTML", () => {
    render(<MarkdownPreview content={'<img src=x onerror="window.bad=true">'} />);
    expect(document.querySelector("img")).toBeNull();
  });
});
