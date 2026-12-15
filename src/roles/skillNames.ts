import { t } from "../i18n/index.js";

// The five skills by name, the same in every role (the rubric's own names may say more,
// like "Úsudek a výsledek"). Used where no role is at hand: badges, challenges.
export const skillNames = () => t().skillNames;

// What a challenge on each skill trains (the texts are in src/i18n/areas/challenges.ts).
export const skillGoals = () => t().skillGoals;
