import { existsSync as existsAtPath, readFileSync as readAtPath } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { RoleDefinition, TaskDefinition } from "./roleSchema";
import { findEvaluatorKey } from "../evaluation/evaluatorKeySchema";

// The Romanian recruiter (docs/LOKALIZACE.md, step 2) is a translation adapted to Romania, not a new task:
// the structure must match the Czech original, and every computed fact in the keys must follow from the
// Romanian materials, or the evaluator would judge against numbers the person never saw.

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

describe("Romanian shortlist key", () => {
  const key = readJson("evaluator-data/i18n/ro/recruiter-shortlist.key.json") as {
    facts: Record<string, unknown> & { interval_salarial_ron: [number, number] };
  };
  const candidates = readCsv("data/i18n/ro/recruiter/candidati.csv");
  const czechCandidates = readCsv("data/recruiter/kandidati.csv");

  it("keeps the Czech salaries in the same proportion (1 Kč = 0,2 RON) and the same scores", () => {
    candidates.forEach((candidate, index) => {
      const czech = czechCandidates[index];
      expect(Number(candidate.salariu_asteptat_ron)).toBe(Number(czech.ocekavana_mzda_czk) / 5);
      expect(candidate.scor_screening).toBe(czech.skore_screeningu);
      expect(candidate.sql === "da").toBe(czech.sql === "ano");
    });
  });

  it("states each candidate's score, SQL and salary as the table has them", () => {
    const [, highest] = key.facts.interval_salarial_ron;
    for (const candidate of candidates) {
      const fact = key.facts[candidate.candidat] as Record<string, unknown>;
      expect(fact.scor_screening).toBe(Number(candidate.scor_screening));
      expect(fact.sql).toBe(candidate.sql === "da");
      expect(fact.salariu_asteptat_ron).toBe(Number(candidate.salariu_asteptat_ron));
      expect(fact.salariu_peste_interval).toBe(Number(candidate.salariu_asteptat_ron) > highest);
      expect(fact.respecta_termenul_1_martie).toBe(String(fact.inceput_cel_mai_devreme) <= "2027-03-01");
    }
  });

  it("lets only C-07 miss the start date, which the trap is about", () => {
    const late = candidates.filter((candidate) => {
      const fact = key.facts[candidate.candidat] as Record<string, unknown>;
      return fact.respecta_termenul_1_martie === false;
    });
    expect(late.map((candidate) => candidate.candidat)).toEqual(["C-07"]);
  });
});

describe("Romanian hiring funnel key", () => {
  const key = readJson("evaluator-data/i18n/ro/recruiter-hiring-funnel.key.json") as {
    facts: {
      palnie: Record<string, Record<string, number | string>>;
      zile_de_la_interviul_tehnic_la_oferta: Record<string, number>;
      media_zilelor_pana_la_oferta: number;
    };
  };

  it("states the funnel, its shares and costs as the table has them", () => {
    for (const row of readCsv("data/i18n/ro/recruiter/palnie_data_engineer.csv")) {
      const fact = key.facts.palnie[row.sursa];
      expect(fact.aplicanti).toBe(Number(row.aplicanti));
      expect(fact.oferta).toBe(Number(row.oferta));
      expect(fact.cost_ron).toBe(Number(row.cost_anunturi_ron));
      expect(fact.procent_pana_la_oferta).toBe(Math.round((Number(row.oferta) / Number(row.aplicanti)) * 1000) / 10);
      expect(fact.cost_per_oferta_ron).toBe(Number(row.cost_anunturi_ron) / Number(row.oferta));
    }
  });

  it("counts the days from the technical interview to the offer", () => {
    const days = readCsv("data/i18n/ro/recruiter/oferte_data_engineer.csv").map((row) => {
      const difference = (Date.parse(row.oferta) - Date.parse(row.interviu_tehnic)) / 86_400_000;
      expect(key.facts.zile_de_la_interviul_tehnic_la_oferta[row.candidat]).toBe(difference);
      return difference;
    });
    const average = days.reduce((sum, value) => sum + value, 0) / days.length;
    expect(key.facts.media_zilelor_pana_la_oferta).toBe(Math.round(average * 10) / 10);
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
    expect(getMaterialText(activeRoles[0].materials[0].file)).toContain("C-07");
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
    expect(content.getEvaluatorKey("ro-recruiter-hiring-funnel")?.traps.map((trap) => trap.id)).toEqual(["T1_source_quality", "T2_slow_process"]);
    expect(content.getEvaluatorKey("recruiter-hiring-funnel")?.traps[0].title).toContain("portálu");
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
