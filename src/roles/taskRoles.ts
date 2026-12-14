import { loadRoles } from "./loadRoles";
import { taskLocaleOf } from "../i18n/locale";

// Saved attempts and sessions name the task in a field still called "roleId" (from the time
// when each role had one task, whose id is the role's id). Where the role itself matters,
// such as "in both roles", this maps a task to its role. An unknown id stays as it is.
// The task's own language decides where to look ("ro-…" in the Romanian content).
export function roleOfTask(taskId: string): string {
  return loadRoles(taskLocaleOf(taskId)).activeRoles.find((task) => task.id === taskId)?.roleId ?? taskId;
}
