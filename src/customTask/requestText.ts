import { messagesFor } from "../i18n/index.js";
import type { Locale } from "../i18n/locale.js";

export type CustomTaskFields = { role: string; situation: string; deliverable: string; data: string | null };

/**
 * The description of a custom task as the generator gets it. The page shows it in the preview
 * ("Exactly this is sent to the server") and the server builds it again from the same fields,
 * so both use this one function, with the labels in the language of the page.
 */
export function buildRequestText(fields: CustomTaskFields, locale: Locale): string {
  const label = messagesFor(locale).customTask.request;
  return [label.role(fields.role.trim()), label.situation(fields.situation.trim()), label.deliverable(fields.deliverable.trim()), fields.data ? `\n${fields.data}` : ""]
    .join("\n")
    .trim();
}
