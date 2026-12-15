import { describe, expect, it } from "vitest";
import { loadChallenges } from "./loadChallenges";
import { findChallengeKey } from "./parseChallenges";
import { ChallengeKey } from "./challengeSchema";
import { buildChallengePrompt } from "./challengePrompt";
import { loadServerContent } from "../../server/content";
import { englishChallengeBlock } from "../prompts/languageBlocks";

// The English challenges are translations of the Czech ones (same ids in the files, same skill,
// order, minutes, rubric levels and trap ids), set in an international company in the EU.
// Needs the evaluator's keys, so the public copy of the code skips it (vite.config.ts).
// Trap texts are never written here.

const englishKeyFiles = import.meta.glob("../../evaluator-data/i18n/en/challenges/*.key.json", { eager: true, import: "default" });
const czechKeyFiles = import.meta.glob("../../evaluator-data/challenges/*.key.json", { eager: true, import: "default" });
const czech = loadChallenges("cs");
const english = loadChallenges("en");

describe("English challenges", () => {
  it("load without errors, one for every Czech challenge, with the language in the id", () => {
    expect(english.errors).toEqual([]);
    expect(english.challenges.map((challenge) => challenge.id)).toEqual(czech.challenges.map((challenge) => `en-${challenge.id}`));
  });

  it.each(czech.challenges.map((challenge) => challenge.id))("%s keeps the structure of the Czech original", (id) => {
    const original = czech.challenges.find((challenge) => challenge.id === id)!;
    const translated = english.challenges.find((challenge) => challenge.id === `en-${id}`)!;
    expect({ skill: translated.skill, order: translated.order, minutes: translated.minutes, levels: Object.keys(translated.rubric) }).toEqual({
      skill: original.skill,
      order: original.order,
      minutes: original.minutes,
      levels: Object.keys(original.rubric),
    });
    for (const text of [translated.title, translated.situation, translated.aiOutput, translated.task, ...Object.values(translated.rubric)]) {
      expect(text, id).not.toMatch(/[ěščřžůťďň]|Kč/i);
    }
  });

  it.each(czech.challenges.map((challenge) => challenge.id))("%s has an English key with the same traps, hidden from the page", (id) => {
    const key = findChallengeKey(englishKeyFiles, id);
    expect(key, id).not.toBeNull();
    expect(key!.traps.map((trap) => trap.id)).toEqual(findChallengeKey(czechKeyFiles, id)!.traps.map((trap) => trap.id));
    const visible = JSON.stringify(english.challenges.find((challenge) => challenge.id === `en-${id}`));
    for (const trap of key!.traps) {
      expect(visible).not.toContain(trap.title);
      expect(visible).not.toContain(trap.whatIsWrong);
      expect(JSON.stringify(trap), id).not.toMatch(/[ěščřžůťďň]|Kč/i);
    }
  });

  it("every English key file is valid and named after its challenge", () => {
    for (const [path, content] of Object.entries(englishKeyFiles)) {
      expect(path.endsWith(`/${ChallengeKey.parse(content).challengeId}.key.json`)).toBe(true);
    }
  });
});

describe("English challenges on the server", () => {
  const content = loadServerContent();

  it("serve both languages and pick the key by the language in the id", () => {
    const ids = content.challenges.challenges.map((challenge) => challenge.id);
    expect(ids).toContain("verify-quarterly-sales");
    expect(ids).toContain("en-verify-quarterly-sales");
    expect(content.challenges.errors).toEqual([]);
    expect(content.getChallengeKey("en-verify-quarterly-sales")).toEqual(findChallengeKey(englishKeyFiles, "verify-quarterly-sales"));
    expect(content.getChallengeKey("verify-quarterly-sales")).toEqual(findChallengeKey(czechKeyFiles, "verify-quarterly-sales"));
  });

  it("give an English challenge the English language block and its English text", () => {
    const challenge = content.challenges.challenges.find((candidate) => candidate.id === "en-verify-quarterly-sales")!;
    const prompt = buildChallengePrompt(challenge, content.getChallengeKey(challenge.id)!, "My answer.");
    expect(prompt).toContain(englishChallengeBlock);
    expect(prompt).toContain(challenge.situation);
  });
});
