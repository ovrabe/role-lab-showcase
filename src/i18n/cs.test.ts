import { describe, expect, it } from "vitest";
import { t } from "./index";

// The texts with a number or a choice in them moved here from the components; the Czech
// wording must stay exactly as it was (docs/LOKALIZACE.md, step 1).
describe("Czech dictionary", () => {
  it("is the default language", () => {
    expect(t().locale).toBe("cs-CZ");
  });

  it("counts the remaining messages in the Czech plural", () => {
    const { remaining } = t().assistant;
    expect(remaining(25, 25)).toBe("Zbývá 25 zpráv z 25");
    expect(remaining(4, 25)).toBe("Zbývají 4 zprávy z 25");
    expect(remaining(2, 25)).toBe("Zbývají 2 zprávy z 25");
    expect(remaining(1, 25)).toBe("Zbývá 1 zpráva z 25");
    expect(remaining(0, 25)).toBe("Zbývá 0 zpráv z 25");
  });

  it("names the gate of a locked task with or without its title", () => {
    const { lockReason } = t().roleTasks;
    expect(lockReason("Doporučení", 3, "Pracuje s AI")).toBe("Odemkne se, až v úkolu „Doporučení“ dosáhneš úrovně 3 (Pracuje s AI).");
    expect(lockReason(null, 3, undefined)).toBe("Odemkne se, až v úkolu obtížnosti 2 dosáhneš úrovně 3.");
  });

  it("writes averages with a decimal comma", () => {
    expect(t().formatAverage(2.6)).toBe("2,6");
    expect(t().formatAverage(3)).toBe("3,0");
  });

  it("says one unverified quote in the singular", () => {
    const { unverifiedQuotes } = t().evaluation.flags;
    expect(unverifiedQuotes(1)).toBe("Jedna citace se v záznamu ani v odevzdání nenašla. Zkontroluj ji.");
    expect(unverifiedQuotes(3)).toBe("3 citací se v záznamu ani v odevzdání nenašlo. Zkontroluj je.");
  });
});
