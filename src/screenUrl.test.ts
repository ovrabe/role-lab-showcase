import { describe, expect, it } from "vitest";
import type { Screen } from "./AppScreens";
import { adminSegmentOf, pathToScreen, screenToPath, searchWithoutScreenFlags, sharedTaskIdOf, taskPartOf, taskPath, type KnownContent } from "./screenUrl";
import { loadRoles } from "./roles/loadRoles";
import { loadChallenges } from "./challenges/loadChallenges";

const known: KnownContent = {
  hasRole: (id) => ["project-manager", "a b"].includes(id),
  hasTask: (id) => ["project-manager-budget", "project-manager"].includes(id),
  hasChallenge: (id) => ["decompose-tender"].includes(id),
  savedCustomTaskId: () => null,
  hasAuthorTools: () => false,
};

// Every screen a visitor can reach on the web, each with the address it should have.
const addresses: [Screen, string][] = [
  [{ name: "tour" }, "/prohlidka"],
  [{ name: "makingOf" }, "/o-projektu"],
  [{ name: "methodology" }, "/jak-hodnotime"],
  [{ name: "challengeMap" }, "/vyzvy"],
  [{ name: "challenge", challengeId: "decompose-tender" }, "/vyzva/decompose-tender"],
  [{ name: "role", roleId: "project-manager" }, "/role/project-manager"],
  [{ name: "task", roleId: "project-manager-budget" }, "/ukol/project-manager-budget"],
  [{ name: "profile" }, "/profil"],
  [{ name: "releaseNotes" }, "/co-je-noveho"],
  [{ name: "testing" }, "/testovani"],
  [{ name: "customTask" }, "/vlastni-vyzva"],
  [{ name: "admin" }, "/admin"],
];

describe("screen addresses", () => {
  it.each(addresses)("%j has its own path and comes back from it", (screen, path) => {
    expect(screenToPath(screen)).toBe(path);
    expect(pathToScreen(path, known)).toEqual(screen);
  });

  it("gives the home page the root, which the caller decides about", () => {
    expect(screenToPath({ name: "home" })).toBe("/");
    expect(pathToScreen("/", known)).toBeNull();
  });

  it("gives the welcome page the root too, and drops its ?brana flag from the address", () => {
    expect(screenToPath({ name: "welcome" })).toBe("/");
    expect(searchWithoutScreenFlags("?brana")).toBe("");
    expect(searchWithoutScreenFlags("?brana&utm_source=mail")).toBe("?utm_source=mail");
  });

  it("keeps the old name of the O projektu page working in the browser's history", () => {
    expect(screenToPath({ name: "about" })).toBe("/o-projektu");
  });

  it("gives the author's tools a path that works only where the tools exist", () => {
    expect(screenToPath({ name: "calibration" })).toBe("/kalibrace");
    expect(screenToPath({ name: "samples" })).toBe("/ukazky");
    expect(pathToScreen("/kalibrace", known)).toBeNull();
    const author: KnownContent = { ...known, hasAuthorTools: () => true };
    expect(pathToScreen("/kalibrace", author)).toEqual({ name: "calibration" });
    expect(pathToScreen("/ukazky", author)).toEqual({ name: "samples" });
  });

  it("never puts a custom task's id into a path (it is the key to its shared link)", () => {
    const path = screenToPath({ name: "task", roleId: "custom-3f9a1c0b7d" });
    expect(path).toBe("/ukol/vlastni");
    expect(taskPath("custom-3f9a1c0b7d", "materials")).toBe("/ukol/vlastni/podklady");
    expect(path).not.toContain("3f9a1c0b7d");
  });

  it("opens the custom task saved in this browser, and only that one", () => {
    const withSaved: KnownContent = { ...known, savedCustomTaskId: () => "custom-3f9a1c0b7d" };
    expect(pathToScreen("/ukol/vlastni", withSaved)).toEqual({ name: "task", roleId: "custom-3f9a1c0b7d" });
    expect(pathToScreen("/ukol/vlastni/asistent", withSaved)).toEqual({ name: "task", roleId: "custom-3f9a1c0b7d" });
    expect(pathToScreen("/ukol/vlastni", known)).toBeNull();
  });

  it("does not care about case or a trailing slash in page names, but ids are exact", () => {
    expect(pathToScreen("/O-Projektu/", known)).toEqual({ name: "makingOf" });
    expect(pathToScreen("/role/Project-Manager", known)).toBeNull();
  });

  it("decodes ids and survives broken encoding", () => {
    expect(pathToScreen("/role/a%20b", known)).toEqual({ name: "role", roleId: "a b" });
    expect(screenToPath({ name: "role", roleId: "a b" })).toBe("/role/a%20b");
    expect(pathToScreen("/role/%E0%A4%A", known)).toBeNull();
    expect(pathToScreen("/%E0%A4%A", known)).toBeNull();
    expect(pathToScreen("/ukol/project-manager-budget/%E0%A4%A", known)).toBeNull();
  });

  it("leads nowhere for unknown pages, unknown ids and paths that are too long", () => {
    for (const path of ["/blabla", "/role/neexistuje", "/ukol/neexistuje", "/vyzva/neexistuje", "/role/project-manager/dalsi", "/role", "/a/b/c", "//", "/a/b/c/d"]) {
      expect(pathToScreen(path, known)).toBeNull();
    }
  });

  it("does not take names from the object prototype for pages", () => {
    for (const path of ["/constructor", "/__proto__", "/toString", "/hasOwnProperty"]) expect(pathToScreen(path, known)).toBeNull();
  });

  it("every real role, task and challenge of the app has an address that leads back to it", () => {
    const { activeRoles } = loadRoles();
    const { challenges } = loadChallenges();
    const content: KnownContent = {
      hasRole: (id) => activeRoles.some((role) => role.roleId === id),
      hasTask: (id) => activeRoles.some((role) => role.id === id),
      hasChallenge: (id) => challenges.some((challenge) => challenge.id === id),
      savedCustomTaskId: () => null,
      hasAuthorTools: () => false,
    };
    expect(activeRoles.length).toBeGreaterThan(0);
    expect(challenges.length).toBeGreaterThan(0);
    const screens: Screen[] = [
      ...activeRoles.flatMap((role): Screen[] => [{ name: "task", roleId: role.id }, { name: "role", roleId: role.roleId }]),
      ...challenges.map((challenge): Screen => ({ name: "challenge", challengeId: challenge.id })),
    ];
    for (const screen of screens) expect(pathToScreen(screenToPath(screen), content)).toEqual(screen);
  });
});

describe("tabs inside a task and the admin", () => {
  it("opens the task on any of its tabs and on its result", () => {
    const parts = { zadani: "brief", podklady: "materials", asistent: "assistant", odevzdani: "submit", vysledek: "result" } as const;
    for (const [segment, part] of Object.entries(parts)) {
      expect(pathToScreen(`/ukol/project-manager-budget/${segment}`, known)).toEqual({ name: "task", roleId: "project-manager-budget" });
      expect(taskPartOf(`/ukol/project-manager-budget/${segment}`)).toBe(part);
      expect(taskPath("project-manager-budget", part)).toBe(`/ukol/project-manager-budget/${segment}`);
    }
    expect(taskPath("project-manager-budget", "materials")).toBe("/ukol/project-manager-budget/podklady");
  });

  it("does not know a tab that does not exist, and reads none from other pages", () => {
    expect(pathToScreen("/ukol/project-manager-budget/neco", known)).toBeNull();
    expect(taskPartOf("/ukol/project-manager-budget")).toBeNull();
    expect(taskPartOf("/ukol/project-manager-budget/neco")).toBeNull();
    expect(taskPartOf("/role/project-manager/podklady")).toBeNull();
  });

  it("opens the admin on any of its tabs", () => {
    for (const segment of ["prehled", "ukoly", "modely", "ke-schvaleni", "zpetna-vazba"]) {
      expect(pathToScreen(`/admin/${segment}`, known)).toEqual({ name: "admin" });
      expect(adminSegmentOf(`/admin/${segment}`)).toBe(segment);
    }
    expect(pathToScreen("/admin/neco", known)).toBeNull();
    expect(adminSegmentOf("/admin")).toBeNull();
  });
});

describe("shared custom task link", () => {
  it("is /vlastni-vyzva/<id>, and the old query link still names the same id", () => {
    expect(pathToScreen("/vlastni-vyzva/e12MYcMAHwTT", known)).toEqual({ name: "customTask" });
    expect(sharedTaskIdOf({ pathname: "/vlastni-vyzva/e12MYcMAHwTT", search: "" })).toBe("e12MYcMAHwTT");
    expect(sharedTaskIdOf({ pathname: "/", search: "?vlastni-vyzva=e12MYcMAHwTT" })).toBe("e12MYcMAHwTT");
  });

  it("names none for the person's own custom task page", () => {
    expect(sharedTaskIdOf({ pathname: "/vlastni-vyzva", search: "" })).toBeNull();
    expect(sharedTaskIdOf({ pathname: "/", search: "?vlastni-vyzva" })).toBeNull();
    expect(sharedTaskIdOf({ pathname: "/jine", search: "" })).toBeNull();
  });
});

describe("searchWithoutScreenFlags", () => {
  it("drops the names of the old links and keeps the rest", () => {
    expect(searchWithoutScreenFlags("?admin")).toBe("");
    expect(searchWithoutScreenFlags("?admin&utm_source=mail")).toBe("?utm_source=mail");
    expect(searchWithoutScreenFlags("?vlastni-vyzva=abc&simulace")).toBe("?simulace=");
    expect(searchWithoutScreenFlags("")).toBe("");
  });
});
