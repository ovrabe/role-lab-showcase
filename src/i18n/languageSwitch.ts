import type { Screen } from "../AppScreens";
import { loadChallenges } from "../challenges/loadChallenges";
import { customTaskIdOf } from "../customTask/customTaskRole";
import { loadRoles } from "../roles/loadRoles";
import { roleOfTask } from "../roles/taskRoles";
import { screenToPath, searchWithoutScreenFlags, sharedTaskIdOf, sharedTaskPath } from "../screenUrl";
import { baseTaskId, localizedTaskId, type FullLocale } from "./locale";

/**
 * The same screen in the other language, for the switch in the header (docs/LOKALIZACE.md).
 * A role or a task the other language does not have yet leads to its home page, and so do the
 * pages that exist only in Czech (admin, tester scenario, author's tools) when going to English.
 */
export function screenInLocale(screen: Screen, target: FullLocale): Screen {
  const home: Screen = { name: "home" };
  const hasRole = (roleId: string) => loadRoles(target).activeRoles.some((task) => task.roleId === roleId);
  switch (screen.name) {
    case "role":
      return hasRole(screen.roleId) ? screen : home;
    case "task": {
      // A custom task has no language of its own: it stays open.
      if (customTaskIdOf(screen.roleId) !== null) return screen;
      const taskId = localizedTaskId(baseTaskId(screen.roleId), target);
      if (loadRoles(target).activeRoles.some((task) => task.id === taskId)) return { name: "task", roleId: taskId };
      const roleId = roleOfTask(screen.roleId);
      return hasRole(roleId) ? { name: "role", roleId } : home;
    }
    case "challenge": {
      const challengeId = localizedTaskId(baseTaskId(screen.challengeId), target);
      return loadChallenges(target).challenges.some((challenge) => challenge.id === challengeId) ? { name: "challenge", challengeId } : { name: "challengeMap" };
    }
    case "welcome":
      return home;
    case "admin":
    case "testing":
    case "calibration":
    case "samples":
      return target === "cs" ? screen : home;
    default:
      return screen;
  }
}

/** The address of the screen in the other language, with the campaign labels of the current one. */
export function switchedPath(screen: Screen, target: FullLocale, location: { pathname?: string; search: string }): string {
  // A shared custom task keeps its id, otherwise a colleague who opened the link would lose the task.
  const sharedId = location.pathname === undefined ? null : sharedTaskIdOf({ pathname: location.pathname, search: location.search });
  if (sharedId !== null) return sharedTaskPath(sharedId, target) + searchWithoutScreenFlags(location.search);
  return screenToPath(screenInLocale(screen, target), target) + searchWithoutScreenFlags(location.search);
}
