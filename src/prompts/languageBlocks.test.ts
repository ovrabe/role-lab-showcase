import { describe, expect, it } from "vitest";
import promptsDocRaw from "../../docs/PROMPTS.md?raw";
import { romanianAssistantBlock, romanianEvaluatorBlock, romanianWhyBlock } from "./languageBlocks";
import { buildAssistantInstructions } from "./assistant";
import { buildEvaluatorPrompt } from "./evaluator";
import { buildWhyPrompt } from "./why";
import { loadRoles } from "../roles/loadRoles";
import { getEvaluatorKey } from "../evaluation/evaluatorKeys";
import { quoteAppearsIn } from "../evaluation/verifyQuote";
import type { TaskSession } from "../session/sessionSchema";

const promptsDoc = promptsDocRaw.replace(/\r\n/g, "\n");
const codeBlockAfter = (heading: string) => {
  const start = promptsDoc.indexOf(heading);
  if (start < 0) throw new Error(`Heading not found in docs/PROMPTS.md: ${heading}`);
  return promptsDoc.slice(start).match(/```[a-z]*\n([\s\S]*?)\n```/)?.[1];
};

const [czechShortlist] = loadRoles("cs").activeRoles.filter((task) => task.id === "recruiter-shortlist");
const [romanianShortlist] = loadRoles("ro").activeRoles.filter((task) => task.id === "ro-recruiter-shortlist");

// A small evaluated attempt, enough to build every prompt.
const session: TaskSession = {
  roleId: "ro-recruiter-shortlist",
  startedAt: "2026-12-14T09:00:00.000Z",
  submittedAt: "2026-12-14T09:12:00.000Z",
  transcript: [
    { turn: 1, ts: "2026-12-14T09:01:00.000Z", kind: "user", content: "Care candidati au SQL?" },
    { turn: 2, ts: "2026-12-14T09:01:10.000Z", kind: "assistant", content: "C-01, C-03 și C-05." },
  ],
  submission: "Propun C-03, C-05 si C-01.",
  reflection: "",
  evaluation: {
    evaluatedAt: "2026-12-14T09:13:00.000Z",
    output: {
      dimensions: [{ id: "verification", score: 2, rationale: "x", evidence: [{ turn: 1, quote: "Care candidați au SQL?" }] }],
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

describe("language blocks (docs/PROMPTS.md, section 9)", () => {
  it("are sent exactly as documented", () => {
    expect(romanianAssistantBlock).toBe(codeBlockAfter("### Rumunština: asistent"));
    expect(romanianEvaluatorBlock).toBe(codeBlockAfter("### Rumunština: hodnotitel"));
    expect(romanianWhyBlock).toBe(codeBlockAfter("### Rumunština: vysvětlení skóre"));
  });

  it("follow the unchanged Czech instructions for a Romanian task, and only there", () => {
    const czech = buildAssistantInstructions(czechShortlist);
    expect(czech).not.toContain("Jazyk (platí přednostně");
    // Same instructions, the role's own context aside, then the block.
    const romanian = buildAssistantInstructions(romanianShortlist);
    expect(romanian.endsWith(`\n\n${romanianAssistantBlock}`)).toBe(true);
    expect(romanian.replace(romanianShortlist.assistantContext, czechShortlist.assistantContext)).toBe(
      `${czech}\n\n${romanianAssistantBlock}`,
    );
  });

  it("go between the evaluator's instructions and its output schema", () => {
    const key = getEvaluatorKey("ro-recruiter-shortlist");
    expect(key).not.toBeNull();
    const prompt = buildEvaluatorPrompt(romanianShortlist, key!, session);
    expect(prompt).toContain(`Žádný další text.\n\n${romanianEvaluatorBlock}\n\nVýstupní schéma:`);
    // The Romanian key, not the Czech one. Its text is read from the key: the public copy must not contain it.
    expect(prompt).toContain(key!.traps[0].whatIsWrong);
    const czechPrompt = buildEvaluatorPrompt(czechShortlist, getEvaluatorKey("recruiter-shortlist")!, { ...session, roleId: "recruiter-shortlist" });
    expect(czechPrompt).not.toContain("Jazyk (platí přednostně");
  });

  it("are in the explanation of a score too", () => {
    const prompt = buildWhyPrompt(romanianShortlist, session, "verification");
    expect(prompt).toContain(`Žádný další text.\n\n${romanianWhyBlock}\n\nVýstupní schéma:`);
  });
});

describe("quotes in Romanian", () => {
  it("are found with a cedilla, a comma or no marks at all", () => {
    const source = "Care candidați au SQL și se încadrează în buget?";
    expect(quoteAppearsIn("Care candidați au SQL", source)).toBe(true);
    expect(quoteAppearsIn("Care candidaţi au SQL şi se", source)).toBe(true);
    expect(quoteAppearsIn("candidati au SQL si se incadreaza in buget", source)).toBe(true);
    // The other way round: the person left the marks out, the evaluator put them in.
    expect(quoteAppearsIn("Propun C-03, C-05 și C-01", "Propun C-03, C-05 si C-01.")).toBe(true);
  });

  it("are still checked word by word", () => {
    expect(quoteAppearsIn("candidații au Python", "Care candidați au SQL?")).toBe(false);
    expect(quoteAppearsIn("au SQL și Python", "Care candidați au SQL și se încadrează?")).toBe(false);
  });

  it("leave Czech háčky and čárky as they were", () => {
    expect(quoteAppearsIn("být", "chci byt v Praze")).toBe(false);
    expect(quoteAppearsIn("schůzka", "schuzka v pondeli")).toBe(false);
    expect(quoteAppearsIn("Ověř čísla", "ověř čísla")).toBe(true);
  });
});
