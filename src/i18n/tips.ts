import czechTips from "../../data/tips.json";
import romanianTips from "../../data/i18n/ro/tips.json";
import englishTips from "../../data/i18n/en/tips.json";
import { getLocale, type Locale } from "./index";

// Example prompts per area (data/tips.json and its translations): on the result for the
// weakest area, and one at random while the evaluation runs.
export type TipDimension = "framing" | "decomposition" | "verification" | "iteration" | "judgment";
type Tips = Record<TipDimension, string[]>;

const tipsByLocale: Record<Locale, Tips> = { cs: czechTips, ro: romanianTips, en: englishTips };

export function tipsFor(locale: Locale = getLocale()): Tips {
  return tipsByLocale[locale];
}
