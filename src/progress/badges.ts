import { dimensionIds } from "../roles/roleSchema";
import { t } from "../i18n";
import { roleOfTask } from "../roles/taskRoles";
import { recommendedSkill, skillLevels, type ProgressAttempt } from "./progress";

/**
 * Badges for real behaviour, read from the evaluations (docs/PRODUCTION.md, part 10).
 * Nothing extra is stored: every badge is derived from the history. Once earned, a badge
 * stays, even if a later attempt is weaker, because a rule counts when it held at any point.
 */
export type BadgeGroup = "start" | "rhythm" | "data" | "mastery" | "growth" | "overall";
export type Badge = { id: string; title: string; description: string; group: BadgeGroup };

const groupOrder: BadgeGroup[] = ["start", "rhythm", "data", "mastery", "growth", "overall"];

export const badgeGroups = (): { id: BadgeGroup; title: string }[] => groupOrder.map((id) => ({ id, title: t().badgeGroups[id] }));

// Checked against the history up to one attempt: `upTo` ends with the attempt in question.
type BadgeRule = Pick<Badge, "id" | "group"> & { heldAfter: (upTo: ProgressAttempt[]) => boolean };

const latestOf = (upTo: ProgressAttempt[]) => upTo[upTo.length - 1];
const levelsBefore = (upTo: ProgressAttempt[]) => skillLevels(upTo.slice(0, -1));
const allTrapsCaught = (attempt: ProgressAttempt) => attempt.traps.total > 0 && attempt.traps.caught === attempt.traps.total;

// Days as people in Czechia count them.
const dayOf = (attempt: ProgressAttempt) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Prague" }).format(new Date(attempt.evaluatedAt));

const rules: BadgeRule[] = [
  { id: "first-attempt", group: "start", heldAfter: (upTo) => upTo.length >= 1 },
  { id: "five-attempts", group: "start", heldAfter: (upTo) => upTo.length >= 5 },
  { id: "ten-attempts", group: "start", heldAfter: (upTo) => upTo.length >= 10 },

  {
    id: "three-days",
    group: "rhythm",
    heldAfter: (upTo) => new Set(upTo.map(dayOf)).size >= 3,
  },
  {
    id: "seven-days",
    group: "rhythm",
    heldAfter: (upTo) => new Set(upTo.map(dayOf)).size >= 7,
  },

  {
    id: "data-detective",
    group: "data",
    heldAfter: (upTo) => allTrapsCaught(latestOf(upTo)),
  },
  {
    id: "detective-both-roles",
    group: "data",
    heldAfter: (upTo) => new Set(upTo.filter(allTrapsCaught).map((attempt) => roleOfTask(attempt.roleId))).size >= 2,
  },

  ...dimensionIds.map(
    (dimension): BadgeRule => ({
      id: `master-${dimension}`,
      group: "mastery",
      heldAfter: (upTo) => latestOf(upTo).scores[dimension] === 4,
    }),
  ),

  {
    id: "step-up",
    group: "growth",
    heldAfter: (upTo) => {
      const before = levelsBefore(upTo);
      return dimensionIds.some((dimension) => (latestOf(upTo).scores[dimension] ?? 0) > (before[dimension] ?? Infinity));
    },
  },
  {
    id: "big-leap",
    group: "growth",
    heldAfter: (upTo) => {
      const before = levelsBefore(upTo);
      return dimensionIds.some((dimension) => (latestOf(upTo).scores[dimension] ?? 0) - (before[dimension] ?? Infinity) >= 2);
    },
  },
  {
    id: "on-recommendation",
    group: "growth",
    heldAfter: (upTo) => {
      const before = levelsBefore(upTo);
      const focus = recommendedSkill(before);
      return focus !== null && (latestOf(upTo).scores[focus] ?? 0) > (before[focus] ?? Infinity);
    },
  },

  {
    id: "both-roles",
    group: "overall",
    heldAfter: (upTo) => new Set(upTo.map((attempt) => roleOfTask(attempt.roleId))).size >= 2,
  },
  {
    id: "no-weak-spot",
    group: "overall",
    heldAfter: (upTo) => dimensionIds.every((dimension) => (skillLevels(upTo)[dimension] ?? 0) >= 2),
  },
  {
    id: "all-round",
    group: "overall",
    heldAfter: (upTo) => dimensionIds.every((dimension) => (skillLevels(upTo)[dimension] ?? 0) >= 3),
  },
  {
    id: "level-three",
    group: "overall",
    heldAfter: (upTo) => latestOf(upTo).level >= 3,
  },
  {
    id: "level-four",
    group: "overall",
    heldAfter: (upTo) => latestOf(upTo).level >= 4,
  },
];

/** On how many different days the person trained (Czech time). */
export const trainingDays = (attempts: ProgressAttempt[]) => new Set(attempts.map(dayOf)).size;

const toBadge = ({ id, group }: BadgeRule): Badge => ({ id, group, ...t().badges[id] });

export function earnedBadges(attempts: ProgressAttempt[]): Badge[] {
  return rules
    .filter((rule) => attempts.some((_attempt, index) => rule.heldAfter(attempts.slice(0, index + 1))))
    .map(toBadge);
}

/** Badges one attempt added, for its result screen. */
export function badgesAt(attempts: ProgressAttempt[], index: number): Badge[] {
  if (index < 0 || index >= attempts.length) return [];
  const before = new Set(earnedBadges(attempts.slice(0, index)).map((badge) => badge.id));
  return earnedBadges(attempts.slice(0, index + 1)).filter((badge) => !before.has(badge.id));
}

export const allBadges = (): Badge[] => rules.map(toBadge);
