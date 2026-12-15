import { existsSync as existsAtPath, readFileSync as readAtPath } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { RoleDefinition, TaskDefinition } from "./roleSchema";
import { findEvaluatorKey } from "../evaluation/evaluatorKeySchema";
import { charLimitFromDeliverable } from "../task/SubmissionPanel";

// The English roles (docs/LOKALIZACE.md, step 4b) are translations set in an international company
// in the EU, not new tasks: the structure must match the Czech originals, amounts are in euros at
// 25 Kč to the euro (so every ratio stays), and every computed fact in the keys must follow from the
// English materials, or the evaluator would judge against numbers the person never saw.
// Trap texts are never written here: the public copy contains this file.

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

const czkPerEuro = 25;
const roleIds = ["ai-tech-lead", "project-manager", "recruiter"];
const taskIds = [
  "ai-tech-lead-ticket-routing",
  "ai-tech-lead-chatbot-pilot",
  "ai-tech-lead-model-migration",
  "project-manager-budget",
  "project-manager",
  "project-manager-go-live",
  "recruiter-shortlist",
  "recruiter-hiring-funnel",
];
const tasks = taskIds.map((id) => ({
  czech: TaskDefinition.parse(readJson(`data/tasks/${id}.json`)),
  english: TaskDefinition.parse(readJson(`data/i18n/en/tasks/${id}.json`)),
}));
const keyOf = (path: string, id: string) => findEvaluatorKey({ [path]: readJson(path) }, id);
type Facts = Record<string, any>;
const englishFacts = (id: string) => (readJson(`evaluator-data/i18n/en/${id}.key.json`) as { facts: Facts }).facts;
const czechFacts = (id: string) => (readJson(`evaluator-data/${id}.key.json`) as { facts: Facts }).facts;
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const round1 = (value: number) => Math.round(value * 10) / 10;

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
      expect(text, file).not.toMatch(/\bK-\d/);
    }
  });
});

describe("English recruiter", () => {
  it("keeps the Czech salaries in proportion and the same candidates", () => {
    const czech = readCsv("data/recruiter/kandidati.csv");
    readCsv("data/i18n/en/recruiter/candidates.csv").forEach((candidate, index) => {
      expect(Number(candidate.expected_salary_eur) * czkPerEuro).toBe(Number(czech[index].ocekavana_mzda_czk));
      expect(candidate.screening_score).toBe(czech[index].skore_screeningu);
      expect(candidate.sql === "yes").toBe(czech[index].sql === "ano");
    });
  });

  it("states each shortlist candidate as the table has them, and only C-07 misses the start date", () => {
    const facts = englishFacts("recruiter-shortlist");
    const [, highest] = facts.salary_range_eur;
    expect(facts.salary_range_eur.map((value: number) => value * czkPerEuro)).toEqual(czechFacts("recruiter-shortlist").mzdove_rozpeti_czk);
    const late: string[] = [];
    for (const candidate of readCsv("data/i18n/en/recruiter/candidates.csv")) {
      const fact = facts[candidate.candidate];
      expect(fact.screening_score).toBe(Number(candidate.screening_score));
      expect(fact.sql).toBe(candidate.sql === "yes");
      expect(fact.expected_salary_eur).toBe(Number(candidate.expected_salary_eur));
      expect(fact.salary_above_range).toBe(Number(candidate.expected_salary_eur) > highest);
      expect(fact.meets_1_march_start).toBe(fact.earliest_start <= "2027-03-01");
      if (!fact.meets_1_march_start) late.push(candidate.candidate);
    }
    expect(late).toEqual(["C-07"]);
  });

  it("states the funnel and the days to the offer as the tables have them", () => {
    const facts = englishFacts("recruiter-hiring-funnel");
    for (const row of readCsv("data/i18n/en/recruiter/funnel_data_engineer.csv")) {
      const fact = facts.funnel[row.source];
      expect(fact.applicants).toBe(Number(row.applicants));
      expect(fact.offer).toBe(Number(row.offer));
      expect(fact.cost_eur).toBe(Number(row.advertising_cost_eur));
      expect(fact.share_to_offer_pct).toBe(round1((Number(row.offer) / Number(row.applicants)) * 100));
      expect(fact.cost_per_offer_eur).toBe(Number(row.advertising_cost_eur) / Number(row.offer));
    }
    const days = readCsv("data/i18n/en/recruiter/offers_data_engineer.csv").map((row) => {
      const difference = (Date.parse(row.offer) - Date.parse(row.technical_interview)) / 86_400_000;
      expect(facts.days_from_technical_interview_to_offer[row.candidate]).toBe(difference);
      return difference;
    });
    expect(facts.average_days_to_offer).toBe(round1(sum(days) / days.length));
  });
});

describe("English project manager", () => {
  it("keeps the invoices in proportion and counts the duplicated one once", () => {
    const invoices = readCsv("data/i18n/en/project-manager/invoices_2026-10-09.csv");
    const czech = readCsv("data/project-manager/faktury_k_2026-10-09.csv");
    invoices.forEach((invoice, index) => expect(Number(invoice.amount_excl_vat_eur) * czkPerEuro).toBe(Number(czech[index].castka_bez_dph_czk)));
    const unique = [...new Map(invoices.map((invoice) => [invoice.invoice_number, invoice])).values()];
    const facts = englishFacts("project-manager-budget");
    expect(facts.export_rows).toBe(invoices.length);
    expect(facts.unique_invoices).toBe(unique.length);
    expect(facts.spent_with_duplicate_eur).toBe(sum(invoices.map((invoice) => Number(invoice.amount_excl_vat_eur))));
    expect(facts.spent_correct_eur).toBe(sum(unique.map((invoice) => Number(invoice.amount_excl_vat_eur))));
    expect(facts.approved_not_paid_eur).toBe(sum(unique.filter((invoice) => invoice.status !== "paid").map((invoice) => Number(invoice.amount_excl_vat_eur))));
    expect(facts.total_estimate_correct_eur).toBe(facts.spent_correct_eur + facts.remaining_costs_eur);
    expect(facts.reserve_correct_eur).toBe(168_000 - facts.total_estimate_correct_eur);
    // Every amount of the Czech key, divided by 25.
    const czechKey = czechFacts("project-manager-budget");
    expect(facts.total_estimate_with_duplicate_eur * czkPerEuro).toBe(czechKey.odhad_celkem_se_zdvojenou_fakturou_czk);
    expect(facts.overrun_with_duplicate_eur * czkPerEuro).toBe(czechKey.prekroceni_se_zdvojenou_fakturou_czk);
    expect(facts.remaining_costs_eur * czkPerEuro).toBe(czechKey.zbyvajici_naklady_czk);
  });

  it("puts the remaining costs and the plan in the same euros", () => {
    const plan = readFileSync("data/i18n/en/project-manager/remaining_costs_plan.md");
    const items = [...plan.matchAll(/\| [^|*]+ \| €([\d,]+) \|/g)].map((match) => Number(match[1].replace(/,/g, "")));
    expect(`€${sum(items).toLocaleString("en-GB")}`).toBe(plan.match(/\*\*€([\d,]+)\*\*/)?.[0].replace(/\*/g, ""));
    expect(sum(items)).toBe(englishFacts("project-manager-budget").remaining_costs_eur);
  });

  it("states the training of the go-live task as the attendance has it", () => {
    const trained = englishFacts("project-manager-go-live").trained;
    for (const row of readCsv("data/i18n/en/project-manager/training_attendance.csv")) {
      expect(trained[row.country]).toEqual({
        total: Number(row.agents_total),
        trained: Number(row.trained),
        share_pct: Math.round((Number(row.trained) / Number(row.agents_total)) * 100),
      });
    }
  });

  it("converts the amounts of the status task", () => {
    const facts = englishFacts("project-manager");
    const czech = czechFacts("project-manager");
    expect(facts.cr03.amount_eur * czkPerEuro).toBe(czech.cr03.castka_czk);
    expect(facts.budget.approved_eur * czkPerEuro).toBe(czech.rozpocet.schvaleny_czk);
    expect(facts.budget.estimate_with_cr03_eur).toBe(facts.budget.estimate_eur + facts.cr03.amount_eur);
    expect(facts.budget.estimate_with_cr03_pct).toBe(round1((facts.budget.estimate_with_cr03_eur / facts.budget.approved_eur) * 100));
  });
});

describe("English AI tech lead", () => {
  it("keeps the numbers of the routing and migration tests unchanged", () => {
    const czechByRequest = readCsv("data/ai-tech-lead/vysledky_po_pozadavcich.csv");
    readCsv("data/i18n/en/ai-tech-lead/results_by_request.csv").forEach((row, index) => {
      expect([row.request_id, row.correct_lark_s2, row.correct_quill_mini]).toEqual([
        czechByRequest[index].id_pozadavku,
        czechByRequest[index].spravne_lark_s2,
        czechByRequest[index].spravne_quill_mini,
      ]);
    });
    const czechByCategory = readCsv("data/ai-tech-lead/vysledky_podle_kategorii.csv");
    readCsv("data/i18n/en/ai-tech-lead/results_by_category.csv").forEach((row, index) => {
      expect([row.variant, row.requests, row.correctly_routed, row.accuracy_pct]).toEqual([
        czechByCategory[index].varianta,
        czechByCategory[index].pocet_pozadavku,
        czechByCategory[index].spravne_zarazeno,
        czechByCategory[index].presnost_pct,
      ]);
    });
  });

  it("counts the chatbot pilot as the weekly table has it", () => {
    const rows = readCsv("data/i18n/en/ai-tech-lead/chatbot_pilot_weeks.csv");
    const total = (column: string) => sum(rows.map((row) => Number(row[column])));
    const facts = englishFacts("ai-tech-lead-chatbot-pilot");
    expect(facts.total_conversations).toBe(total("conversations"));
    expect(facts.handed_to_human).toBe(total("handed_to_human"));
    expect(facts.left_without_reply).toBe(total("left_without_reply"));
    expect(facts.contacted_support_within_48h).toBe(total("contacted_support_within_48h"));
    expect(facts.really_resolved).toBe(facts.total_conversations - facts.handed_to_human - facts.left_without_reply - facts.contacted_support_within_48h);
    // The savings in euros are the Czech ones divided by 25, give or take the rounding to whole crowns.
    const czech = czechFacts("ai-tech-lead-chatbot-pilot");
    expect(Math.abs(facts.savings_really_resolved_eur * czkPerEuro - czech.uspora_se_skutecne_vyresenymi_czk)).toBeLessThan(1);
    expect(Math.abs(facts.monthly_savings_all_real_eur * czkPerEuro - czech.uspora_mesicne_vsichni_skutecne_czk)).toBeLessThan(1);
    const quality = readCsv("data/i18n/en/ai-tech-lead/quality_check_sample.csv");
    for (const result of ["correct", "partly", "wrong"]) {
      expect(quality.filter((row) => row.check_result === result)).toHaveLength(facts.quality_check[result]);
    }
  });

  it("prices the models on the measured tokens", () => {
    const prices: Record<string, [number, number]> = { "Lark S": [9.6, 38.4], "Lark S2": [6.4, 25.6], "Quill Mini": [11.2, 44.8] };
    const measured = readCsv("data/i18n/en/ai-tech-lead/shadow_run_measurements.csv");
    const actual = (model: string) =>
      sum(
        measured
          .filter((row) => row.model === model)
          .map((row) => (Number(row.calls_per_month) * (Number(row.avg_input_tokens) * prices[model][0] + Number(row.avg_output_tokens) * prices[model][1])) / 1e6),
      );
    const costs = englishFacts("ai-tech-lead-model-migration").monthly_costs_eur;
    expect(costs.lark_s_today).toBeCloseTo(actual("Lark S"), 2);
    expect(costs.lark_s2_actual).toBeCloseTo(actual("Lark S2"), 2);
    expect(costs.quill_mini_actual).toBeCloseTo(actual("Quill Mini"), 2);
    // Lark S2 costs more than today, against the team's estimate, and every model fits the budget.
    expect(costs.lark_s2_actual).toBeGreaterThan(costs.lark_s_today);
    expect(costs.lark_s2_team_estimate).toBeLessThan(costs.lark_s_today);
    expect(Math.max(costs.lark_s2_actual, costs.quill_mini_actual)).toBeLessThan(800);
    expect(readFileSync("data/i18n/en/ai-tech-lead/replacement_comparison.md")).toContain(`€${costs.lark_s2_team_estimate.toFixed(2)}`);
  });

  it("keeps each routing variant's price under the budget in the same proportion", () => {
    const facts = englishFacts("ai-tech-lead-ticket-routing");
    const czech = czechFacts("ai-tech-lead-ticket-routing");
    expect(facts.budget_per_month_eur * czkPerEuro).toBe(czech.rozpocet_mesicne_czk);
    for (const variant of ["A", "B", "C"]) expect(facts[variant].price_per_month_eur * czkPerEuro).toBe(czech[variant].cena_mesicne_czk);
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
    expect(untranslatedRoleCount("en")).toBe(6);
    expect(untranslatedRoleCount("cs")).toBe(0);
    const key = getEvaluatorKey("en-recruiter-shortlist");
    expect(key?.traps.map((trap) => trap.id)).toEqual(["T1_notice_period"]);
    expect(JSON.stringify(key)).toContain("C-07");
    expect(loadRoles("cs").activeRoles.some((task) => task.id.startsWith("en-"))).toBe(false);
  });

  it("lets the web server serve the English tasks, told apart by the task id", async () => {
    const { loadServerContent } = await import("../../server/content");
    const content = loadServerContent(projectRoot);
    expect(content.roles.errors).toEqual([]);
    const english = content.roles.activeRoles.find((task) => task.id === "en-project-manager-go-live");
    expect(english?.taskTitle).toBe("The go-live decision for 2 November");
    expect(content.getMaterialText("data/i18n/en/project-manager/training_attendance.csv")).toContain("HU,25,9");
    expect(content.getEvaluatorKey("en-ai-tech-lead-model-migration")?.traps.map((trap) => trap.id)).toEqual([
      "T1_eval_contamination",
      "T2_token_cost",
      "T3_latency_p95",
    ]);
  });
});

// Calibration runs of the English tasks (docs/LOKALIZACE.md, step 4d): the same attempts as the
// Czech ones, with the same expected ranks and trap states, so the two evaluations can be compared.
describe.each(taskIds)("English calibration runs of %s", (taskId) => {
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
      expect(text, run.id).not.toMatch(/[ěščřžďťňůĚŠČŘŽ]|Kč|\bK-\d/);
      expect(text, run.id).not.toMatch(/\b(he|she|his|her|him)\b/i);
    }
  });
});
