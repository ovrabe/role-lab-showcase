import { composeTask, RoleDefinition, type RoleConfig } from "../roles/roleSchema.js";
import type { EvaluatorKey } from "../evaluation/evaluatorKeySchema.js";
import { parseSimpleCsv, type GeneratedTask, type PublicGeneratedTask } from "./generatedTask.js";
import { messagesFor } from "../i18n/index.js";
import { baseTaskId, taskLocaleOf, type Locale } from "../i18n/locale.js";

/**
 * A generated custom task (docs/SPEC.md, section 14) as the rest of the app sees a task: a
 * RoleConfig with the generic rubric (data/custom-task/role.json), two materials and, on the
 * server only, an evaluator key. The same functions run in the page and on the server, so
 * both build the same prompts from the same task.
 */

export const customRoleId = "custom-task";
const idPrefix = "custom-";

export const isCustomTask = (role: { roleId: string }) => role.roleId === customRoleId;
// A task generated on /en is English: its id gets the language prefix like a translated task
// ("en-custom-<id>"), so the prompts pick their language block from the id alone.
export const customTaskConfigId = (customTaskId: string, locale: Locale = "cs") =>
  locale === "cs" ? `${idPrefix}${customTaskId}` : `${locale}-${idPrefix}${customTaskId}`;
export const customTaskIdOf = (configId: string) => {
  const base = baseTaskId(configId);
  return base.startsWith(idPrefix) ? base.slice(idPrefix.length) : null;
};
export const customTaskLocaleOf = (configId: string): Locale => taskLocaleOf(configId);

// Paths outside data/, so they can never collide with a real material file.
const tableFile = (customTaskId: string) => `custom-task/${customTaskId}/tabulka.csv`;
const notesFile = (customTaskId: string) => `custom-task/${customTaskId}/poznamky.md`;

/** Parses the generic rubric; throws on a broken file, which tests catch before release. */
export function parseCustomRole(content: unknown): RoleDefinition {
  return RoleDefinition.parse(content);
}

export function composeCustomTask(definition: RoleDefinition, customTaskId: string, task: PublicGeneratedTask, locale: Locale = "cs"): RoleConfig {
  // The task's own language, not the page's: the server and every page build the same prompts.
  const texts = messagesFor(locale).customTask.task;
  const rows = parseSimpleCsv(task.table.csv).length - 1;
  const role = composeTask(definition, {
    id: customTaskConfigId(customTaskId, locale),
    roleId: customRoleId,
    title: task.title,
    difficulty: 1,
    assistantContext: texts.assistantContext(task.roleTitle),
    timeLimitMinutes: 15,
    brief: {
      ...task.brief,
      howToWork: texts.howToWork,
      dataNote: texts.dataNote,
    },
    materials: [
      {
        id: "tabulka",
        title: task.table.title,
        file: tableFile(customTaskId),
        type: "csv",
        rows,
        period: task.table.period,
        dictionary: task.table.columns.map((column) => ({ column: column.name, meaning: column.meaning })),
      },
      { id: "poznamky", title: task.notes.title, file: notesFile(customTaskId), type: "markdown" },
    ],
  });
  // The person's own role, not the generic "Vlastní výzva", is what the task is about.
  return { ...role, title: task.roleTitle, context: task.roleContext };
}

/** The text of the two materials, keyed by the paths composeCustomTask gives them. */
export function customMaterialTexts(customTaskId: string, task: PublicGeneratedTask): Map<string, string> {
  return new Map([
    [tableFile(customTaskId), task.table.csv.trim() + "\n"],
    [notesFile(customTaskId), task.notes.markdown.trim() + "\n"],
  ]);
}

/** The evaluator key in the shape of evaluator-data/*.key.json. Server only: it holds the trap. */
export function customEvaluatorKey(customTaskId: string, task: GeneratedTask, locale: Locale = "cs"): EvaluatorKey {
  const { cell: _cell, ...trap } = task.trap;
  return {
    roleId: customTaskConfigId(customTaskId, locale),
    traps: [{ id: "T1_past", ...trap }],
    judgmentMarkers: task.judgmentMarkers,
    facts: task.facts,
  };
}
