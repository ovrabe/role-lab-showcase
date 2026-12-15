import { describe, expect, it } from "vitest";
import { chartMilestones, decisions, figures, pipeline, prototypeEnd, workingDays } from "./makingOfContent";
import { messagesFor } from "../../i18n";
import { quoteCheckCode } from "../../screens/MakingOfScreen";
import verifyQuoteSource from "../../evaluation/verifyQuote.ts?raw";
import changelog from "../../../CHANGELOG.md?raw";
import smokeCheck from "../../../scripts/smoke-check.mjs?raw";

// The chart (DevelopmentChart.tsx) has room for five milestone labels. One more than it had rows for
// made the whole "O projektu" page fail to render on the first try of 3.0.0.
const labelRowsInChart = 5;

describe("making-of chart data", () => {
  it("has no more milestones than the chart has label rows", () => {
    expect(chartMilestones.length).toBeLessThanOrEqual(labelRowsInChart);
  });

  it("puts every milestone and the end of the prototype on a day that has data", () => {
    const hasDay = (month: number, day: number) => workingDays.some((entry) => entry.month === month && entry.day === day);
    for (const milestone of chartMilestones) expect(hasDay(milestone.month, milestone.day), `${milestone.day}. ${milestone.month}.`).toBe(true);
    expect(hasDay(prototypeEnd.month, prototypeEnd.day)).toBe(true);
  });

  it("lists the working days in time order, once each", () => {
    const keys = workingDays.map((entry) => entry.month * 100 + entry.day);
    expect(keys).toEqual([...keys].sort((a, b) => a - b));
    expect(new Set(keys).size).toBe(keys.length);
  });
});

// The words of the page are in the dictionary, the numbers here: both must stay in step.
describe("making-of texts", () => {
  it.each(["cs", "en"] as const)("match the content in %s", (locale) => {
    const { makingOf, chart, diagram } = messagesFor(locale);
    expect(makingOf.decisions).toHaveLength(decisions.length);
    expect(chart.milestones).toHaveLength(chartMilestones.length);
    expect(diagram.operations).toHaveLength(5);
    for (const stage of pipeline) expect(makingOf.pipeline[stage].title).toBeTruthy();
    const tests = figures.find((figure) => figure.label === "tests")!.value;
    expect(makingOf.pipeline.tests.detail).toContain(tests);
  });
});

// Facts that went stale unnoticed in 3.2.0.
describe("making-of facts", () => {
  const figure = (label: string) => figures.find((entry) => entry.label === label)!.value;
  const releases = [...changelog.matchAll(/^## (\d+)\.(\d+)\.(\d+) – (\d+)\. (\d+)\./gm)].map(([, ...numbers]) => numbers.map(Number));

  it("counts every release of the changelog", () => {
    expect(figure("releases")).toBe(String(releases.length));
  });

  it("shows every major version in the chart on its day", () => {
    for (const [major, minor, patch, day, month] of releases) {
      if (minor !== 0 || patch !== 0) continue;
      const index = chartMilestones.findIndex((entry) => entry.month === month && entry.day === day);
      expect(index, `${major}.0.0`).toBeGreaterThanOrEqual(0);
      expect(messagesFor("cs").chart.milestones[index]).toBe(`Verze ${major}.0`);
    }
  });

  it("counts the checks of the live site", () => {
    const checks = String(smokeCheck.match(/^await check\(/gm)!.length);
    expect(figure("checks")).toBe(checks);
    for (const locale of ["cs", "en"] as const) expect(messagesFor(locale).makingOf.pipeline.production.detail).toContain(checks);
  });

  it("shows the real quote check", () => {
    const withoutComments = verifyQuoteSource.replace(/^\s*\/\/.*\n/gm, "");
    expect(withoutComments).toContain(quoteCheckCode);
  });
});
