import { afterEach, describe, expect, it } from "vitest";
import type { Screen } from "./AppScreens";
import { setLocale } from "./i18n";
import { firstVisitPath } from "./i18n/locale";
import { screenInLocale, switchedPath } from "./i18n/languageSwitch";
import { hasScreenInQuery, pathToScreen, screenToPath, sharedTaskIdOf, sharedTaskPath, taskPartOf, taskPath, type KnownContent } from "./screenUrl";
import { startingUrl } from "./useScreenHistory";
import { sanitizeUrl } from "./ai/vercelInsights";

// The English addresses (docs/LOKALIZACE.md, step 4a): the whole app under /en, in English words.
const english: KnownContent = {
  hasRole: (id) => id === "recruiter",
  hasTask: (id) => id === "en-recruiter-shortlist",
  hasChallenge: (id) => id === "en-decompose-tender",
  savedCustomTaskId: () => "custom-3f9a1c0b7d",
  hasAuthorTools: () => true,
};

afterEach(() => setLocale("cs"));

const addresses: [Screen, string][] = [
  [{ name: "home" }, "/en"],
  [{ name: "tour" }, "/en/tour"],
  [{ name: "makingOf" }, "/en/about"],
  [{ name: "methodology" }, "/en/how-we-evaluate"],
  [{ name: "challengeMap" }, "/en/challenges"],
  [{ name: "challenge", challengeId: "en-decompose-tender" }, "/en/challenge/decompose-tender"],
  [{ name: "role", roleId: "recruiter" }, "/en/role/recruiter"],
  [{ name: "task", roleId: "en-recruiter-shortlist" }, "/en/task/recruiter-shortlist"],
  [{ name: "profile" }, "/en/profile"],
  [{ name: "releaseNotes" }, "/en/whats-new"],
  [{ name: "customTask" }, "/en/custom-task"],
];

describe("English addresses", () => {
  it.each(addresses.slice(1))("%j has its own path under /en and comes back from it", (screen, path) => {
    setLocale("en");
    expect(screenToPath(screen)).toBe(path);
    expect(pathToScreen(path, english)).toEqual(screen);
  });

  it("gives the home page /en, which the caller decides about like the Czech root", () => {
    setLocale("en");
    expect(screenToPath({ name: "home" })).toBe("/en");
    expect(screenToPath({ name: "welcome" })).toBe("/en");
    expect(pathToScreen("/en", english)).toBeNull();
    expect(pathToScreen("/en/", english)).toBeNull();
  });

  it("names the tabs of a task and its result in English, and reads them back", () => {
    expect(taskPath("en-recruiter-shortlist", "materials")).toBe("/en/task/recruiter-shortlist/materials");
    expect(taskPath("en-recruiter-shortlist", "result")).toBe("/en/task/recruiter-shortlist/result");
    expect(pathToScreen("/en/task/recruiter-shortlist/assistant", english)).toEqual({ name: "task", roleId: "en-recruiter-shortlist" });
    expect(taskPartOf("/en/task/recruiter-shortlist/submit")).toBe("submit");
    expect(taskPartOf("/en/task/recruiter-shortlist/podklady")).toBeNull();
    expect(pathToScreen("/en/task/recruiter-shortlist/podklady", english)).toBeNull();
  });

  it("does not take the Czech words under /en, nor a Czech task", () => {
    expect(pathToScreen("/en/prohlidka", english)).toBeNull();
    expect(pathToScreen("/en/ukol/recruiter-shortlist", english)).toBeNull();
    expect(pathToScreen("/en/task/category-manager", english)).toBeNull();
  });

  it("keeps the admin, the tester scenario and the author's tools at their Czech addresses only", () => {
    setLocale("en");
    expect(screenToPath({ name: "admin" })).toBe("/admin");
    expect(screenToPath({ name: "testing" })).toBe("/testovani");
    for (const path of ["/en/admin", "/en/admin/ukoly", "/en/testovani", "/en/kalibrace", "/en/ukazky"]) expect(pathToScreen(path, english)).toBeNull();
  });

  it("puts a custom task under the page's language, never with its id", () => {
    setLocale("en");
    expect(taskPath("custom-3f9a1c0b7d", "materials")).toBe("/en/task/custom/materials");
    expect(pathToScreen("/en/task/custom", english)).toEqual({ name: "task", roleId: "custom-3f9a1c0b7d" });
    expect(screenToPath({ name: "role", roleId: "custom-3f9a1c0b7d" })).toBe("/en/custom-task");
  });

  it("has the shared link of a custom task in the page's language", () => {
    expect(sharedTaskPath("abcdefghijkl", "en")).toBe("/en/custom-task/abcdefghijkl");
    expect(sharedTaskPath("abcdefghijkl", "cs")).toBe("/vlastni-vyzva/abcdefghijkl");
    expect(sharedTaskIdOf({ pathname: "/en/custom-task/abcdefghijkl", search: "" })).toBe("abcdefghijkl");
    expect(sharedTaskIdOf({ pathname: "/en/vlastni-vyzva/abcdefghijkl", search: "" })).toBeNull();
    expect(pathToScreen("/en/custom-task/abcdefghijkl", english)).toEqual({ name: "customTask" });
    setLocale("en");
    expect(startingUrl({ name: "customTask" }, true, { pathname: "/en/custom-task/abcdefghijkl", search: "?utm_source=x" })).toBe(
      "/en/custom-task/abcdefghijkl?utm_source=x",
    );
  });

  it("gives Vercel the English shared link and custom task without their id", () => {
    expect(sanitizeUrl("https://example.org/en/custom-task/abcdefghijkl")).toBe("https://example.org/en/custom-task/shared");
    expect(sanitizeUrl("https://example.org//en//custom-task/abcdefghijkl")).toBe("https://example.org/en/custom-task/shared");
    expect(sanitizeUrl("https://example.org/en/role/custom-abc")).toBe("https://example.org/en/task/custom");
  });

  it("leaves the Czech addresses as they were", () => {
    expect(screenToPath({ name: "tour" })).toBe("/prohlidka");
    expect(taskPath("recruiter-shortlist", "materials")).toBe("/ukol/recruiter-shortlist/podklady");
    expect(taskPath("ro-recruiter-shortlist", "materials")).toBe("/ro/ukol/recruiter-shortlist/podklady");
  });
});

describe("the first visit", () => {
  const visit = (overrides: Partial<Parameters<typeof firstVisitPath>[0]>) =>
    firstVisitPath({ pathname: "/", search: "", hasScreenInQuery: false, savedLocale: null, browserLanguages: ["en-US"], ...overrides });

  it("sends a browser without Czech or Slovak from the root to English, with its query", () => {
    expect(visit({})).toBe("/en");
    expect(visit({ search: "?utm_source=linkedin" })).toBe("/en?utm_source=linkedin");
    expect(visit({ browserLanguages: ["de-DE", "en"] })).toBe("/en");
  });

  it("keeps Czech for a browser that lists Czech or Slovak anywhere, or none at all", () => {
    expect(visit({ browserLanguages: ["cs-CZ"] })).toBeNull();
    expect(visit({ browserLanguages: ["en-US", "cs"] })).toBeNull();
    expect(visit({ browserLanguages: ["sk"] })).toBeNull();
    expect(visit({ browserLanguages: [] })).toBeNull();
  });

  it("lets the language chosen with the switch win over the browser's", () => {
    expect(visit({ savedLocale: "cs" })).toBeNull();
    expect(visit({ savedLocale: "en", browserLanguages: ["cs-CZ"] })).toBe("/en");
    // Only the languages with the whole app can be chosen; anything else is ignored.
    expect(visit({ savedLocale: "ro" })).toBe("/en");
    expect(visit({ savedLocale: "xx", browserLanguages: ["cs"] })).toBeNull();
  });

  it("never moves any other address, nor an old Czech link with its screen in the query", () => {
    expect(visit({ pathname: "/role/recruiter" })).toBeNull();
    expect(visit({ pathname: "/en" })).toBeNull();
    expect(visit({ pathname: "/ro/recruiter" })).toBeNull();
    expect(visit({ search: "?prohlidka", hasScreenInQuery: hasScreenInQuery("?prohlidka") })).toBeNull();
    expect(hasScreenInQuery("?utm_source=x")).toBe(false);
    expect(hasScreenInQuery("?vlastni-vyzva=abc")).toBe(true);
  });
});

describe("the language switch", () => {
  it("opens the same page in the other language", () => {
    for (const screen of [{ name: "tour" }, { name: "profile" }, { name: "methodology" }, { name: "challengeMap" }] as Screen[]) {
      expect(screenInLocale(screen, "en")).toEqual(screen);
      expect(screenInLocale(screen, "cs")).toEqual(screen);
    }
    expect(switchedPath({ name: "tour" }, "en", { search: "" })).toBe("/en/tour");
    expect(switchedPath({ name: "tour" }, "cs", { search: "" })).toBe("/prohlidka");
    expect(switchedPath({ name: "home" }, "cs", { search: "" })).toBe("/");
  });

  it("opens the task's original in Czech", () => {
    expect(screenInLocale({ name: "task", roleId: "en-recruiter-shortlist" }, "cs")).toEqual({ name: "task", roleId: "recruiter-shortlist" });
    expect(switchedPath({ name: "role", roleId: "recruiter" }, "cs", { search: "" })).toBe("/role/recruiter");
  });

  it("leads to the English home page from a role that has no English version", () => {
    // All nine roles are in English since 3.3.0, so the example is a role that does not exist.
    expect(screenInLocale({ name: "role", roleId: "future-role" }, "en")).toEqual({ name: "home" });
    expect(screenInLocale({ name: "task", roleId: "future-role" }, "en")).toEqual({ name: "home" });
    expect(screenInLocale({ name: "role", roleId: "marketer" }, "en")).toEqual({ name: "role", roleId: "marketer" });
  });

  it("leaves the Czech-only pages for the English home page, and keeps a custom task open", () => {
    expect(screenInLocale({ name: "admin" }, "en")).toEqual({ name: "home" });
    expect(screenInLocale({ name: "testing" }, "en")).toEqual({ name: "home" });
    expect(screenInLocale({ name: "welcome" }, "en")).toEqual({ name: "home" });
    expect(screenInLocale({ name: "task", roleId: "custom-3f9a1c0b7d" }, "en")).toEqual({ name: "task", roleId: "custom-3f9a1c0b7d" });
  });

  it("keeps campaign labels and drops old screen names from the query", () => {
    expect(switchedPath({ name: "tour" }, "en", { search: "?utm_source=x&prohlidka" })).toBe("/en/tour?utm_source=x");
  });

  it("keeps the id of a shared custom task", () => {
    expect(switchedPath({ name: "customTask" }, "en", { pathname: "/vlastni-vyzva/e12MYcMAHwTT", search: "" })).toBe("/en/custom-task/e12MYcMAHwTT");
    expect(switchedPath({ name: "customTask" }, "cs", { pathname: "/en/custom-task/e12MYcMAHwTT", search: "" })).toBe("/vlastni-vyzva/e12MYcMAHwTT");
  });
});
