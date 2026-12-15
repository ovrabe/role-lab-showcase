import { existsSync as existsAtPath, readFileSync as readAtPath, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { RoleDefinition, TaskDefinition } from "./roleSchema";
import { findEvaluatorKey } from "../evaluation/evaluatorKeySchema";
import { charLimitFromDeliverable } from "../task/SubmissionPanel";

// The English roles (docs/LOKALIZACE.md, steps 4b, 5a and 5b) are translations set in an international company
// in the EU, not new tasks: the structure must match the Czech originals, amounts are in euros at
// 25 Kč to the euro (so every ratio stays).
// Nothing about the traps is written here: the public copy contains this file. The figures in the
// keys are checked in evaluator-data/i18n/en/keyFacts.test.ts, which the public copy leaves out.

const projectRoot = fileURLToPath(new URL("../../", import.meta.url));
const readFileSync = (path: string) => readAtPath(projectRoot + path, "utf8");
const existsSync = (path: string) => existsAtPath(projectRoot + path);
const readJson = (path: string): unknown => JSON.parse(readFileSync(path));

// The English CSVs quote a value only when it contains a comma.
function readCsv(path: string): Record<string, string>[] {
  const [header, ...lines] = readFileSync(path).trim().split("\n");
  const columns = header.split(",");
  return lines.map((line) => {
    const values = line.match(/("[^"]*"|[^,]*)(,|$)/g)?.map((value) => value.replace(/,$/, "").replace(/^"|"$/g, "")) ?? [];
    return Object.fromEntries(columns.map((column, index) => [column, values[index]]));
  });
}

const roleIds = ["ai-tech-lead", "project-manager", "recruiter", "category-manager", "controller", "it-helpdesk", "marketer", "qa", "research-associate"];
// Tasks with calibration runs in fixtures/ (steps 4d and 5c).
const calibratedTaskIds = [
  "ai-tech-lead-ticket-routing",
  "ai-tech-lead-chatbot-pilot",
  "ai-tech-lead-model-migration",
  "project-manager-budget",
  "project-manager",
  "project-manager-go-live",
  "recruiter-shortlist",
  "recruiter-hiring-funnel",
  "category-manager",
  "category-manager-newsletter",
  "category-manager-black-friday",
  "controller-variance",
  "controller-margin",
  "it-helpdesk-queue",
  "it-helpdesk-vpn",
  "it-helpdesk-recovery",
  "marketer-ab-test",
  "marketer-sale-budget",
  "qa-release",
  "qa-flaky-tests",
  "research-associate-mic",
];
const taskIds = calibratedTaskIds;
const tasks = taskIds.map((id) => ({
  czech: TaskDefinition.parse(readJson(`data/tasks/${id}.json`)),
  english: TaskDefinition.parse(readJson(`data/i18n/en/tasks/${id}.json`)),
}));
const keyOf = (path: string, id: string) => findEvaluatorKey({ [path]: readJson(path) }, id);

describe.each(roleIds)("English role %s", (roleId) => {
  it("scores and caps exactly like the Czech one", () => {
    const czech = RoleDefinition.parse(readJson(`data/roles/${roleId}.json`));
    const english = RoleDefinition.parse(readJson(`data/i18n/en/roles/${roleId}.json`));
    expect(english.id).toBe(czech.id);
    expect(english.rubric.map((dimension) => dimension.id)).toEqual(czech.rubric.map((dimension) => dimension.id));
    expect(english.levels.map(({ level, minAverage }) => [level, minAverage])).toEqual(czech.levels.map(({ level, minAverage }) => [level, minAverage]));
    const { description: _english, ...englishCap } = english.capRule;
    const { description: _czech, ...czechCap } = czech.capRule;
    expect(englishCap).toEqual(czechCap);
    expect(Object.keys(english.microExercises).sort()).toEqual(Object.keys(czech.microExercises).sort());
  });
});

describe("English content files", () => {
  const czechLetters = /[ěščřžůťďňĚŠČŘŽŮ]|Kč|CZK/;

  it("has every role in English without Czech letters or crowns", () => {
    for (const roleId of roleIds) expect(readFileSync(`data/i18n/en/roles/${roleId}.json`), roleId).not.toMatch(czechLetters);
  });

  it("has a material file for each English task and no file that no task uses", () => {
    const used = new Set(tasks.flatMap(({ english }) => english.materials.map((material) => material.file)));
    const present: string[] = [];
    for (const folder of readdirSync(projectRoot + "data/i18n/en", { withFileTypes: true })) {
      if (!folder.isDirectory() || ["roles", "tasks", "challenges", "tutorial"].includes(folder.name)) continue;
      for (const file of readdirSync(projectRoot + `data/i18n/en/${folder.name}`)) present.push(`data/i18n/en/${folder.name}/${file}`);
    }
    expect(present.filter((file) => !used.has(file))).toEqual([]);
  });

  it("writes the file names, titles and descriptions of the materials in English", () => {
    for (const { english } of tasks) {
      expect(english.title, english.id).not.toMatch(czechLetters);
      for (const material of english.materials) expect(material.title, material.file).not.toMatch(czechLetters);
    }
  });
});

describe.each(tasks)("English task $czech.id", ({ czech, english }) => {
  it("keeps the id, difficulty, time, limit and materials of the Czech task", () => {
    expect(english.id).toBe(czech.id);
    expect(english.roleId).toBe(czech.roleId);
    expect(english.difficulty).toBe(czech.difficulty);
    expect(english.timeLimitMinutes).toBe(czech.timeLimitMinutes);
    expect(charLimitFromDeliverable(english.brief.deliverable)).toBe(charLimitFromDeliverable(czech.brief.deliverable));
    expect(english.materials.map(({ id, type, rows }) => [id, type, rows])).toEqual(czech.materials.map(({ id, type, rows }) => [id, type, rows]));
  });

  it("has every material file, with the columns and rows it describes", () => {
    for (const material of english.materials) {
      expect(material.file.startsWith("data/i18n/en/"), material.file).toBe(true);
      expect(existsSync(material.file), material.file).toBe(true);
      if (material.type !== "csv") continue;
      const rows = readCsv(material.file);
      expect(rows).toHaveLength(material.rows ?? -1);
      expect(Object.keys(rows[0])).toEqual(material.dictionary?.map((entry) => entry.column));
      for (const row of rows) expect(Object.values(row).every((value) => value !== undefined), material.file).toBe(true);
    }
  });

  it("has a key with the same traps as the Czech one", () => {
    const czechKey = keyOf(`evaluator-data/${czech.id}.key.json`, czech.id);
    const englishKey = keyOf(`evaluator-data/i18n/en/${czech.id}.key.json`, czech.id);
    expect(englishKey?.traps.map((trap) => trap.id)).toEqual(czechKey?.traps.map((trap) => trap.id));
  });

  it("leaves no Czech words or crowns behind", () => {
    const files = [`data/i18n/en/tasks/${czech.id}.json`, `evaluator-data/i18n/en/${czech.id}.key.json`, ...english.materials.map((material) => material.file)];
    for (const file of files) {
      const text = readFileSync(file);
      expect(text, file).not.toMatch(/[ěščřžůťďňĚŠČŘŽŮ]|Kč|CZK|\bczk\b|s\.r\.o\./);
      expect(text, file).not.toMatch(/\bK-(?!12\b)\d/);
    }
  });
});

describe("loading the English roles", () => {
  it("gives the page only the English tasks, with their own ids, materials and keys", async () => {
    const { loadRoles } = await import("./loadRoles");
    const { getEvaluatorKey } = await import("../evaluation/evaluatorKeys");
    const { getMaterialText } = await import("../materials/materialFiles");
    const { roleOfTask } = await import("./taskRoles");
    const { untranslatedRoleCount } = await import("./parseRoles");
    const { activeRoles, errors } = loadRoles("en");
    expect(errors).toEqual([]);
    expect(activeRoles.map((task) => task.id).sort()).toEqual(taskIds.map((id) => `en-${id}`).sort());
    expect(getMaterialText(activeRoles[0].materials[0].file)).toBeTruthy();
    expect(roleOfTask("en-recruiter-shortlist")).toBe("recruiter");
    expect(roleOfTask("en-project-manager")).toBe("project-manager");
    expect(untranslatedRoleCount("en")).toBe(0);
    expect(untranslatedRoleCount("cs")).toBe(0);
    const key = getEvaluatorKey("en-recruiter-shortlist");
    expect(key?.traps).toEqual(keyOf("evaluator-data/i18n/en/recruiter-shortlist.key.json", "recruiter-shortlist")?.traps);
    expect(loadRoles("cs").activeRoles.some((task) => task.id.startsWith("en-"))).toBe(false);
  });

  it("lets the web server serve the English tasks, told apart by the task id", async () => {
    const { loadServerContent } = await import("../../server/content");
    const content = loadServerContent(projectRoot);
    expect(content.roles.errors).toEqual([]);
    const english = content.roles.activeRoles.find((task) => task.id === "en-project-manager-go-live");
    expect(english?.taskTitle).toBe("The go-live decision for 2 November");
    expect(content.getMaterialText("data/i18n/en/project-manager/training_attendance.csv")).toContain("HU,25,9");
    expect(content.getEvaluatorKey("en-ai-tech-lead-model-migration")?.traps).toEqual(
      keyOf("evaluator-data/i18n/en/ai-tech-lead-model-migration.key.json", "ai-tech-lead-model-migration")?.traps,
    );
  });
});

// Calibration runs of the English tasks (docs/LOKALIZACE.md, step 4d): the same attempts as the
// Czech ones, with the same expected ranks and trap states, so the two evaluations can be compared.
describe.each(calibratedTaskIds)("English calibration runs of %s", (taskId) => {
  type Item = { turn: number; kind: string; event?: string; materialId?: string; ts: string; content: string };
  type Run = { id: string; expected: unknown; transcript: Item[]; submission: string };
  const czech = readJson(`fixtures/${taskId}.calibration.json`) as { runs: Run[] };
  const english = readJson(`fixtures/en-${taskId}.calibration.json`) as { roleId: string; runs: Run[] };
  const task = TaskDefinition.parse(readJson(`data/i18n/en/tasks/${taskId}.json`));
  const steps = (run: Run) => run.transcript.map(({ turn, kind, event, materialId, ts }) => [turn, kind, event, materialId, ts]);

  it("match the Czech runs in ranks, trap states and steps", () => {
    expect(english.roleId).toBe(`en-${taskId}`);
    expect(english.runs.map((run) => [run.id, run.expected])).toEqual(czech.runs.map((run) => [run.id, run.expected]));
    english.runs.forEach((run, index) => expect(steps(run), run.id).toEqual(steps(czech.runs[index])));
  });

  it("fit the deliverable and carry nothing Czech or gendered", () => {
    const limit = charLimitFromDeliverable(task.brief.deliverable) ?? 0;
    for (const run of english.runs) {
      expect(run.submission.length, run.id).toBeLessThanOrEqual(limit);
      const text = JSON.stringify(run);
      expect(text, run.id).not.toMatch(/[ěščřžďťňůĚŠČŘŽ]|Kč|\bK-(?!12\b)\d/);
      expect(text, run.id).not.toMatch(/\b(he|she|his|her|him)\b/i);
    }
  });
});
