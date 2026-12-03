import { describe, expect, it } from "vitest";
import { addressesFormally, replyAddressesFormally } from "./formalAddress";

describe("addressesFormally", () => {
  it("recognises vykání in the evaluator's own wording", () => {
    for (const text of [
      "Úkol rozdělujete na tři kroky a u každého je jasné, co má AI vrátit.",
      "Doplňte první krok o cíle a přechod z Excelu.",
      "Napište kroky v pořadí.",
      "Zkontrolujte čísla.",
      "Přidejte kontrolu.",
      "Uveďte, co má AI vrátit.",
      "Vaše odpověď neobsahuje kontrolu.",
      "Pomohlo by vám to.",
      "Jste na dobré cestě.",
    ]) {
      expect(addressesFormally(text), text).toBe(true);
    }
  });

  it("leaves tykání and neutral wording alone", () => {
    for (const text of [
      "Žádáš o podrobnější osnovu a její vylepšení, ale úkol nerozdělíš na kroky.",
      "Napiš kroky v pořadí: cíle a publikum, osnova s časy, cvičení a materiály, nakonec kontrola.",
      "Začni krokem, kde si ujasníš tři dovednosti a publikum z Excelu.",
      "Ke kroku s podklady přidej kontrolu, že odpovídají cvičením a postupům v systému.",
      "Kontrolu máš u osnovy a u cvičení, podklady nekontroluješ.",
      "Odpověď upozorňuje na součet, chybí kontrola data.",
      "",
    ]) {
      expect(addressesFormally(text), text).toBe(false);
    }
  });
});

describe("replyAddressesFormally", () => {
  it("looks at the rationale and the tip only, and tolerates other shapes", () => {
    expect(replyAddressesFormally({ rationale: "Doplňte cíle.", tip: "Přidej kontrolu." })).toBe(true);
    expect(replyAddressesFormally({ rationale: "Doplň cíle.", tip: "Přidejte kontrolu." })).toBe(true);
    expect(replyAddressesFormally({ rationale: "Doplň cíle.", tip: "Přidej kontrolu.", evidence: [{ quote: "Napište to" }] })).toBe(false);
    expect(replyAddressesFormally(null)).toBe(false);
    expect(replyAddressesFormally({ rationale: 5 })).toBe(false);
  });
});
