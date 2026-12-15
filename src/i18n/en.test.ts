import { afterEach, describe, expect, it } from "vitest";
import { setLocale } from "./index";
import { cs } from "./cs";
import { en } from "./en";
import czechTips from "../../data/tips.json";
import englishTips from "../../data/i18n/en/tips.json";
import { loadTour } from "../tutorial/loadTour";

afterEach(() => setLocale("cs"));

// The same in both languages on purpose: names and codes, not Czech left behind.
const sameOnPurpose = new Set([
  "beta",
  "Beta",
  "Marketing",
  "Finance",
  "Avatar",
  "Monstera",
  "UFO",
  "Data",
  "name@example.com",
  "SPEC.md · PROMPTS.md",
  "Release",
  "semver · changelog",
  "Release 1.9.0",
  "Server · Vercel",
  "Category manager",
  "AI tech lead",
  "Recruiter",
  "IT helpdesk",
  "Controller",
  "Role: 2",
  "text",
  "e-mail",
  "IBAN",
]);

// Every text of a dictionary with its place; a function is called with sample arguments.
function texts(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (typeof value === "function") return texts((value as (...args: unknown[]) => unknown)(...sampleArguments(path)), path);
  if (value && typeof value === "object") return Object.entries(value).flatMap(([key, inner]) => texts(inner, path ? `${path}.${key}` : key));
  return [];
}

// Functions that take a list get one; everything else is happy with numbers.
const sampleByPath: Record<string, unknown[]> = {
  "evaluation.capReason": [["X", "Y"], 2, "Z"],
  "calibration.score": ["1,0"],
  "makingOf.date": ["9. 11."],
};
const sampleArguments = (path: string): unknown[] => sampleByPath[path] ?? [2, 3, "X"];

// The author's name keeps its Czech letters in every language.
const withoutName = (text: string) => text.replaceAll("Ondřej Vrabeľ", "");

const czechLetters = /[ěščřžýáíéúůďťňĚŠČŘŽÝÁÍÉÚŮĎŤŇ]/;

describe("English dictionary", () => {
  it("has no Czech text", () => {
    const czech = new Set(texts(cs).map(([, text]) => text));
    // "target" names an element of the page for the first-visit guide, not a text.
    const leftOver = texts(en).filter(([path, text]) => !path.endsWith(".target") && /\p{L}{3}/u.test(text) && !sameOnPurpose.has(text) && (czech.has(text) || czechLetters.test(withoutName(text))));
    expect(leftOver).toEqual([]);
  });

  it("has tips for the same areas as the Czech ones, as many of them", () => {
    for (const area of ["framing", "decomposition", "verification", "iteration", "judgment"] as const) {
      expect(englishTips[area].length).toBe(czechTips[area].length);
    }
    expect(JSON.stringify(englishTips)).not.toMatch(czechLetters);
  });
});

describe("English guided tour", () => {
  it("passes the same checks as a real evaluation, every quote verbatim", () => {
    setLocale("en");
    const result = loadTour();
    expect(result.ok ? [] : result.problems).toEqual([]);
    if (result.ok) expect(JSON.stringify(result.tour)).not.toMatch(czechLetters);
  });
});
