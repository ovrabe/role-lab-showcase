import { describe, expect, it } from "vitest";
import { taskForDisplay } from "./taskRoles";

describe("naming the task of a saved attempt", () => {
  it("shows an attempt from another language under the name of the page's language", () => {
    expect(taskForDisplay("qa-release", "en")?.taskTitle).toBe("Release version 3.8?");
    expect(taskForDisplay("en-qa-release", "cs")?.taskTitle).toBe("Vydat verzi 3.8?");
    expect(taskForDisplay("ro-recruiter-shortlist", "en")?.id).toBe("en-recruiter-shortlist");
  });

  it("keeps the name in the attempt's own language when the task is not translated", () => {
    expect(taskForDisplay("research-associate-inflammation", "en")?.id).toBe("research-associate-inflammation");
  });

  it("knows no task for an unknown id", () => {
    expect(taskForDisplay("removed-task", "en")).toBeUndefined();
    expect(taskForDisplay("custom-3f9a1c0b7d", "cs")).toBeUndefined();
  });
});
