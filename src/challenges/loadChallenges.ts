import { getLocale, type Locale } from "../i18n";
import { parseChallenges, type LoadedChallenges } from "./parseChallenges";

export type { LoadedChallenges, ChallengeLoadError } from "./parseChallenges";

// Inlined by Vite at build time, like the role configs. Only the public part of each
// challenge matches here; the evaluator's keys live in evaluator-data/challenges/.
const challengeFiles = import.meta.glob("../../data/challenges/*.json", { eager: true, import: "default" });
// Translations (docs/LOKALIZACE.md): data/i18n/<locale>/challenges.
const translatedChallengeFiles = import.meta.glob("../../data/i18n/*/challenges/*.json", { eager: true, import: "default" });

const loaded = new Map<Locale, LoadedChallenges>();

/** The challenges of the page's language. */
export function loadChallenges(locale: Locale = getLocale()): LoadedChallenges {
  let challenges = loaded.get(locale);
  if (!challenges) {
    const files =
      locale === "cs"
        ? challengeFiles
        : Object.fromEntries(Object.entries(translatedChallengeFiles).filter(([path]) => path.includes(`/data/i18n/${locale}/`)));
    challenges = parseChallenges(files, locale);
    loaded.set(locale, challenges);
  }
  return challenges;
}
