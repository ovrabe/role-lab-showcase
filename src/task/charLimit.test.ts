import { describe, expect, it } from "vitest";
import { loadRoles } from "../roles/loadRoles";
import { charLimitFromDeliverable, submissionCharLimit } from "./SubmissionPanel";

describe("charLimitFromDeliverable", () => {
  it("reads the limit stated in the brief", () => {
    expect(charLimitFromDeliverable("Krátký e-mail pro marketing, nejvýš 800 znaků.")).toBe(800);
    expect(charLimitFromDeliverable("Návrh na jednu stranu, nejvýš 2 500 znaků: objednávka")).toBe(2500);
    expect(charLimitFromDeliverable("Návrh, nejvýš 2 500 znaků.")).toBe(2500);
  });

  it("reads the Romanian way of stating it, with or without a thousands dot", () => {
    expect(charLimitFromDeliverable("Un e-mail scurt pentru hiring manager, cel mult 800 de caractere.")).toBe(800);
    expect(charLimitFromDeliverable("Propunere, cel mult 2500 de caractere: de ce")).toBe(2500);
    expect(charLimitFromDeliverable("Propunere, cel mult 2.500 de caractere.")).toBe(2500);
    expect(charLimitFromDeliverable("Propunere, cel mult 100 caractere.")).toBe(100);
  });

  it("reads the English way of stating it, with or without a thousands comma", () => {
    expect(charLimitFromDeliverable("A short e-mail to the hiring manager, at most 800 characters.")).toBe(800);
    expect(charLimitFromDeliverable("A one-page paper, at most 2,500 characters. Committee")).toBe(2500);
    expect(charLimitFromDeliverable("A proposal, at most 2500 characters: why")).toBe(2500);
  });

  it("falls back to the general limit without a stated one", () => {
    expect(charLimitFromDeliverable("Krátký e-mail pro vedoucí.")).toBe(submissionCharLimit);
    expect(charLimitFromDeliverable("")).toBe(submissionCharLimit);
  });

  it("never goes above the general limit", () => {
    expect(charLimitFromDeliverable("Dlouhý text, nejvýš 5 000 znaků.")).toBe(submissionCharLimit);
  });

  // The counter must agree with the brief: every task states its limit in a form this reads.
  const { activeRoles } = loadRoles();
  it.each(activeRoles.map((task) => [task.id, task.brief.deliverable] as const))("%s states a readable limit", (_id, deliverable) => {
    expect(deliverable).toMatch(/nejvýš\s+[\d\s]+\s+znaků/);
    expect([800, 2500]).toContain(charLimitFromDeliverable(deliverable));
  });

  // The same for the translated tasks, with the limits of their Czech originals.
  const translatedTasks = [...loadRoles("ro").activeRoles, ...loadRoles("en").activeRoles];
  it.each(translatedTasks.map((task) => [task.id, task.brief.deliverable] as const))("%s states a readable limit", (id, deliverable) => {
    const original = activeRoles.find((task) => id.endsWith(`-${task.id}`) && id.length === task.id.length + 3);
    expect(charLimitFromDeliverable(deliverable)).toBe(charLimitFromDeliverable(original?.brief.deliverable ?? ""));
  });
});
