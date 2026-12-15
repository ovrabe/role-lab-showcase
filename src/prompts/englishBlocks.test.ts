import { describe, expect, it } from "vitest";
import promptsDocRaw from "../../docs/PROMPTS.md?raw";
import {
  englishAssistantBlock,
  englishChallengeBlock,
  englishEvaluatorBlock,
  englishGeneratorBlock,
  englishWhyBlock,
} from "./languageBlocks";
import { buildAssistantInstructions } from "./assistant";
import { buildEvaluatorPrompt } from "./evaluator";
import { buildWhyPrompt } from "./why";
import { buildChallengePrompt } from "../challenges/challengePrompt";
import { loadChallenges } from "../challenges/loadChallenges";
import { buildGeneratorPrompt } from "../customTask/generatorPrompt";
import { loadRoles } from "../roles/loadRoles";
import { getEvaluatorKey } from "../evaluation/evaluatorKeys";
import type { TaskSession } from "../session/sessionSchema";

// The English blocks of docs/PROMPTS.md, section 9 (docs/LOKALIZACE.md, step 4c). The Romanian
// ones have their own test (languageBlocks.test.ts); this one also checks Czech stays unchanged.

const promptsDoc = promptsDocRaw.replace(/\r\n/g, "\n");
const codeBlockAfter = (heading: string) => {
  const start = promptsDoc.indexOf(heading);
  if (start < 0) throw new Error(`Heading not found in docs/PROMPTS.md: ${heading}`);
  return promptsDoc.slice(start).match(/```[a-z]*\n([\s\S]*?)\n```/)?.[1];
};

const [czechShortlist] = loadRoles("cs").activeRoles.filter((task) => task.id === "recruiter-shortlist");
const [englishShortlist] = loadRoles("en").activeRoles.filter((task) => task.id === "en-recruiter-shortlist");

const session = {
  roleId: "en-recruiter-shortlist",
  startedAt: "2026-12-14T09:00:00.000Z",
  submittedAt: "2026-12-14T09:12:00.000Z",
  transcript: [
    { turn: 1, ts: "2026-12-14T09:01:00.000Z", kind: "user", content: "Which candidates know SQL?" },
    { turn: 2, ts: "2026-12-14T09:01:10.000Z", kind: "assistant", content: "C-01, C-03 and C-05." },
  ],
  submission: "I propose C-03, C-05 and C-01.",
  reflection: "",
  evaluation: {
    evaluatedAt: "2026-12-14T09:13:00.000Z",
    output: {
      dimensions: [{ id: "verification", score: 2, rationale: "x", evidence: [{ turn: 1, quote: "Which candidates know SQL?" }] }],
      traps: [],
      strengths: [],
      nextSteps: [],
      insufficientEvidence: [],
      humanReviewFlags: [],
      confidence: "medium",
      summary: "x",
    },
  },
} as unknown as TaskSession;

describe("English language blocks (docs/PROMPTS.md, section 9)", () => {
  it("are sent exactly as documented", () => {
    expect(englishAssistantBlock).toBe(codeBlockAfter("### Angličtina: asistent"));
    expect(englishEvaluatorBlock).toBe(codeBlockAfter("### Angličtina: hodnotitel\n"));
    expect(englishWhyBlock).toBe(codeBlockAfter("### Angličtina: vysvětlení skóre"));
    expect(englishChallengeBlock).toBe(codeBlockAfter("### Angličtina: hodnotitel výzev"));
    expect(englishGeneratorBlock).toBe(codeBlockAfter("### Angličtina: generátor vlastní výzvy"));
  });

  it("follow the unchanged Czech assistant instructions, with the English context in the first sentence", () => {
    expect(englishShortlist).toBeDefined();
    const czech = buildAssistantInstructions(czechShortlist);
    expect(czech).not.toContain("Jazyk (platí přednostně");
    const english = buildAssistantInstructions(englishShortlist);
    expect(english.startsWith(`Jsi AI asistent, kterého ${englishShortlist.assistantContext} používají`)).toBe(true);
    expect(english.replace(englishShortlist.assistantContext, czechShortlist.assistantContext)).toBe(`${czech}\n\n${englishAssistantBlock}`);
  });

  it("go between the evaluator's instructions and its output schema, with the English key", () => {
    const key = getEvaluatorKey("en-recruiter-shortlist");
    expect(key).not.toBeNull();
    const prompt = buildEvaluatorPrompt(englishShortlist, key!, session);
    expect(prompt).toContain(`Žádný další text.\n\n${englishEvaluatorBlock}\n\nVýstupní schéma:`);
    expect(prompt).toContain(key!.traps[0].whatIsWrong);
    const czechPrompt = buildEvaluatorPrompt(czechShortlist, getEvaluatorKey("recruiter-shortlist")!, { ...session, roleId: "recruiter-shortlist" });
    expect(czechPrompt).not.toContain("Jazyk (platí přednostně");
  });

  it("are in the explanation of a score", () => {
    const prompt = buildWhyPrompt(englishShortlist, session, "verification");
    expect(prompt).toContain(`Žádný další text.\n\n${englishWhyBlock}\n\nVýstupní schéma:`);
  });

  it("are in the challenge evaluator only for a challenge with the en- prefix", () => {
    const czech = loadChallenges().challenges[0];
    const key = { challengeId: czech.id, traps: [], strongAnswer: "x" } as never;
    const czechPrompt = buildChallengePrompt(czech, key, "odpověď");
    expect(czechPrompt).not.toContain("Jazyk (platí přednostně");
    const englishPrompt = buildChallengePrompt({ ...czech, id: `en-${czech.id}` }, key, "answer");
    expect(englishPrompt).toContain(`Žádný další text.\n\n${englishChallengeBlock}\n\nVýstupní schéma:`);
    // Everything else stays as the Czech prompt has it.
    expect(englishPrompt.replace(`\n\n${englishChallengeBlock}`, "").split("\n\nVýstupní schéma:")[0]).toBe(czechPrompt.split("\n\nVýstupní schéma:")[0]);
  });

  it("make the custom task generator write in English only when asked from /en", () => {
    const czech = buildGeneratorPrompt("Role: nákupčí");
    expect(czech.system).not.toContain("Jazyk (platí přednostně");
    expect(buildGeneratorPrompt("Role: nákupčí", "cs")).toEqual(czech);
    const english = buildGeneratorPrompt("Role: buyer", "en");
    expect(english.system).toBe(czech.system.replace("\n\nSchéma:", `\n\n${englishGeneratorBlock}\n\nSchéma:`));
    expect(english.user).toBe("<popis>\nRole: buyer\n</popis>");
  });
});
