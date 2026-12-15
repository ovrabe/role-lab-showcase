import type { Screen } from "./AppScreens";
import { loadRoles } from "./roles/loadRoles";
import { getLocale } from "./i18n";
import { isFullLocale } from "./i18n/locale";

/**
 * Where "home" leads. A page in a language with its roles only (/ro) has no home page of its own (docs/LOKALIZACE.md):
 * its start is the role it translates. Apart from src/AppScreens.tsx, so the history code
 * does not pull in every screen.
 */
export function homeScreen(): Screen {
  const { activeRoles } = loadRoles();
  if (isFullLocale(getLocale()) || activeRoles.length === 0) return { name: "home" };
  return { name: "role", roleId: activeRoles[0].roleId };
}
