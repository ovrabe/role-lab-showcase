import type { Screen } from "./AppScreens";
import { customTaskIdOf } from "./customTask/customTaskRole";
import { getLocale } from "./i18n";
import { baseTaskId, localeFromPath, localizedTaskId, pathWithLocale, pathWithoutLocale, taskLocaleOf, type Locale } from "./i18n/locale";

/**
 * The web version's addresses: every screen has its own path, and so do the tabs inside a task
 * and inside the admin (/ukol/<id>/podklady, /admin/ukoly). A link can lead to any of them and
 * a reload keeps the place. Only the web version has addresses; inside claude.ai the page has
 * none (src/useScreenHistory.ts).
 *
 * Old query links keep working (?prohlidka, ?jak-vznikl, ?testovani, ?admin, ?vlastni-vyzva=<id>):
 * initialScreen in src/AppScreens.tsx reads them and the address is rewritten to the path.
 *
 * A custom task has no id in its own address (/ukol/vlastni): the id is the key to its shared
 * link. The shared link itself is /vlastni-vyzva/<id>; Vercel Analytics gets it without the id
 * (src/ai/vercelInsights.ts).
 */

/** What the page knows, so an address with an unknown id leads home instead of to a broken screen. */
export type KnownContent = {
  hasRole(id: string): boolean;
  hasTask(id: string): boolean;
  hasChallenge(id: string): boolean;
  // The id of the custom task saved in this browser, if there is one.
  savedCustomTaskId(): string | null;
  // The author's calibration and sample screens exist only in the page built for the author.
  hasAuthorTools(): boolean;
};

// The tabs of a task (src/task/TabBar.tsx) and of the admin (src/screens/AdminScreen.tsx).
export const taskTabSegments = { brief: "zadani", materials: "podklady", assistant: "asistent", submit: "odevzdani" } as const;
export const taskResultSegment = "vysledek";
export const adminTabSegments = { overview: "prehled", tasks: "ukoly", models: "modely", approvals: "ke-schvaleni", feedback: "zpetna-vazba" } as const;

const customTaskSegment = "vlastni";

/** The path to a task; with a tab or "vysledek" after it. A custom task never shows its id. */
export function taskPath(taskId: string, segment?: string): string {
  // A translated task lives under its language, with the original id: /ro/ukol/recruiter-shortlist.
  const base =
    customTaskIdOf(taskId) !== null
      ? `/ukol/${customTaskSegment}`
      : pathWithLocale(`/ukol/${encodeURIComponent(baseTaskId(taskId))}`, taskLocaleOf(taskId));
  return segment ? `${base}/${segment}` : base;
}

/** The path that belongs to a screen. */
export function screenToPath(screen: Screen): string {
  const locale = getLocale();
  if (locale !== "cs") return translatedScreenPath(screen, locale);
  switch (screen.name) {
    case "home":
    case "welcome":
      return "/";
    case "tour":
      return "/prohlidka";
    // "about" is the old name of the page, still possible in the browser's history.
    case "makingOf":
    case "about":
      return "/o-projektu";
    case "methodology":
      return "/jak-hodnotime";
    case "challengeMap":
      return "/vyzvy";
    case "challenge":
      return `/vyzva/${encodeURIComponent(screen.challengeId)}`;
    case "role":
      // A custom task is no role: its id (the key to its shared link) never goes into a path.
      return customTaskIdOf(screen.roleId) !== null ? "/vlastni-vyzva" : `/role/${encodeURIComponent(screen.roleId)}`;
    case "task":
      return taskPath(screen.roleId);
    case "profile":
      return "/profil";
    case "releaseNotes":
      return "/co-je-noveho";
    case "testing":
      return "/testovani";
    case "customTask":
      return "/vlastni-vyzva";
    case "admin":
      return "/admin";
    case "calibration":
      return "/kalibrace";
    case "samples":
      return "/ukazky";
  }
}

// A translated page has only its roles and their tasks (docs/LOKALIZACE.md): /ro/recruiter,
// /ro/ukol/<id>. Every other screen falls back to the language's start, /ro.
function translatedScreenPath(screen: Screen, locale: Locale): string {
  if (screen.name === "role") return `/${locale}/${encodeURIComponent(screen.roleId)}`;
  if (screen.name === "task") return taskPath(screen.roleId);
  return `/${locale}`;
}

function translatedPathToScreen(pathname: string, locale: Locale, content: KnownContent): Screen | null {
  const parts = pathname.split("/").filter((part) => part !== "");
  const id = parts[1] !== undefined ? decode(parts[1]) : null;
  if (parts.length === 1) {
    const roleId = decode(parts[0]);
    return roleId && content.hasRole(roleId) ? { name: "role", roleId } : null;
  }
  if (parts[0]?.toLowerCase() !== "ukol" || !id || parts.length > 3) return null;
  const sub = parts.length === 3 ? decode(parts[2])?.toLowerCase() : undefined;
  if (parts.length === 3 && (!sub || (sub !== taskResultSegment && !isIn(taskTabSegments, sub)))) return null;
  const taskId = localizedTaskId(id, locale);
  return content.hasTask(taskId) ? { name: "task", roleId: taskId } : null;
}

const plainPages = new Map<string, Screen>([
  ["prohlidka", { name: "tour" }],
  ["o-projektu", { name: "makingOf" }],
  ["jak-hodnotime", { name: "methodology" }],
  ["vyzvy", { name: "challengeMap" }],
  ["profil", { name: "profile" }],
  ["co-je-noveho", { name: "releaseNotes" }],
  ["testovani", { name: "testing" }],
  ["vlastni-vyzva", { name: "customTask" }],
  ["admin", { name: "admin" }],
  ["kalibrace", { name: "calibration" }],
  ["ukazky", { name: "samples" }],
]);

function decode(part: string): string | null {
  try {
    return decodeURIComponent(part);
  } catch {
    return null;
  }
}

const isIn = (values: Record<string, string>, segment: string) => Object.values(values).includes(segment);

/**
 * The screen an address stands for, or null when it stands for none: "/" (the caller decides),
 * an unknown path, or an id the page does not have. Case and a trailing slash do not matter
 * in the page names; the ids are exact.
 */
export function pathToScreen(pathname: string, content: KnownContent): Screen | null {
  const locale = localeFromPath(pathname);
  if (locale !== "cs") return translatedPathToScreen(pathWithoutLocale(pathname), locale, content);
  const parts = pathname.split("/").filter((part) => part !== "");
  if (parts.length === 0 || parts.length > 3) return null;
  const page = decode(parts[0])?.toLowerCase();
  if (!page) return null;

  if (parts.length === 1) {
    const screen = plainPages.get(page) ?? null;
    if ((screen?.name === "calibration" || screen?.name === "samples") && !content.hasAuthorTools()) return null;
    return screen;
  }

  const id = decode(parts[1]);
  if (!id) return null;
  const sub = parts.length === 3 ? decode(parts[2])?.toLowerCase() : undefined;
  if (parts.length === 3 && !sub) return null;

  if (page === "admin") return parts.length === 2 && isIn(adminTabSegments, id.toLowerCase()) ? { name: "admin" } : null;
  // /vlastni-vyzva/<id>: a shared task. The id is read from the address by the screen itself.
  if (page === "vlastni-vyzva") return parts.length === 2 ? { name: "customTask" } : null;
  if (parts.length === 3 && page !== "ukol") return null;

  if (page === "vyzva") return content.hasChallenge(id) ? { name: "challenge", challengeId: id } : null;
  if (page === "role") return content.hasRole(id) ? { name: "role", roleId: id } : null;
  if (page === "ukol") {
    if (sub !== undefined && sub !== taskResultSegment && !isIn(taskTabSegments, sub)) return null;
    if (id === customTaskSegment) {
      const saved = content.savedCustomTaskId();
      return saved ? { name: "task", roleId: saved } : null;
    }
    return content.hasTask(id) ? { name: "task", roleId: id } : null;
  }
  return null;
}

/** The tab named in a task's address (/ukol/<id>/podklady), or null. The caller maps it to its own tab. */
export function taskSegmentOf(pathname: string): string | null {
  const parts = pathWithoutLocale(pathname).split("/").filter((part) => part !== "");
  const segment = parts[0]?.toLowerCase() === "ukol" && parts.length === 3 ? decode(parts[2])?.toLowerCase() : undefined;
  return segment && (segment === taskResultSegment || isIn(taskTabSegments, segment)) ? segment : null;
}

/** The tab named in the admin's address (/admin/ukoly), or null. */
export function adminSegmentOf(pathname: string): string | null {
  const parts = pathname.split("/").filter((part) => part !== "");
  const segment = parts[0]?.toLowerCase() === "admin" && parts.length === 2 ? decode(parts[1])?.toLowerCase() : undefined;
  return segment && isIn(adminTabSegments, segment) ? segment : null;
}

// The old links name their screen in the query. Once the path says it, these names are dropped
// from the address; everything else (campaign labels like ?utm_source, ?simulace in development) stays.
const oldScreenFlags = ["brana", "prohlidka", "jak-vznikl", "testovani", "vlastni-vyzva", "admin", "kalibrace", "ukazky"];

/** The query of an address without the old screen names. Returns "" or a string starting with "?". */
export function searchWithoutScreenFlags(search: string): string {
  const params = new URLSearchParams(search);
  for (const flag of oldScreenFlags) params.delete(flag);
  const rest = params.toString();
  return rest ? `?${rest}` : "";
}

/**
 * The id of a shared custom task: /vlastni-vyzva/<id>, or the old link /?vlastni-vyzva=<id>.
 * Null when the address names none (the person's own custom task page).
 */
export function sharedTaskIdOf(location: { pathname: string; search: string }): string | null {
  const parts = location.pathname.split("/").filter((part) => part !== "");
  if (parts.length === 2 && parts[0].toLowerCase() === "vlastni-vyzva") return decode(parts[1]);
  return new URLSearchParams(location.search).get("vlastni-vyzva") || null;
}
