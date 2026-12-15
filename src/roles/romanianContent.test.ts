import { existsSync as existsAtPath, readFileSync as readAtPath } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { RoleDefinition, TaskDefinition } from "./roleSchema";
import { findEvaluatorKey } from "../evaluation/evaluatorKeySchema";

// The Romanian recruiter (docs/LOKALIZACE.md, step 2) is a translation adapted to Romania, not a new task:
// the structure must match the Czech original. Nothing about the traps is written here: the public copy
// contains this file. The figures in the keys are checked in evaluator-data/i18n/ro/keyFacts.test.ts,
// which the public copy leaves out.

// Paths are from the project root, wherever vitest was started.
const projectRoot = fileURLToPath(new URL("../../", import.meta.url));
const readFileSync = (path: string, encoding: "utf8") => readAtPath(projectRoot + path, encoding);
const existsSync = (path: string) => existsAtPath(projectRoot + path);

const readJson = (path: string): unknown => JSON.parse(readFileSync(path, "utf8"));

function readCsv(path: string): Record<string, string>[] {
  const [header, ...lines] = readFileSync(path, "utf8").trim().split("\n");
  const columns = header.split(",");
  return lines.map((line) => Object.fromEntries(line.split(",").map((value, index) => [columns[index], value])));
}

const czechRole = RoleDefinition.parse(readJson("data/roles/recruiter.json"));
const romanianRole = RoleDefinition.parse(readJson("data/i18n/ro/roles/recruiter.json"));
const taskIds = ["recruiter-shortlist", "recruiter-hiring-funnel"];
const tasks = taskIds.map((id) => ({
  czech: TaskDefinition.parse(readJson(`data/tasks/${id}.json`)),
  romanian: TaskDefinition.parse(readJson(`data/i18n/ro/tasks/${id}.json`)),
}));
const keyOf = (path: string, id: string) => findEvaluatorKey({ [path]: readJson(path) }, id);

describe("Romanian recruiter role", () => {
  it("scores and caps exactly like the Czech one", () => {
    expect(romanianRole.id).toBe(czechRole.id);
    expect(romanianRole.rubric.map((dimension) => dimension.id)).toEqual(czechRole.rubric.map((dimension) => dimension.id));
    expect(romanianRole.levels.map(({ level, minAverage }) => [level, minAverage])).toEqual(
      czechRole.levels.map(({ level, minAverage }) => [level, minAverage]),
    );
    const { description: _romanian, ...romanianCap } = romanianRole.capRule;
    const { description: _czech, ...czechCap } = czechRole.capRule;
    expect(romanianCap).toEqual(czechCap);
    expect(Object.keys(romanianRole.microExercises).sort()).toEqual(Object.keys(czechRole.microExercises).sort());
  });
});

describe.each(tasks)("Romanian task $czech.id", ({ czech, romanian }) => {
  it("keeps the id, difficulty, time and materials of the Czech task", () => {
    expect(romanian.id).toBe(czech.id);
    expect(romanian.roleId).toBe(czech.roleId);
    expect(romanian.difficulty).toBe(czech.difficulty);
    expect(romanian.timeLimitMinutes).toBe(czech.timeLimitMinutes);
    expect(romanian.materials.map(({ id, type, rows }) => [id, type, rows])).toEqual(
      czech.materials.map(({ id, type, rows }) => [id, type, rows]),
    );
  });

  it("has every material file, with the columns and rows it describes", () => {
    for (const material of romanian.materials) {
      expect(material.file.startsWith("data/i18n/ro/"), material.file).toBe(true);
      expect(existsSync(material.file), material.file).toBe(true);
      if (material.type !== "csv") continue;
      const rows = readCsv(material.file);
      expect(rows).toHaveLength(material.rows ?? -1);
      expect(Object.keys(rows[0])).toEqual(material.dictionary?.map((entry) => entry.column));
    }
  });

  it("has a key with the same traps as the Czech one", () => {
    const czechKey = keyOf(`evaluator-data/${czech.id}.key.json`, czech.id);
    const romanianKey = keyOf(`evaluator-data/i18n/ro/${czech.id}.key.json`, czech.id);
    expect(romanianKey?.traps.map((trap) => trap.id)).toEqual(czechKey?.traps.map((trap) => trap.id));
  });

  it("writes ș and ț with a comma below, never with a cedilla", () => {
    const files = [`data/i18n/ro/tasks/${czech.id}.json`, `evaluator-data/i18n/ro/${czech.id}.key.json`];
    for (const file of [...files, ...romanian.materials.map((material) => material.file)]) {
      expect(readFileSync(file, "utf8"), file).not.toMatch(/[ŞşŢţ]/);
    }
  });
});

const shortlistKeyAt = (path: string) => readJson(path) as { traps: { title: string }[] };
const romanianShortlistKey = shortlistKeyAt("evaluator-data/i18n/ro/recruiter-shortlist.key.json");
const czechShortlistKey = shortlistKeyAt("evaluator-data/recruiter-shortlist.key.json");

describe("loading the Romanian recruiter", () => {
  it("gives the page only the Romanian tasks, with their own ids, materials and keys", async () => {
    const { loadRoles } = await import("./loadRoles");
    const { getEvaluatorKey } = await import("../evaluation/evaluatorKeys");
    const { getMaterialText } = await import("../materials/materialFiles");
    const { activeRoles, errors } = loadRoles("ro");
    expect(errors).toEqual([]);
    expect(activeRoles.map((task) => task.id)).toEqual(["ro-recruiter-shortlist", "ro-recruiter-hiring-funnel"]);
    expect(activeRoles.every((task) => task.roleId === "recruiter")).toBe(true);
    expect(getMaterialText(activeRoles[0].materials[0].file)).toBeTruthy();
    // Trap texts come from the key files, never written here: the public copy must not contain them.
    expect(getEvaluatorKey("ro-recruiter-shortlist")?.traps[0].title).toBe(romanianShortlistKey.traps[0].title);
    // The Czech page is unchanged.
    expect(loadRoles("cs").activeRoles.some((task) => task.id.startsWith("ro-"))).toBe(false);
    expect(getEvaluatorKey("recruiter-shortlist")?.traps[0].title).toBe(czechShortlistKey.traps[0].title);
  });

  it("lets the web server serve both languages, told apart by the task id", async () => {
    const { loadServerContent } = await import("../../server/content");
    const content = loadServerContent(projectRoot);
    expect(content.roles.errors).toEqual([]);
    const romanian = content.roles.activeRoles.find((task) => task.id === "ro-recruiter-hiring-funnel");
    expect(romanian?.taskTitle).toBe("De ce nu putem ocupa postul de Data engineer");
    expect(content.getMaterialText("data/i18n/ro/recruiter/oferte_refuzate.md")).toContain("Cluj-Napoca");
    for (const [id, file] of [
      ["ro-recruiter-hiring-funnel", "evaluator-data/i18n/ro/recruiter-hiring-funnel.key.json"],
      ["recruiter-hiring-funnel", "evaluator-data/recruiter-hiring-funnel.key.json"],
    ]) {
      expect(content.getEvaluatorKey(id)?.traps).toEqual(keyOf(file, "recruiter-hiring-funnel")?.traps);
    }
  });
});

// Calibration runs of the Romanian tasks (docs/LOKALIZACE.md, step 2d): the same three attempts as the
// Czech ones, with the same expected ranks and trap states, so the two evaluations can be compared.
describe.each(["recruiter-shortlist", "recruiter-hiring-funnel"])("Romanian calibration runs of %s", (taskId) => {
  type Run = { id: string; expected: unknown; transcript: { turn: number; kind: string; content: string; materialId?: string }[]; submission: string };
  const czech = readJson(`fixtures/${taskId}.calibration.json`) as { runs: Run[] };
  const romanian = readJson(`fixtures/ro-${taskId}.calibration.json`) as { roleId: string; runs: Run[] };
  const task = TaskDefinition.parse(readJson(`data/i18n/ro/tasks/${taskId}.json`));

  it("match the Czech runs in ranks, trap states and steps", () => {
    expect(romanian.roleId).toBe(`ro-${taskId}`);
    expect(romanian.runs.map((run) => [run.id, run.expected])).toEqual(czech.runs.map((run) => [run.id, run.expected]));
    for (const [index, run] of romanian.runs.entries()) {
      const czechRun = czech.runs[index];
      expect(run.transcript.map((item) => [item.turn, item.kind, item.materialId])).toEqual(
        czechRun.transcript.map((item) => [item.turn, item.kind, item.materialId]),
      );
    }
  });

  it("fit the deliverable and use Romanian letters", () => {
    const limit = Number(task.brief.deliverable.match(/cel mult\s+([\d.]+)/)?.[1].replace(".", ""));
    for (const run of romanian.runs) {
      expect(run.submission.length, run.id).toBeLessThanOrEqual(limit);
      const text = JSON.stringify(run);
      expect(text, run.id).not.toMatch(/[şţŞŢ]/);
      expect(text, run.id).not.toMatch(/\bK-\d|Kč|tis\./);
    }
  });
});
