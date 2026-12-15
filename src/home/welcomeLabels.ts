import { t } from "../i18n";
import type { RoleConfig } from "../roles/roleSchema";

// What the welcome screen asks ("Co v práci děláš?") is answered with the field, not the job title:
// "Nákup" is easier to pick than "Category manager" for someone who does not use that title.
// A role that is not listed here falls back to its own title, so a new role needs no change in the code.
export function welcomeLabel(role: RoleConfig): string {
  return t().welcome.fields[role.roleId] ?? role.title;
}
