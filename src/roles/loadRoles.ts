import { getMaterialText } from "../materials/materialFiles";
import { parseRoles, type LoadedRoles } from "./parseRoles";
import { getLocale, type Locale } from "../i18n";

export type { LoadedRoles, RoleLoadError } from "./parseRoles";

// Vite inlines every matching JSON at build time, so the single-file page
// needs no network. Only public role configs match; evaluator keys live elsewhere.
const roleFiles = import.meta.glob("../../data/roles/*.json", { eager: true, import: "default" });
const taskFiles = import.meta.glob("../../data/tasks/*.json", { eager: true, import: "default" });
// Translations (docs/LOKALIZACE.md): data/i18n/<locale>/roles and tasks.
const translatedRoleFiles = import.meta.glob("../../data/i18n/*/roles/*.json", { eager: true, import: "default" });
const translatedTaskFiles = import.meta.glob("../../data/i18n/*/tasks/*.json", { eager: true, import: "default" });

const ofLocale = (files: Record<string, unknown>, locale: Locale) =>
  Object.fromEntries(Object.entries(files).filter(([path]) => path.includes(`/data/i18n/${locale}/`)));

const loaded = new Map<Locale, LoadedRoles>();

/** The roles and tasks of the page's language: Czech, or only the translated ones. */
export function loadRoles(locale: Locale = getLocale()): LoadedRoles {
  let roles = loaded.get(locale);
  if (!roles) {
    roles =
      locale === "cs"
        ? parseRoles(roleFiles, taskFiles, getMaterialText)
        : parseRoles(ofLocale(translatedRoleFiles, locale), ofLocale(translatedTaskFiles, locale), getMaterialText, locale);
    loaded.set(locale, roles);
  }
  return roles;
}
