import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { WelcomeCard } from "./WelcomeCard";

const text = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");

describe("WelcomeCard", () => {
  it("shows the exits with shares once there are enough views", () => {
    const html = text(renderToStaticMarkup(<WelcomeCard stats={{ views: 20, start: 9, role: 6, challenge: 1, about: 2, left: 2 }} />));
    expect(html).toContain("Zobrazení: 20");
    expect(html).toContain("Začít 9 · 45 %");
    expect(html).toContain("Obor 6 · 30 %");
    expect(html).toContain("Výzva dne 1 · 5 %");
    expect(html).toContain("O projektu 2 · 10 %");
    expect(html).toContain("Bez odchodu 2 · 10 %");
  });

  it("shows no shares under five views, where one visitor would be 100 %", () => {
    const html = text(renderToStaticMarkup(<WelcomeCard stats={{ views: 2, start: 1, role: 0, challenge: 0, about: 0, left: 1 }} />));
    expect(html).toContain("Zatím málo dat");
    expect(html).not.toContain("%");
  });

  it("never shows a share above 100 % when exits arrive without their views", () => {
    const html = text(renderToStaticMarkup(<WelcomeCard stats={{ views: 5, start: 12, role: 0, challenge: 0, about: 0, left: 0 }} />));
    expect(html).toContain("Začít 12 · 100 %");
    expect(html).not.toContain("240 %");
  });

  it("copes with no views at all", () => {
    const html = text(renderToStaticMarkup(<WelcomeCard stats={{ views: 0, start: 0, role: 0, challenge: 0, about: 0, left: 0 }} />));
    expect(html).toContain("Zobrazení: 0");
    expect(html).not.toContain("NaN");
  });
});
