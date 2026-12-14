import { afterEach, describe, expect, it } from "vitest";
import { setLocale, t } from "./index";
import { romanianCount } from "./ro";
import { baseTaskId, localeFromPath, localizedTaskId, pathWithLocale, pathWithoutLocale, taskLocaleOf } from "./locale";

afterEach(() => setLocale("cs"));

describe("Romanian dictionary", () => {
  it("is used after switching the language, and Czech comes back", () => {
    setLocale("ro");
    expect(t().locale).toBe("ro-RO");
    expect(t().task.tabs.materials).toBe("Materiale");
    setLocale("cs");
    expect(t().task.tabs.materials).toBe("Podklady");
  });

  it("counts in the Romanian plural, with „de” from 20 on", () => {
    expect(romanianCount(1, "mesaj", "mesaje", "mesaje")).toBe("1 mesaj");
    expect(romanianCount(0, "mesaj", "mesaje", "mesaje")).toBe("0 mesaje");
    expect(romanianCount(19, "mesaj", "mesaje", "mesaje")).toBe("19 mesaje");
    expect(romanianCount(20, "mesaj", "mesaje", "mesaje")).toBe("20 de mesaje");
    expect(romanianCount(25, "mesaj", "mesaje", "mesaje")).toBe("25 de mesaje");
    expect(romanianCount(101, "mesaj", "mesaje", "mesaje")).toBe("101 mesaje");
    expect(romanianCount(120, "mesaj", "mesaje", "mesaje")).toBe("120 de mesaje");
  });

  it("says the remaining messages and the characters as a Romanian would", () => {
    setLocale("ro");
    expect(t().assistant.remaining(1, 25)).toBe("Mai rămâne 1 mesaj din 25");
    expect(t().assistant.remaining(4, 25)).toBe("Mai rămân 4 mesaje din 25");
    expect(t().assistant.remaining(25, 25)).toBe("Mai rămân 25 de mesaje din 25");
    expect(t().task.submission.counter("312", "800")).toBe("312 / 800 de caractere");
    expect(t().task.submission.counter("1.204", "2500")).toBe("1.204 / 2500 de caractere");
    expect(t().task.materials.rows(10)).toBe("10 rânduri");
    expect(t().roleTasks.minutes(15)).toBe("Aproximativ 15 minute");
    expect(t().roleTasks.minutes(30)).toBe("Aproximativ 30 de minute");
  });

  it("never writes ș or ț with a cedilla", () => {
    setLocale("ro");
    expect(JSON.stringify(t())).not.toMatch(/[ŞşŢţ]/);
  });
});

describe("language of an address and of a task", () => {
  it("reads Romanian from /ro and nothing else", () => {
    expect(localeFromPath("/ro")).toBe("ro");
    expect(localeFromPath("/RO/recruiter")).toBe("ro");
    expect(localeFromPath("/")).toBe("cs");
    expect(localeFromPath("/role/recruiter")).toBe("cs");
    expect(localeFromPath("/robot")).toBe("cs");
  });

  it("takes the language part off and puts it back", () => {
    expect(pathWithoutLocale("/ro/ukol/recruiter-shortlist/podklady")).toBe("/ukol/recruiter-shortlist/podklady");
    expect(pathWithoutLocale("/ro")).toBe("/");
    expect(pathWithoutLocale("/ukol/x")).toBe("/ukol/x");
    expect(pathWithLocale("/ukol/x", "ro")).toBe("/ro/ukol/x");
    expect(pathWithLocale("/", "ro")).toBe("/ro");
    expect(pathWithLocale("/ukol/x", "cs")).toBe("/ukol/x");
  });

  it("gives a translated task its own id and finds the original from it", () => {
    expect(localizedTaskId("recruiter-shortlist", "ro")).toBe("ro-recruiter-shortlist");
    expect(localizedTaskId("recruiter-shortlist", "cs")).toBe("recruiter-shortlist");
    expect(taskLocaleOf("ro-recruiter-shortlist")).toBe("ro");
    expect(taskLocaleOf("recruiter-shortlist")).toBe("cs");
    expect(baseTaskId("ro-recruiter-shortlist")).toBe("recruiter-shortlist");
    expect(baseTaskId("recruiter-shortlist")).toBe("recruiter-shortlist");
  });
});

describe("Romanian prompt tips", () => {
  it("have the same areas and as many tips as the Czech ones", async () => {
    const { tipsFor } = await import("./tips");
    const czech = tipsFor("cs");
    const romanian = tipsFor("ro");
    for (const area of ["framing", "decomposition", "verification", "iteration", "judgment"] as const) {
      expect(romanian[area].length).toBe(czech[area].length);
    }
    expect(JSON.stringify(romanian)).not.toMatch(/[ŞşŢţ]/);
  });
});

// A task id that starts with a language prefix ("ro-…") counts as that language's task: its key and
// prompt language are chosen by the prefix. A Czech task must therefore never start with one.
describe("Czech task ids", () => {
  it("never start with the prefix of a translated language", async () => {
    const { loadRoles } = await import("../roles/loadRoles");
    const { translatedLocales } = await import("./locale");
    for (const task of loadRoles("cs").activeRoles) {
      for (const locale of translatedLocales) expect(task.id.startsWith(`${locale}-`), task.id).toBe(false);
    }
  });
});
