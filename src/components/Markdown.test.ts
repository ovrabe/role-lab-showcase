import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Markdown } from "./Markdown";

const render = (text: string, headingLevel?: number) => renderToStaticMarkup(createElement(Markdown, { text, headingLevel }));

describe("Markdown headings", () => {
  it("leaves the levels alone without headingLevel", () => {
    const html = render("# Nadpis\n\n## Menší");
    expect(html).toContain("<h1>Nadpis</h1>");
    expect(html).toContain("<h2>Menší</h2>");
    expect(html).not.toContain("aria-level");
  });

  it("puts a # heading at the level the page needs, and keeps the element so the look stays", () => {
    const html = render("# Nadpis\n\n## Menší\n\n### Ještě menší", 3);
    expect(html).toContain('<h1 aria-level="3">Nadpis</h1>');
    expect(html).toContain('<h2 aria-level="4">Menší</h2>');
    expect(html).toContain('<h3 aria-level="5">Ještě menší</h3>');
  });

  it("never goes below level 6", () => {
    const html = render("###### Nejmenší", 5);
    expect(html).toContain('aria-level="6"');
    expect(render("# A", 6)).toContain('aria-level="6"');
  });

  it("still shows no raw HTML from the text", () => {
    const html = render("# <script>alert(1)</script>", 3);
    expect(html).not.toContain("<script>");
  });
});
