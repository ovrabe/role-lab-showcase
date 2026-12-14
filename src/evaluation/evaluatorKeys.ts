import { findEvaluatorKey, type EvaluatorKey } from "./evaluatorKeySchema";
import { isWebBuild } from "../buildFlags";
import { baseTaskId, taskLocaleOf } from "../i18n/locale";

export type { EvaluatorKey } from "./evaluatorKeySchema";

// The claude.ai pages bundle the keys (docs/SPEC.md, section 5). The web build leaves
// them out: its server holds them and sends the trap explanations after submission.
const keyFiles: Record<string, unknown> = isWebBuild
  ? {}
  : import.meta.glob("../../evaluator-data/*.key.json", { eager: true, import: "default" });
const translatedKeyFiles: Record<string, unknown> = isWebBuild
  ? {}
  : import.meta.glob("../../evaluator-data/i18n/*/*.key.json", { eager: true, import: "default" });

/** The key of a task; a translated task ("ro-…") has its own key, under the original task's id. */
export function getEvaluatorKey(roleId: string): EvaluatorKey | null {
  const locale = taskLocaleOf(roleId);
  if (locale === "cs") return findEvaluatorKey(keyFiles, roleId);
  const ofLocale = Object.fromEntries(
    Object.entries(translatedKeyFiles).filter(([path]) => path.includes(`/evaluator-data/i18n/${locale}/`)),
  );
  return findEvaluatorKey(ofLocale, baseTaskId(roleId));
}
