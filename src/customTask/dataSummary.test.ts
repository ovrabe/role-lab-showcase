import { describe, expect, it } from "vitest";
import { utils, write } from "xlsx";
import { describeSummary, limits, roughly, summarizeFile, summarizeRows } from "./dataSummary";

const table = [
  ["Produkt", "Prodáno ks", "Tržby Kč", "Datum", "Skladem", "Poznámka"],
  ["Mikina Nordic", "120", "358 800", "2. 11. 2026", "ano", "Tajný zákazník Novák"],
  ["Bunda Arctic", "45", "224 550", "2026-11-09", "ne", ""],
  ["Mikina Nordic", "98", "293 020", "16.11.2026", "ano", "VIP odběratel"],
];

describe("summarizeRows", () => {
  const summary = summarizeRows("prodeje.csv", table);

  it("recognises types and counts rows", () => {
    expect(summary.rows).toBe(3);
    expect(summary.columns.map((column) => column.type)).toEqual(["text", "číslo", "číslo", "datum", "ano/ne", "text"]);
  });

  it("never carries a value from a text column, only how many different values there are", () => {
    const text = JSON.stringify(summary) + describeSummary(summary, new Set());
    for (const secret of ["Mikina Nordic", "Bunda Arctic", "Novák", "VIP odběratel"]) expect(text).not.toContain(secret);
    expect(summary.columns[0]).toMatchObject({ distinct: 2 });
    expect(summary.columns[5]).toMatchObject({ distinct: 2, empty: 1 });
  });

  it("rounds numbers to two significant digits and dates to months", () => {
    expect(summary.columns[2]).toMatchObject({ min: 220000, max: 360000 });
    expect(summary.columns[3]).toMatchObject({ from: "2026-11", to: "2026-11" });
    expect(roughly(358800)).toBe(360000);
    expect(roughly(-0.0347)).toBe(-0.035);
    expect(roughly(0)).toBe(0);
  });

  it("writes Czech plurals and spaces in thousands", () => {
    const text = describeSummary(summary, new Set());
    expect(text).toContain("3 řádky");
    expect(text).toContain("2 různé hodnoty");
    expect(text).toContain("zhruba od 220\u00a0000 do 360\u00a0000");
  });

  it("leaves out the columns the person unticks", () => {
    const text = describeSummary(summary, new Set(["Poznámka", "Tržby Kč"]));
    expect(text).not.toContain("Poznámka");
    expect(text).not.toContain("Tržby");
    expect(text).toContain("Prodáno ks: číslo");
  });

  it("copes with an empty header cell, too many columns and long names", () => {
    const wide = [Array.from({ length: 40 }, (_, index) => (index === 0 ? "" : "x".repeat(100))), Array.from({ length: 40 }, () => "1")];
    const result = summarizeRows("wide.csv", wide);
    expect(result.columns).toHaveLength(limits.columns);
    expect(result.columns[0].name).toBe("Sloupec 1");
    expect(result.columns[1].name).toHaveLength(limits.nameLength);
  });
});

describe("summarizeFile", () => {
  const asFile = (data: ArrayBuffer | string, name: string) => new File([data], name);

  it("reads an Excel file the same way as a CSV", async () => {
    const book = utils.book_new();
    utils.book_append_sheet(book, utils.aoa_to_sheet(table), "List1");
    const buffer = write(book, { type: "array", bookType: "xlsx" });
    const summary = await summarizeFile(asFile(buffer, "prodeje.xlsx"));
    expect(summary.rows).toBe(3);
    expect(summary.columns.map((column) => column.name)).toEqual(table[0]);
  });

  it("reads a CSV with Czech characters", async () => {
    const summary = await summarizeFile(asFile("Středisko;Částka\nVýroba;1200\nSklad;800\n", "naklady.csv"));
    expect(summary.columns.map((column) => column.name)).toEqual(["Středisko", "Částka"]);
    expect(summary.columns[1].type).toBe("číslo");
  });

  it("reads a CSV saved by Czech Excel in windows-1250", async () => {
    // "Středisko;Částka" in windows-1250: ř = 0xF8, Č = 0xC8, á = 0xE1.
    const bytes = new Uint8Array([0x53, 0x74, 0xf8, 0x65, 0x64, 0x69, 0x73, 0x6b, 0x6f, 0x3b, 0xc8, 0xe1, 0x73, 0x74, 0x6b, 0x61, 0x0a, 0x41, 0x3b, 0x31, 0x0a]);
    const summary = await summarizeFile(asFile(bytes.buffer, "export.csv"));
    expect(summary.columns.map((column) => column.name)).toEqual(["Středisko", "Částka"]);
  });

  it("explains what to do with an old .xls or a locked file, and still reads plain text called .xls", async () => {
    const book = utils.book_new();
    utils.book_append_sheet(book, utils.aoa_to_sheet(table), "List1");
    const old = write(book, { type: "array", bookType: "xls" });
    await expect(summarizeFile(asFile(old, "prodeje.xls"))).rejects.toThrow("Ulož tabulku v Excelu jako .xlsx");
    // A file locked with a password keeps the .xlsx name but has the same container.
    await expect(summarizeFile(asFile(old, "prodeje.xlsx"))).rejects.toThrow("s heslem");
    const page = "<html><table><tr><td>Zbozi</td></tr><tr><td>A</td></tr></table></html>";
    await expect(summarizeFile(asFile(page, "export.xls"))).rejects.toThrow("Ulož tabulku v Excelu jako .xlsx");
    expect((await summarizeFile(asFile("Zbozi\tKusy\nA\t12\n", "export.xls"))).columns.map((column) => column.name)).toEqual(["Zbozi", "Kusy"]);
  });

  it("rejects an empty table and a file over the size limit", async () => {
    await expect(summarizeFile(asFile("Jen záhlaví\n", "a.csv"))).rejects.toThrow("prázdná");
    const big = { size: limits.fileBytes + 1, name: "big.csv", arrayBuffer: async () => new ArrayBuffer(0) } as unknown as File;
    await expect(summarizeFile(big)).rejects.toThrow("10 MB");
  });

  // One column "X" of number cells, each with its Excel number format, read back as a person's file.
  async function columnOf(cells: [value: number | boolean | string | null, format?: string][], { bookType = "xlsx" as "xlsx" | "ods", date1904 = false } = {}) {
    const sheet = utils.aoa_to_sheet([["X", "Y"], ...cells.map(([value]) => [value, "y"])]);
    cells.forEach(([, format], index) => {
      if (format) sheet[`A${index + 2}`].z = format;
    });
    const book = utils.book_new();
    utils.book_append_sheet(book, sheet, "List1");
    if (date1904) book.Workbook = { WBProps: { date1904: true } };
    return (await summarizeFile(asFile(write(book, { type: "array", bookType }), `a.${bookType}`))).columns[0];
  }

  it.each([
    ["thousands separator", "#,##0"],
    ["decimals", "#,##0.00"],
    ["Czech currency", '#,##0\\ "Kč"'],
    ["currency with a language", "[$€-407]#,##0.00"],
    ["a text with % in quotes", '#,##0" % z cíle"'],
    ["shown in thousands", "#,##0,"],
    ["scientific", "0.00E+00"],
    ["no format", "General"],
  ])("takes the real number whatever Excel shows: %s", async (_name, format) => {
    expect(await columnOf([[45000, format], [1200, format]])).toMatchObject({ type: "číslo", min: 1200, max: 45000 });
  });

  it("reads small, large and negative numbers of one column alike", async () => {
    const format = "#,##0;(#,##0)";
    expect(await columnOf([[450, format], [45000, format]])).toMatchObject({ type: "číslo", min: 450, max: 45000 });
    expect(await columnOf([[-45000, format], [3400000, format]])).toMatchObject({ type: "číslo", min: -45000, max: 3400000 });
    expect(await columnOf([[1e-16], [1200]])).toMatchObject({ type: "číslo", min: 0, max: 1200 });
  });

  it("keeps percents as people read them", async () => {
    expect(await columnOf([[0.25, "0%"], [0.4, "0.0%"]])).toMatchObject({ type: "číslo", min: 25, max: 40 });
  });

  it.each(["m/d/yy", "d.m.yyyy", "d.m.yyyy h:mm", "yyyy-mm-dd", "d-mmm-yy", "[$-405]d. mmmm yyyy", "mmmm"])(
    "recognises a date in the format %s",
    async (format) => {
      // 46347 = 21. 11. 2026, 46357 = 1. 12. 2026 in Excel's day count.
      expect(await columnOf([[46347.5, format], [46357, format]])).toMatchObject({ type: "datum", from: "2026-11", to: "2026-12" });
    },
  );

  it("counts days from 1904 in files that say so, and leaves a time without a day as text", async () => {
    expect(await columnOf([[46347 - 1462, "d.m.yyyy"]], { date1904: true })).toMatchObject({ type: "datum", from: "2026-11" });
    expect(await columnOf([[0.5, "h:mm"], [0.7, "h:mm"]])).toMatchObject({ type: "text", distinct: 2 });
  });

  it("copes with empty cells, yes/no and a mix with text", async () => {
    expect(await columnOf([[45000, "#,##0"], [null], [1200, "#,##0"]])).toMatchObject({ type: "číslo", empty: 1, min: 1200, max: 45000 });
    expect(await columnOf([[true], [false]])).toMatchObject({ type: "ano/ne" });
    expect(await columnOf([[45000, "#,##0"], ["nevíme"]])).toMatchObject({ type: "text", distinct: 2 });
  });

  it("reads numbers and dates from OpenDocument too", async () => {
    expect(await columnOf([[45000, "#,##0"], [1200, "#,##0"]], { bookType: "ods" })).toMatchObject({ type: "číslo", min: 1200, max: 45000 });
  });
});
