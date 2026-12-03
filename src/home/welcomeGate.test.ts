import { describe, expect, it } from "vitest";
import { shouldShowWelcome } from "./welcomeGate";

const first = { isWebBuild: true, guideSeen: false };

describe("shouldShowWelcome", () => {
  it("shows the welcome page to a first visitor of the root, with or without a trailing slash", () => {
    expect(shouldShowWelcome({ ...first, pathname: "/" })).toBe(true);
    expect(shouldShowWelcome({ ...first, pathname: "" })).toBe(true);
    expect(shouldShowWelcome({ ...first, pathname: "//" })).toBe(true);
  });

  it("leaves a visitor who followed a link to a screen alone", () => {
    for (const pathname of ["/role/recruiter", "/vyzva/decompose-tender", "/o-projektu", "/ukol/project-manager-budget/podklady", "/admin"]) {
      expect(shouldShowWelcome({ ...first, pathname }), pathname).toBe(false);
    }
  });

  it("does not show it to someone who has been through the guide, which is every earlier user", () => {
    expect(shouldShowWelcome({ ...first, pathname: "/", guideSeen: true })).toBe(false);
  });

  it("never shows it outside the web version", () => {
    expect(shouldShowWelcome({ ...first, pathname: "/", isWebBuild: false })).toBe(false);
  });
});
