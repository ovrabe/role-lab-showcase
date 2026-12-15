import { loadRoles } from "./loadRoles";
import { baseTaskId, localizedTaskId, taskLocaleOf } from "../i18n/locale";
import { getLocale, type Locale } from "../i18n";
import type { RoleConfig } from "./roleSchema";

// Saved attempts and sessions name the task in a field still called "roleId" (from the time
// when each role had one task, whose id is the role's id). Where the role itself matters,
// such as "in both roles", this maps a task to its role. An unknown id stays as it is.
// The task's own language decides where to look ("ro-…" in the Romanian content).
export function roleOfTask(taskId: string): string {
  return loadRoles(taskLocaleOf(taskId)).activeRoles.find((task) => task.id === taskId)?.roleId ?? taskId;
}

/**
 * The task of a saved attempt as a page in the given language should name it. The progress in the
 * browser is shared by all languages: an attempt made in another one shows the same task in this
 * language, or in its own when it has no translation here.
 */
export function taskForDisplay(taskId: string, locale: Locale = getLocale()): RoleConfig | undefined {
  const find = (id: string, language: Locale) => loadRoles(language).activeRoles.find((task) => task.id === id);
  return find(localizedTaskId(baseTaskId(taskId), locale), locale) ?? find(taskId, taskLocaleOf(taskId));
}
