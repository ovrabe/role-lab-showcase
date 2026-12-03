import { describe, expect, it } from "vitest";
import { startingScreens, startingUrl } from "./useScreenHistory";
import { screenToPath } from "./screenUrl";

const at = (pathname: string, search = "") => ({ pathname, search });

describe("startingUrl", () => {
  it("turns the old shared link into the new one, with the id in the path", () => {
    expect(startingUrl({ name: "customTask" }, true, at("/", "?vlastni-vyzva=abc123"))).toBe("/vlastni-vyzva/abc123");
    expect(startingUrl({ name: "customTask" }, true, at("/vlastni-vyzva/abc123"))).toBe("/vlastni-vyzva/abc123");
    expect(startingUrl({ name: "customTask" }, true, at("/vlastni-vyzva"))).toBe("/vlastni-vyzva");
  });

  it("gives the entries before the opened one their own paths", () => {
    expect(startingUrl({ name: "home" }, false, at("/vlastni-vyzva/abc123"))).toBe("/");
    expect(startingUrl({ name: "role", roleId: "project-manager" }, false, at("/ukol/project-manager-budget"))).toBe("/role/project-manager");
  });

  it("keeps campaign labels when the path stays the same", () => {
    expect(startingUrl({ name: "home" }, true, at("/", "?utm_source=mail"))).toBe("/?utm_source=mail");
    expect(startingUrl({ name: "makingOf" }, true, at("/o-projektu", "?utm_source=mail"))).toBe("/o-projektu?utm_source=mail");
  });

  it("keeps the tab a task or the admin was opened on", () => {
    expect(startingUrl({ name: "task", roleId: "project-manager-budget" }, true, at("/ukol/project-manager-budget/podklady"))).toBe("/ukol/project-manager-budget/podklady");
    expect(startingUrl({ name: "admin" }, true, at("/admin/ukoly"))).toBe("/admin/ukoly");
  });

  it("rewrites an old query link to the path of its screen", () => {
    expect(startingUrl({ name: "makingOf" }, true, at("/", "?jak-vznikl"))).toBe("/o-projektu");
    expect(startingUrl({ name: "tour" }, true, at("/", "?prohlidka"))).toBe("/prohlidka");
    expect(startingUrl({ name: "admin" }, true, at("/", "?admin"))).toBe("/admin");
  });

  it("drops the old screen name from the query when a screen has already put its tab in the address", () => {
    // The tab of a screen is written before the history is set up, so the address may already be /admin/prehled?admin.
    expect(startingUrl({ name: "admin" }, true, at("/admin/prehled", "?admin"))).toBe("/admin/prehled");
    expect(startingUrl({ name: "admin" }, true, at("/admin/prehled", "?admin&utm_source=mail"))).toBe("/admin/prehled?utm_source=mail");
  });

  it("keeps campaign labels of an old link when its screen name becomes a path", () => {
    expect(startingUrl({ name: "makingOf" }, true, at("/", "?jak-vznikl&utm_source=mail"))).toBe("/o-projektu?utm_source=mail");
    expect(startingUrl({ name: "tour" }, true, at("/", "?prohlidka&utm_campaign=jaro"))).toBe("/prohlidka?utm_campaign=jaro");
    expect(startingUrl({ name: "admin" }, true, at("/", "?admin&utm_source=slack"))).toBe("/admin?utm_source=slack");
    expect(startingUrl({ name: "customTask" }, true, at("/", "?vlastni-vyzva=abc123&utm_source=mail"))).toBe("/vlastni-vyzva/abc123?utm_source=mail");
  });

  it("corrects an unknown path to the root", () => {
    expect(startingUrl({ name: "home" }, true, at("/blabla"))).toBe("/");
  });
});

describe("starting history of the welcome page", () => {
  it("has only itself behind it, so back never leads to a home page the person skipped", () => {
    expect(startingScreens({ name: "welcome" })).toEqual([{ name: "welcome" }]);
    expect(startingUrl({ name: "welcome" }, true, at("/", "?brana"))).toBe("/");
  });
});

describe("starting history of a custom task", () => {
  const customId = "custom-e12MYcMAHwTT";

  it("has no role page for it, and no address of its history contains the id", () => {
    const screens = startingScreens({ name: "task", roleId: customId });
    expect(screens.map((screen) => screen.name)).toEqual(["home", "customTask", "task"]);
    for (const screen of screens) {
      expect(screenToPath(screen)).not.toContain("e12MYcMAHwTT");
      expect(startingUrl(screen, screen.name === "task", at("/ukol/vlastni"))).not.toContain("e12MYcMAHwTT");
    }
  });

  it("never puts a custom id into a role address, whatever screen asks for it", () => {
    expect(screenToPath({ name: "role", roleId: customId })).toBe("/vlastni-vyzva");
  });

  it("still gives an ordinary task its role page", () => {
    const screens = startingScreens({ name: "task", roleId: "project-manager-budget" });
    expect(screens.map((screen) => screen.name)).toEqual(["home", "role", "task"]);
    expect(screens[1]).toEqual({ name: "role", roleId: "project-manager" });
  });
});
