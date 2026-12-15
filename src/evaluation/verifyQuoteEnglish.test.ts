import { describe, expect, it } from "vitest";
import { quoteAppearsIn } from "./verifyQuote";

// English quotes (docs/LOKALIZACE.md, step 4c): the evaluator may copy a quote with other
// apostrophes, quotation marks or number formatting than the person typed.

describe("quotes in English", () => {
  it("are found whatever the apostrophes and quotation marks", () => {
    const source = "I don't trust the \"final\" figures, let's check them.";
    expect(quoteAppearsIn("I don’t trust the “final” figures", source)).toBe(true);
    expect(quoteAppearsIn("let’s check them", source)).toBe(true);
    expect(quoteAppearsIn("I don't trust the \"final\" figures", "I don’t trust the “final” figures.")).toBe(true);
    expect(quoteAppearsIn("the candidate’s notice period", "the candidate's notice period")).toBe(true);
  });

  it("are found with or without the thousands comma", () => {
    expect(quoteAppearsIn("a budget of 2,500", "We have a budget of 2500 for this.")).toBe(true);
    expect(quoteAppearsIn("a budget of 2500", "We have a budget of 2,500 for this.")).toBe(true);
    expect(quoteAppearsIn("1,250,000 in total", "1250000 in total")).toBe(true);
  });

  it("are found with the euro sign before or after the number, or none", () => {
    const source = "The licence costs €2,500 a year.";
    expect(quoteAppearsIn("costs €2,500 a year", source)).toBe(true);
    expect(quoteAppearsIn("costs 2,500 € a year", source)).toBe(true);
    expect(quoteAppearsIn("costs 2500 a year", source)).toBe(true);
    expect(quoteAppearsIn("costs €2500", "The licence costs €2,500 a year.")).toBe(true);
  });

  it("are still checked number by number and word by word", () => {
    expect(quoteAppearsIn("a budget of 2,600", "a budget of 2,500")).toBe(false);
    expect(quoteAppearsIn("a budget of 25,000", "a budget of 2,500")).toBe(false);
    expect(quoteAppearsIn("costs €250", "costs €2,500")).toBe(false);
    expect(quoteAppearsIn("I do trust the figures", "I don't trust the figures")).toBe(false);
    // A list keeps its numbers apart: "C-03, 500" is not 3500.
    expect(quoteAppearsIn("3500", "C-03, 500 applicants")).toBe(false);
  });

  it("leave Czech decimal commas as they matched before English", () => {
    expect(quoteAppearsIn("0.125 mg/l", "MIC je 0,125 mg/l.")).toBe(true);
    expect(quoteAppearsIn("1 500", "celkem 1,500 kusů")).toBe(true);
    expect(quoteAppearsIn("12,345", "číslo 12 345")).toBe(true);
  });
});
