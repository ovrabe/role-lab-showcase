import { describe, expect, it } from "vitest";
import { describeRequest, handleCustomTask, type CustomTaskResponse } from "./customTaskHandler";
import { handleChat, handleEvaluate } from "./handlers";
import { handleCustomTaskStatus, type CustomTaskStatusResponse } from "./customTaskShare";
import { memoryCustomTaskStore } from "./customTaskStore";
import { loadServerContent } from "./content";
import { memoryCounter } from "./rateLimit";
import { mockClaude } from "./mockClaude";
import type { ClaudeClient } from "./claudeClient";
import type { ChatTurn } from "../src/assistant/promptBudget";
import type { TaskSession } from "../src/session/sessionSchema";
import { sampleGeneratedTask } from "../src/customTask/sampleGeneratedTask";
import { customTaskConfigId } from "../src/customTask/customTaskRole";
import { englishAssistantBlock, englishEvaluatorBlock, englishGeneratorBlock } from "../src/prompts/languageBlocks";

// A custom task asked for on /en (docs/LOKALIZACE.md, step 4c): generated in English, stored with
// its language, and solved and evaluated with the English blocks under the id "en-custom-<id>".

const content = loadServerContent();
const form = { role: "Buyer for a chain of pharmacies", situation: "Every month I order over-the-counter medicines for 40 pharmacies.", deliverable: "", data: null };

const post = (path: string, body: unknown) =>
  new Request(`https://role-lab.test${path}`, { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json", origin: "https://role-lab.test" } });

function setup() {
  const sent: { generator: { system: string; user: string }[]; turns?: ChatTurn[]; prompt?: string } = { generator: [] };
  const claude: ClaudeClient = {
    ...mockClaude,
    async generateCustomTask(prompt) {
      sent.generator.push(prompt);
      return JSON.stringify(sampleGeneratedTask);
    },
    async chat(turns, options) {
      sent.turns = turns;
      return mockClaude.chat(turns, options);
    },
    async evaluate(prompt, options) {
      sent.prompt = prompt;
      return mockClaude.evaluate(prompt, options);
    },
  };
  const customTasks = memoryCustomTaskStore();
  const deps = { content, claude, limiter: { counter: memoryCounter(), secret: "test" }, issues: null, customTasks };
  return { deps, sent, customTasks };
}

async function generate(locale?: string) {
  const context = setup();
  const response = (await (await handleCustomTask(post("/api/custom-task", locale ? { ...form, locale } : form), context.deps)).json()) as CustomTaskResponse;
  if (response.kind !== "ok") throw new Error(`generation failed: ${JSON.stringify(response)}`);
  return { ...context, id: response.id, task: response.task };
}

describe("custom task in English", () => {
  it("is generated with the English block and stored with its language", async () => {
    const { sent, customTasks, id, task } = await generate("en");
    expect(sent.generator[0].system).toContain(`\n\n${englishGeneratorBlock}\n\nSchéma:`);
    expect((await customTasks.load(id))?.locale).toBe("en");
    // The limit the submission field reads (charLimitFromDeliverable) is stated in English.
    expect(task.brief.deliverable).toMatch(/at most 800 characters\.$/);
  });

  it("sends the generator the description the preview showed, with the labels of the page's language", async () => {
    const { sent } = await generate("en");
    expect(sent.generator[0].user).toBe(`<popis>\nRole: ${form.role}\nSituation: ${form.situation}\nWhat the result should contain: not stated\n</popis>`);
    // Czech exactly as before step 4c.
    const czech = { role: "Nákupčí", situation: "Objednávám léky.", deliverable: "", data: "Tabulka „prodeje.csv“" };
    expect(describeRequest({ ...czech, locale: "cs" })).toBe("Role: Nákupčí\nSituace: Objednávám léky.\nCo má výsledek obsahovat: neuvedeno\n\nTabulka „prodeje.csv“");
  });

  it("stays Czech without a language, as before", async () => {
    const { sent, customTasks, id, task } = await generate();
    expect(sent.generator[0].system).not.toContain("Jazyk (platí přednostně");
    expect((await customTasks.load(id))?.locale).toBeUndefined();
    expect(task.brief.deliverable).toMatch(/nejvýš 800 znaků\.$/);
  });

  it("refuses a language the custom task form does not have", async () => {
    const { deps } = setup();
    expect((await handleCustomTask(post("/api/custom-task", { ...form, locale: "ro" }), deps)).status).toBe(400);
  });

  it("is solved and evaluated with the English blocks, under its English id only", async () => {
    const { deps, sent, id } = await generate("en");
    const roleId = customTaskConfigId(id, "en");
    expect(roleId).toBe(`en-custom-${id}`);
    const transcript = [{ turn: 1, kind: "user" as const, content: "Which medicines sell most?", ts: "2026-12-14T10:01:00.000Z" }];
    expect((await handleChat(post("/api/chat", { roleId, transcript }), deps)).status).toBe(200);
    const instructions = JSON.stringify(sent.turns);
    expect(instructions).toContain(JSON.stringify(englishAssistantBlock).slice(1, -1));
    expect(instructions).toContain("people in the role of");

    // The Czech id of an English task finds nothing: one task, one language of prompts.
    expect((await handleChat(post("/api/chat", { roleId: customTaskConfigId(id), transcript }), deps)).status).toBe(400);

    const session = {
      version: 1,
      roleId,
      startedAt: "2026-12-14T10:00:00.000Z",
      transcript,
      submission: "Order for December based on September and October.",
      reflection: "",
      lastSavedSubmission: "",
      submittedAt: "2026-12-14T10:14:00.000Z",
    } as TaskSession;
    await handleEvaluate(post("/api/evaluate", { roleId, session }), deps);
    expect(sent.prompt).toContain(`Žádný další text.\n\n${englishEvaluatorBlock}\n\nVýstupní schéma:`);
  });

  it("tells a colleague's page its language once approved", async () => {
    const { deps, customTasks, id } = await generate("en");
    await customTasks.requestShare(id, "2026-12-14T10:20:00.000Z");
    await customTasks.decideShare(id, "approved", "2026-12-14T10:30:00.000Z");
    const body = (await (await handleCustomTaskStatus(post("/api/custom-task-status", { id }), deps)).json()) as CustomTaskStatusResponse;
    expect(body).toMatchObject({ kind: "ok", status: "approved", locale: "en" });
  });
});
