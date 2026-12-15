import { readItem, writeItem } from "../session/sessionStorage";
import { RoleDefinition, type RoleConfig } from "../roles/roleSchema";
import { registerMaterialTexts } from "../materials/materialFiles";
import { GeneratedTask, type PublicGeneratedTask } from "./generatedTask";
import { composeCustomTask, customMaterialTexts, customTaskConfigId } from "./customTaskRole";
import type { Locale } from "../i18n/locale";

// The last generated custom task, kept in this browser so it can be solved after a reload.
// Only the public part: the trap stays on the server. One task a day, so one slot is enough.

const storageKey = "role-lab:custom-task";
const PublicTask = GeneratedTask.omit({ trap: true, judgmentMarkers: true, facts: true });

// locale: the language it was generated in; a task saved before English existed has none and is Czech.
export type SavedCustomTask = { id: string; task: PublicGeneratedTask; locale?: Locale };

const roleFile = Object.values(import.meta.glob("../../data/custom-task/role.json", { eager: true, import: "default" }))[0];
const customRole = RoleDefinition.parse(roleFile);

export function saveCustomTask(saved: SavedCustomTask): void {
  writeItem(storageKey, JSON.stringify(saved));
}

export function loadCustomTask(): SavedCustomTask | null {
  const raw = readItem(storageKey);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { id?: unknown; task?: unknown; locale?: unknown };
    const task = PublicTask.safeParse(parsed.task);
    const locale = parsed.locale === "en" ? "en" : undefined;
    return typeof parsed.id === "string" && task.success ? { id: parsed.id, task: task.data, ...(locale ? { locale } : {}) } : null;
  } catch {
    return null;
  }
}

/** The saved task as a RoleConfig for the task screen, with its materials ready to show. */
export function savedCustomRole(configId: string): RoleConfig | null {
  const saved = loadCustomTask();
  if (!saved || configId !== savedCustomConfigId(saved)) return null;
  registerMaterialTexts(customMaterialTexts(saved.id, saved.task));
  return composeCustomTask(customRole, saved.id, saved.task, saved.locale);
}

export const savedCustomConfigId = (saved: SavedCustomTask) => customTaskConfigId(saved.id, saved.locale);
