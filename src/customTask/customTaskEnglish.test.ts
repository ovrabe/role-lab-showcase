import { describe, expect, it } from "vitest";
import { composeCustomTask, customTaskConfigId, customTaskIdOf, customTaskLocaleOf, parseCustomRole } from "./customTaskRole";
import { withCharLimit } from "./generatedTask";
import { charLimitFromDeliverable } from "../task/SubmissionPanel";
import { sampleGeneratedTask } from "./sampleGeneratedTask";
import roleFile from "../../data/custom-task/role.json";
import { setLocale } from "../i18n";

// The language of a custom task is in its id (docs/LOKALIZACE.md, step 4c), never the page's.
const definition = parseCustomRole(roleFile);

describe("custom task language", () => {
  it("keeps Czech ids as they were and prefixes English ones", () => {
    expect(customTaskConfigId("AbCdEfGhIjKl")).toBe("custom-AbCdEfGhIjKl");
    expect(customTaskConfigId("AbCdEfGhIjKl", "en")).toBe("en-custom-AbCdEfGhIjKl");
    expect(customTaskIdOf("custom-AbCdEfGhIjKl")).toBe("AbCdEfGhIjKl");
    expect(customTaskIdOf("en-custom-AbCdEfGhIjKl")).toBe("AbCdEfGhIjKl");
    expect(customTaskIdOf("en-recruiter-shortlist")).toBeNull();
    expect(customTaskLocaleOf("custom-AbCdEfGhIjKl")).toBe("cs");
    expect(customTaskLocaleOf("en-custom-AbCdEfGhIjKl")).toBe("en");
    // A random id may itself start with "en-": the Czech task still stays Czech.
    expect(customTaskLocaleOf(customTaskConfigId("en-AbCdEfGhI"))).toBe("cs");
    expect(customTaskIdOf(customTaskConfigId("en-AbCdEfGhI"))).toBe("en-AbCdEfGhI");
  });

  it("builds the task texts in the task's language, whatever the page's", () => {
    setLocale("en");
    try {
      const czech = composeCustomTask(definition, "AbCdEfGhIjKl", sampleGeneratedTask);
      expect(czech.assistantContext).toMatch(/^lidé v roli/);
      const english = composeCustomTask(definition, "AbCdEfGhIjKl", sampleGeneratedTask, "en");
      expect(english.id).toBe("en-custom-AbCdEfGhIjKl");
      expect(english.assistantContext).toMatch(/^people in the role of/);
    } finally {
      setLocale("cs");
    }
  });

  it("states the character limit in English so the submission field reads it", () => {
    expect(withCharLimit("A short email to the head of purchasing, at most 1,000 characters.", "en")).toBe("A short email to the head of purchasing, at most 800 characters.");
    expect(withCharLimit("A short email to the head of purchasing.", "en")).toBe("A short email to the head of purchasing, at most 800 characters.");
    expect(withCharLimit("At most 500 characters, an email.", "en")).toBe("At most 800 characters, an email.");
    expect(charLimitFromDeliverable(withCharLimit("An email.", "en"))).toBe(800);
    // Czech unchanged.
    expect(withCharLimit("Krátký e-mail.")).toBe("Krátký e-mail, nejvýš 800 znaků.");
  });
});
