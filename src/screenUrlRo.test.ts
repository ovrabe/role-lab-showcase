import { afterEach, describe, expect, it } from "vitest";
import { setLocale } from "./i18n";
import { pathToScreen, screenToPath, taskPath, taskSegmentOf, type KnownContent } from "./screenUrl";
import { startingScreens } from "./useScreenHistory";

// The Romanian addresses (docs/LOKALIZACE.md, step 2): /ro/recruiter and /ro/ukol/<original id>.
const romanian: KnownContent = {
  hasRole: (id) => id === "recruiter",
  hasTask: (id) => id === "ro-recruiter-shortlist" || id === "ro-recruiter-hiring-funnel",
  hasChallenge: () => false,
  savedCustomTaskId: () => null,
  hasAuthorTools: () => false,
};

afterEach(() => setLocale("cs"));

describe("Romanian addresses", () => {
  it("open the role and its tasks, with the original task id in the address", () => {
    expect(pathToScreen("/ro/recruiter", romanian)).toEqual({ name: "role", roleId: "recruiter" });
    expect(pathToScreen("/ro/ukol/recruiter-shortlist", romanian)).toEqual({ name: "task", roleId: "ro-recruiter-shortlist" });
    expect(pathToScreen("/ro/ukol/recruiter-shortlist/podklady", romanian)).toEqual({ name: "task", roleId: "ro-recruiter-shortlist" });
    expect(taskSegmentOf("/ro/ukol/recruiter-shortlist/podklady")).toBe("podklady");
  });

  it("lead nowhere for anything else, so the page starts at the role", () => {
    expect(pathToScreen("/ro", romanian)).toBeNull();
    expect(pathToScreen("/ro/marketer", romanian)).toBeNull();
    expect(pathToScreen("/ro/ukol/marketer-campaign", romanian)).toBeNull();
    expect(pathToScreen("/ro/ukol/recruiter-shortlist/nesmysl", romanian)).toBeNull();
    expect(pathToScreen("/ro/profil", romanian)).toBeNull();
  });

  it("are written for every screen of the Romanian page", () => {
    setLocale("ro");
    expect(screenToPath({ name: "role", roleId: "recruiter" })).toBe("/ro/recruiter");
    expect(screenToPath({ name: "task", roleId: "ro-recruiter-shortlist" })).toBe("/ro/ukol/recruiter-shortlist");
    expect(taskPath("ro-recruiter-shortlist", "vysledek")).toBe("/ro/ukol/recruiter-shortlist/vysledek");
    expect(screenToPath({ name: "home" })).toBe("/ro");
    expect(screenToPath({ name: "profile" })).toBe("/ro");
  });

  it("do not change the Czech ones", () => {
    expect(screenToPath({ name: "role", roleId: "recruiter" })).toBe("/role/recruiter");
    expect(taskPath("recruiter-shortlist")).toBe("/ukol/recruiter-shortlist");
    expect(pathToScreen("/role/recruiter", { ...romanian, hasRole: () => true })).toEqual({ name: "role", roleId: "recruiter" });
  });

  it("start the history at the role, not at a Czech home page", () => {
    setLocale("ro");
    expect(startingScreens({ name: "task", roleId: "ro-recruiter-shortlist" })).toEqual([
      { name: "role", roleId: "recruiter" },
      { name: "task", roleId: "ro-recruiter-shortlist" },
    ]);
    expect(startingScreens({ name: "role", roleId: "recruiter" })).toEqual([{ name: "role", roleId: "recruiter" }]);
  });
});
