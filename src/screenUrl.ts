import type { Screen } from "./AppScreens";
import { customTaskIdOf } from "./customTask/customTaskRole";
import { getLocale } from "./i18n";
import { baseTaskId, isFullLocale, localeFromPath, localizedTaskId, pathWithLocale, pathWithoutLocale, taskLocaleOf, type FullLocale, type Locale } from "./i18n/locale";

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

/** A part of a task's address: one of its tabs, or the result after submitting. */
export type TaskPart = keyof typeof taskTabSegments | "result";

/**
 * The words of the addresses in a language with the whole app (docs/LOKALIZACE.md). Czech has
 * them without a prefix, English under /en. The admin, the tester scenario and the author's
 * tools have only their Czech address.
 */
type AddressWords = {
  pages: Record<"tour" | "makingOf" | "methodology" | "challengeMap" | "challenge" | "role" | "task" | "profile" | "releaseNotes" | "customTask", string>;
  taskParts: Record<TaskPart, string>;
  // The task part of a custom task's address, in place of its id (the key to its shared link).
  customTask: string;
};

const czechWords: AddressWords = {
  pages: {
    tour: "prohlidka",
    makingOf: "o-projektu",
    methodology: "jak-hodnotime",
    challengeMap: "vyzvy",
    challenge: "vyzva",
    role: "role",
    task: "ukol",
    profile: "profil",
    releaseNotes: "co-je-noveho",
    customTask: "vlastni-vyzva",
  },
  taskParts: { ...taskTabSegments, result: taskResultSegment },
  customTask: "vlastni",
};

const englishWords: AddressWords = {
  pages: {
    tour: "tour",
    makingOf: "about",
    methodology: "how-we-evaluate",
    challengeMap: "challenges",
    challenge: "challenge",
    role: "role",
    task: "task",
    profile: "profile",
    releaseNotes: "whats-new",
    customTask: "custom-task",
  },
  taskParts: { brief: "brief", materials: "materials", assistant: "assistant", submit: "submit", result: "result" },
  customTask: "custom",
};

// Romanian (a language with its roles only) keeps the Czech words of a task: /ro/ukol/<id>/podklady.
const wordsOf = (locale: Locale): AddressWords => (locale === "en" ? englishWords : czechWords);

/** The path to a task; with a tab or the result after it. A custom task never shows its id. */
export function taskPath(taskId: string, part?: TaskPart, pageLocale: Locale = getLocale()): string {
  // A translated task lives under its language, with the original id: /ro/ukol/recruiter-shortlist.
  // A custom task has no language of its own: it goes under the page's.
  const isCustom = customTaskIdOf(taskId) !== null;
  const locale = isCustom ? pageLocale : taskLocaleOf(taskId);
  const words = wordsOf(locale);
  const id = isCustom ? words.customTask : encodeURIComponent(baseTaskId(taskId));
  const base = pathWithLocale(`/${words.pages.task}/${id}`, locale);
  return part ? `${base}/${words.taskParts[part]}` : base;
}

/** The shared link of a custom task (/vlastni-vyzva/<id>, /en/custom-task/<id>), without the site. */
export function sharedTaskPath(customTaskId: string, locale: Locale = getLocale()): string {
  const words = wordsOf(isFullLocale(locale) ? locale : "cs");
  return pathWithLocale(`/${words.pages.customTask}/${encodeURIComponent(customTaskId)}`, isFullLocale(locale) ? locale : "cs");
}

/** The path that belongs to a screen, in the page's language or another one (the language switch). */
export function screenToPath(screen: Screen, locale: Locale = getLocale()): string {
  if (!isFullLocale(locale)) return translatedScreenPath(screen, locale);
  const words = wordsOf(locale).pages;
  const page = (path: string) => pathWithLocale(path, locale);
  switch (screen.name) {
    case "home":
    case "welcome":
      return page("/");
    case "tour":
      return page(`/${words.tour}`);
    // "about" is the old name of the page, still possible in the browser's history.
    case "makingOf":
    case "about":
      return page(`/${words.makingOf}`);
    case "methodology":
      return page(`/${words.methodology}`);
    case "challengeMap":
      return page(`/${words.challengeMap}`);
    case "challenge":
      // Like a task: a translated challenge has the original id in its address.
      return page(`/${words.challenge}/${encodeURIComponent(baseTaskId(screen.challengeId))}`);
    case "role":
      // A custom task is no role: its id (the key to its shared link) never goes into a path.
      return page(customTaskIdOf(screen.roleId) !== null ? `/${words.customTask}` : `/${words.role}/${encodeURIComponent(screen.roleId)}`);
    case "task":
      return taskPath(screen.roleId, undefined, locale);
    case "profile":
      return page(`/${words.profile}`);
    case "releaseNotes":
      return page(`/${words.releaseNotes}`);
    case "customTask":
      return page(`/${words.customTask}`);
    // In Czech only, so without a language.
    case "testing":
      return "/testovani";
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
  if (parts.length === 3 && (!sub || !isIn(czechWords.taskParts, sub))) return null;
  const taskId = localizedTaskId(id, locale);
  return content.hasTask(taskId) ? { name: "task", roleId: taskId } : null;
}

// The pages without an id, by the word in their address.
function plainPagesOf(locale: FullLocale): Map<string, Screen> {
  const words = wordsOf(locale).pages;
  const pages = new Map<string, Screen>([
    [words.tour, { name: "tour" }],
    [words.makingOf, { name: "makingOf" }],
    [words.methodology, { name: "methodology" }],
    [words.challengeMap, { name: "challengeMap" }],
    [words.profile, { name: "profile" }],
    [words.releaseNotes, { name: "releaseNotes" }],
    [words.customTask, { name: "customTask" }],
  ]);
  if (locale === "cs") {
    pages.set("testovani", { name: "testing" });
    pages.set("admin", { name: "admin" });
    pages.set("kalibrace", { name: "calibration" });
    pages.set("ukazky", { name: "samples" });
  }
  return pages;
}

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
  if (!isFullLocale(locale)) return translatedPathToScreen(pathWithoutLocale(pathname), locale, content);
  const words = wordsOf(locale);
  const parts = pathWithoutLocale(pathname).split("/").filter((part) => part !== "");
  if (parts.length === 0 || parts.length > 3) return null;
  const page = decode(parts[0])?.toLowerCase();
  if (!page) return null;

  if (parts.length === 1) {
    const screen = plainPagesOf(locale).get(page) ?? null;
    if ((screen?.name === "calibration" || screen?.name === "samples") && !content.hasAuthorTools()) return null;
    return screen;
  }

  const id = decode(parts[1]);
  if (!id) return null;
  const sub = parts.length === 3 ? decode(parts[2])?.toLowerCase() : undefined;
  if (parts.length === 3 && !sub) return null;

  if (locale === "cs" && page === "admin") return parts.length === 2 && isIn(adminTabSegments, id.toLowerCase()) ? { name: "admin" } : null;
  // /vlastni-vyzva/<id>: a shared task. The id is read from the address by the screen itself.
  if (page === words.pages.customTask) return parts.length === 2 ? { name: "customTask" } : null;
  if (parts.length === 3 && page !== words.pages.task) return null;

  if (page === words.pages.challenge) {
    const challengeId = localizedTaskId(id, locale);
    return content.hasChallenge(challengeId) ? { name: "challenge", challengeId } : null;
  }
  if (page === words.pages.role) return content.hasRole(id) ? { name: "role", roleId: id } : null;
  if (page === words.pages.task) {
    if (sub !== undefined && !isIn(words.taskParts, sub)) return null;
    if (id === words.customTask) {
      const saved = content.savedCustomTaskId();
      return saved ? { name: "task", roleId: saved } : null;
    }
    const taskId = localizedTaskId(id, locale);
    return content.hasTask(taskId) ? { name: "task", roleId: taskId } : null;
  }
  return null;
}

/** The part of a task named in its address (/ukol/<id>/podklady, /en/task/<id>/result), or null. */
export function taskPartOf(pathname: string): TaskPart | null {
  const words = wordsOf(localeFromPath(pathname));
  const parts = pathWithoutLocale(pathname).split("/").filter((part) => part !== "");
  const segment = parts[0]?.toLowerCase() === words.pages.task && parts.length === 3 ? decode(parts[2])?.toLowerCase() : undefined;
  if (!segment) return null;
  return (Object.keys(words.taskParts) as TaskPart[]).find((part) => words.taskParts[part] === segment) ?? null;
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

/** Whether the query names a screen the old way (?prohlidka, ?admin): such a link is a Czech one. */
export function hasScreenInQuery(search: string): boolean {
  const params = new URLSearchParams(search);
  return oldScreenFlags.some((flag) => params.has(flag));
}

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
  const locale = localeFromPath(location.pathname);
  const parts = pathWithoutLocale(location.pathname).split("/").filter((part) => part !== "");
  if (isFullLocale(locale) && parts.length === 2 && parts[0].toLowerCase() === wordsOf(locale).pages.customTask) return decode(parts[1]);
  return new URLSearchParams(location.search).get("vlastni-vyzva") || null;
}
