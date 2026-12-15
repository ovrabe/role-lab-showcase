/**
 * Which language a page or a task is in (docs/LOKALIZACE.md). No React and no browser here:
 * the web server uses the same rules to pick the content and the instructions of a task.
 *
 * A translated task keeps the id of its Czech original in data/i18n/<locale>/, and the app
 * gives it the language as a prefix ("ro-recruiter-shortlist"). Saved work, progress, metrics
 * and the server's lookups then keep the two languages apart without knowing about languages.
 */
export const locales = ["cs", "ro", "en"] as const;
export type Locale = (typeof locales)[number];

/** Languages other than Czech, which have their own content in data/i18n/<locale>/. */
export const translatedLocales = ["ro", "en"] as const satisfies readonly Locale[];
export type TranslatedLocale = (typeof translatedLocales)[number];

/**
 * Languages with the whole app: home page, tour, challenges, profile, the other pages. The rest
 * (Romanian) has only its translated roles and their tasks, and starts at its first role.
 */
export const fullLocales = ["cs", "en"] as const satisfies readonly Locale[];
export type FullLocale = (typeof fullLocales)[number];

/** Where the language chosen with the switch in the header is kept (src/components/LanguageSwitch.tsx). */
export const localeChoiceKey = "role-lab:locale";

export const isFullLocale = (locale: Locale): locale is FullLocale => (fullLocales as readonly string[]).includes(locale);

/** Languages whose texts no native speaker has reviewed yet: their pages carry a beta label (docs/LOKALIZACE.md). */
export const betaLocales: readonly Locale[] = ["ro"];

const isTranslated = (value: string): value is TranslatedLocale => (translatedLocales as readonly string[]).includes(value);

/** The language of an address: "/ro" and everything under it is Romanian, the rest Czech. */
export function localeFromPath(pathname: string): Locale {
  const first = pathname.split("/").find((part) => part !== "")?.toLowerCase() ?? "";
  return isTranslated(first) ? first : "cs";
}

/** The address without its language part: "/ro/ukol/x" gives "/ukol/x", "/ro" gives "/". */
export function pathWithoutLocale(pathname: string): string {
  const parts = pathname.split("/").filter((part) => part !== "");
  if (parts.length > 0 && isTranslated(parts[0].toLowerCase())) parts.shift();
  return `/${parts.join("/")}`;
}

/** The address with the language part in front; Czech has none. */
export function pathWithLocale(path: string, locale: Locale): string {
  if (locale === "cs") return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** The app's id of a task in a language: the Czech one as it is, others with the prefix. */
export function localizedTaskId(taskId: string, locale: Locale): string {
  return locale === "cs" ? taskId : `${locale}-${taskId}`;
}

/** The language of a task from its id. */
export function taskLocaleOf(taskId: string): Locale {
  const prefix = taskId.split("-")[0];
  return isTranslated(prefix) ? prefix : "cs";
}

/** The id of the original task, as its files and evaluator key have it. */
export function baseTaskId(taskId: string): string {
  const locale = taskLocaleOf(taskId);
  return locale === "cs" ? taskId : taskId.slice(locale.length + 1);
}

/**
 * Where a visit to the bare root (/) should go instead, or null to stay on the Czech home page.
 * Only the root: any other address names its language itself, and an old link with a screen in
 * its query (/?prohlidka, /?admin) is a Czech one. The language chosen with the switch in the
 * header wins; without one, a browser that lists Czech or Slovak stays in Czech, any other goes
 * to English (docs/LOKALIZACE.md).
 */
export function firstVisitPath(visit: {
  pathname: string;
  search: string;
  hasScreenInQuery: boolean;
  savedLocale: string | null;
  browserLanguages: readonly string[];
}): string | null {
  const isRoot = visit.pathname.split("/").every((part) => part === "");
  if (!isRoot || visit.hasScreenInQuery) return null;
  const saved = (fullLocales as readonly string[]).includes(visit.savedLocale ?? "") ? (visit.savedLocale as FullLocale) : null;
  const readsCzech = visit.browserLanguages.some((language) => /^(cs|sk)\b/i.test(language));
  const locale: FullLocale = saved ?? (readsCzech || visit.browserLanguages.length === 0 ? "cs" : "en");
  return locale === "cs" ? null : pathWithLocale("/", locale) + visit.search;
}
