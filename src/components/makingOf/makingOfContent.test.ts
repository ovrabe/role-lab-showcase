import { describe, expect, it } from "vitest";
import { chartMilestones, decisions, figures, pipeline, prototypeEnd, workingDays } from "./makingOfContent";
import { messagesFor } from "../../i18n";

// The chart (DevelopmentChart.tsx) has room for four milestone labels, one row each. A fifth one
// made the whole "O projektu" page fail to render on the first try of 3.0.0.
const labelRowsInChart = 4;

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
