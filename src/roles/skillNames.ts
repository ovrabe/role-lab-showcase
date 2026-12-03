import type { DimensionId } from "./roleSchema.js";

// The five skills by name, the same in every role (the rubric's own names may say more,
// like "Úsudek a výsledek"). Used where no role is at hand: badges, challenges.
export const skillNames: Record<DimensionId, string> = {
  framing: "Zadání a kontext",
  decomposition: "Rozklad úkolu",
  verification: "Ověřování",
  iteration: "Iterace",
  judgment: "Úsudek a výsledek",
};

// What a challenge on each skill trains, in one plain sentence (shown on the challenge screen).
// Neutral on purpose: it must never hint that the AI's answer holds a mistake or what to look for.
export const skillGoals: Record<DimensionId, string> = {
  framing: "zadat AI cíl, souvislosti i omezení, aby nemusela hádat.",
  decomposition: "rozdělit práci na kroky a ke každému napsat, co od AI chceš.",
  verification: "poznat, jestli se na odpověď AI dá spolehnout.",
  iteration: "odpověď AI zlepšit konkrétními opravami.",
  judgment: "rozhodnout se samostatně a rozhodnutí obhájit, ne jen převzít doporučení AI.",
};
