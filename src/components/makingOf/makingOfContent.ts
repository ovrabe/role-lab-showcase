// Content of the making-of page (src/screens/MakingOfScreen.tsx). Facts come from the git
// history, the tests and the calibration runs. Update them together at each release:
// statusDate, figures, workingDays here; the test and task counts also in src/i18n/areas/making.ts. No money amounts on purpose (the author's decision):
// they make the project read as a hobby; mechanisms like limits and budgets stay.

export const statusDate = "25. 12. 2026";

export const sourceCodeUrl = "https://github.com/ovrabe/role-lab-showcase";

// The labels are in src/i18n/areas/making.ts.
export const figures = [
  { value: "9 / 22 / 15", label: "scope" },
  { value: "< 1 min", label: "speed" },
  { value: "44", label: "releases" },
  { value: "3", label: "models" },
  { value: "13", label: "checks" },
  { value: "1490", label: "tests" },
] as const;

/**
 * Working days from `git log` (days without commits left out, month is 1-based): commits and
 * estimated active hours. Hours use the method in the note under the chart: gaps between
 * commits up to 60 minutes count as work, each new session adds 15 minutes.
 */
export const workingDays: { month: number; day: number; commits: number; hours: number }[] = [
  { month: 9, day: 30, commits: 10, hours: 2.0 },
  { month: 10, day: 1, commits: 8, hours: 2.54 },
  { month: 10, day: 2, commits: 2, hours: 0.32 },
  { month: 10, day: 3, commits: 27, hours: 4.74 },
  { month: 11, day: 7, commits: 13, hours: 2.61 },
  { month: 11, day: 8, commits: 16, hours: 3.4 },
  { month: 11, day: 9, commits: 2, hours: 0.63 },
  { month: 11, day: 11, commits: 6, hours: 2.3 },
  { month: 11, day: 14, commits: 30, hours: 4.23 },
  { month: 11, day: 15, commits: 52, hours: 5.82 },
  { month: 11, day: 16, commits: 54, hours: 8.08 },
  { month: 11, day: 17, commits: 31, hours: 2.14 },
  { month: 11, day: 20, commits: 30, hours: 5.26 },
  { month: 11, day: 21, commits: 18, hours: 3.78 },
  { month: 11, day: 23, commits: 23, hours: 4.33 },
  { month: 11, day: 24, commits: 16, hours: 1.53 },
  { month: 11, day: 25, commits: 27, hours: 4.63 },
  { month: 11, day: 26, commits: 4, hours: 0.36 },
  { month: 12, day: 2, commits: 24, hours: 3.76 },
  { month: 12, day: 3, commits: 2, hours: 0.26 },
  { month: 12, day: 6, commits: 8, hours: 0.83 },
  { month: 12, day: 14, commits: 29, hours: 4.04 },
  { month: 12, day: 15, commits: 31, hours: 5.2 },
  { month: 12, day: 24, commits: 10, hours: 0.48 },
  { month: 12, day: 25, commits: 4, hours: 0.43 },
];

/** The prototype phase, highlighted in the chart: up to the full prototype (3. 10.). */
export const prototypeEnd = { month: 10, day: 3 };

/** Milestones shown on the chart; their hours are read from workingDays, their labels from the dictionary. */
export const chartMilestones = [
  { month: 10, day: 1 },
  { month: 11, day: 9 },
  { month: 11, day: 14 },
  { month: 11, day: 21 },
  { month: 12, day: 3 },
];

// Date and verdict of each decision; the words are in the dictionary, in the same order.
export const decisions = [
  { date: "9. 11.", tone: "accepted" },
  { date: "17. 11.", tone: "accepted" },
  { date: "17. 11.", tone: "rejected" },
  { date: "20. 11.", tone: "stopped" },
  { date: "21. 11.", tone: "accepted" },
  { date: "21. 11.", tone: "stopped" },
  { date: "15. 12.", tone: "accepted" },
] as const;

export const pipeline = ["spec", "code", "tests", "build", "release", "production"] as const;
