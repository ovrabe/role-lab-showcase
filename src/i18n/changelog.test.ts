import { describe, expect, it } from "vitest";
import czech from "../../CHANGELOG.md?raw";
import english from "../../CHANGELOG.en.md?raw";

// "What's new" shows CHANGELOG.en.md under /en: a release must not forget to add it there.
const shape = (changelog: string) =>
  changelog
    .split("\n")
    .filter((line) => /^(## |### |\s*- )/.test(line))
    .map((line) => (line.startsWith("## ") ? line.match(/^## (\d+\.\d+\.\d+)/)![1] : line.replace(/^(\s*)(###|-).*/, "$1$2")));

describe("English release notes", () => {
  it("have the same versions, sections and points as the Czech ones", () => {
    expect(shape(english)).toEqual(shape(czech));
  });
});
