// What leaves the browser from a person's own table for "Vlastní výzva" (docs/SPEC.md, section 14):
// only the structure and rough summaries, never the values. Column names, a type per column,
// rounded ranges of numbers and dates, and for text only how many different values there are.
// The person sees exactly this in a preview and can leave columns out before sending.

import { t } from "../i18n";

export type ColumnSummary =
  | { name: string; type: "číslo"; empty: number; min: number; max: number }
  | { name: string; type: "datum"; empty: number; from: string; to: string }
  | { name: string; type: "ano/ne"; empty: number }
  | { name: string; type: "text"; empty: number; distinct: number };

export type DataSummary = { fileName: string; rows: number; columns: ColumnSummary[] };

export const limits = { columns: 30, nameLength: 60, rows: 100_000, fileBytes: 10 * 1024 * 1024 };

/** Two significant digits: enough for a believable synthetic range, too rough to leak a value. */
export function roughly(value: number): number {
  if (value === 0 || !Number.isFinite(value)) return 0;
  const magnitude = 10 ** (Math.floor(Math.log10(Math.abs(value))) - 1);
  return Math.round(value / magnitude) * magnitude;
}

const yesNo = new Set(["ano", "ne", "yes", "no", "true", "false", "1", "0", "a", "n"]);
// Czech and ISO dates: 21. 11. 2026, 21.11.2026, 2026-11-21.
const datePattern = /^(\d{1,2})\.\s?(\d{1,2})\.\s?(\d{4})$|^(\d{4})-(\d{2})-(\d{2})/;

function parseNumber(text: string): number | null {
  const cleaned = text.replace(/\s| /g, "").replace(/(Kč|CZK|EUR|€|\$|%)$/i, "").replace(",", ".");
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  return Number(cleaned);
}

function parseMonth(text: string): string | null {
  const match = text.trim().match(datePattern);
  if (!match) return null;
  const [year, month] = match[3] ? [match[3], match[2]] : [match[4], match[5]];
  return `${year}-${month.padStart(2, "0")}`;
}

/** Summary of a table given as rows of cells, the first row being the header. */
export function summarizeRows(fileName: string, table: unknown[][]): DataSummary {
  const [header = [], ...body] = table;
  const rows = body.filter((row) => row.some((cell) => String(cell ?? "").trim() !== "")).slice(0, limits.rows);
  const names = header.slice(0, limits.columns).map((cell, index) => String(cell ?? "").trim().slice(0, limits.nameLength) || t().customTask.columnName(index + 1));

  const columns = names.map((name, index): ColumnSummary => {
    const cells = rows.map((row) => String(row[index] ?? "").trim());
    const filled = cells.filter((cell) => cell !== "");
    const empty = cells.length - filled.length;
    const numbers = filled.map(parseNumber);
    if (filled.length > 0 && numbers.every((value) => value !== null)) {
      const values = numbers as number[];
      // reduce, not Math.min(...values): Safari refuses more than about 65 000 arguments.
      const min = values.reduce((low, value) => Math.min(low, value), Infinity);
      const max = values.reduce((high, value) => Math.max(high, value), -Infinity);
      return { name, type: "číslo", empty, min: roughly(min), max: roughly(max) };
    }
    const months = filled.map(parseMonth);
    if (filled.length > 0 && months.every((value) => value !== null)) {
      const sorted = (months as string[]).sort();
      return { name, type: "datum", empty, from: sorted[0], to: sorted[sorted.length - 1] };
    }
    if (filled.length > 0 && filled.every((cell) => yesNo.has(cell.toLowerCase()))) return { name, type: "ano/ne", empty };
    return { name, type: "text", empty, distinct: new Set(filled).size };
  });
  return { fileName, rows: rows.length, columns };
}

function decodeText(bytes: ArrayBuffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes).replace(/^\uFEFF/, "");
  } catch {
    return new TextDecoder("windows-1250").decode(bytes);
  }
}

type SheetCell = { t?: string; v?: unknown; w?: string; z?: string | number };
type NumberFormats = {
  is_date(format: string): boolean;
  parse_date_code(value: number, options?: { date1904?: boolean }): { y: number; m: number; d: number } | null;
};

/**
 * Excel keeps the number 45000 and separately how to show it ("45,000", "€45,000", "(45,000)").
 * The shown text cannot be read back safely, so number cells get a plain text of their real
 * value. Dates are numbers too, only their format tells them apart; they become ISO dates.
 */
export function plainNumberText(value: number, format: string, formats: NumberFormats, date1904: boolean): string | null {
  // Texts in quotes, escaped characters and [colour or language] parts say nothing about the type.
  const pattern = format.replace(/"[^"]*"|\\.|\[[^\]]*\]/g, "");
  if (formats.is_date(format)) {
    // A time without a day stays as shown.
    if (!/[yd]|mmm/i.test(pattern)) return null;
    const date = formats.parse_date_code(value, { date1904 });
    return date && `${date.y}-${String(date.m).padStart(2, "0")}-${String(date.d).padStart(2, "0")}`;
  }
  const isPercent = pattern.includes("%");
  const number = isPercent ? value * 100 : value;
  const text = String(number);
  // A leftover of a calculation such as 1e-16 would otherwise turn the whole column into text.
  return (text.includes("e-") ? number.toFixed(10) : text) + (isPercent ? "%" : "");
}

/** A problem with the file whose message the person may read. */
export class FileError extends Error {}

/** The container of the old binary .xls, and of any Excel file locked with a password: the library reads neither. */
function isOldExcelContainer(bytes: ArrayBuffer): boolean {
  const start = new Uint8Array(bytes.slice(0, 4));
  return [0xd0, 0xcf, 0x11, 0xe0].every((byte, index) => start[index] === byte);
}

/** Reads a CSV or Excel file in the browser and summarises its first sheet. */
export async function summarizeFile(file: File): Promise<DataSummary> {
  if (file.size > limits.fileBytes) throw new FileError(t().customTask.fileErrors.tooBig);
  // Loaded here, not at the top: the claude.ai pages have no custom task and must not carry the
  // library. The "mini" build reads XLSX, ODS and CSV at a third of the full size;
  // the old binary XLS needs a build almost twice as big.
  const { read, utils, SSF } = await import("xlsx/dist/xlsx.mini.min.js");
  const bytes = await file.arrayBuffer();
  if (isOldExcelContainer(bytes)) throw new FileError(t().customTask.fileErrors.oldExcel);
  // A CSV is text: decode it ourselves. SheetJS would read the bytes as Latin-1 and break Czech
  // letters. Czech Excel saves CSV in windows-1250, so fall back to it when UTF-8 does not fit.
  const isText = /\.(csv|txt|tsv)$/i.test(file.name);
  const readWorkbook = () =>
    isText
      ? read(decodeText(bytes), { type: "string", raw: false, dense: true })
      : read(bytes, { type: "array", cellDates: false, cellNF: true, raw: false, dense: true });
  let workbook: ReturnType<typeof readWorkbook>;
  try {
    workbook = readWorkbook();
  } catch (error) {
    // Some systems export a web page under the name .xls. Excel opens it, so the same advice helps.
    if (/\.xls$/i.test(file.name)) throw new FileError(t().customTask.fileErrors.oldExcel);
    throw error;
  }
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) throw new FileError(t().customTask.fileErrors.noTable);
  if (!isText) {
    const date1904 = workbook.Workbook?.WBProps?.date1904 === true;
    for (const cell of ((sheet["!data"] ?? []) as (SheetCell | undefined)[][]).flat()) {
      if (cell?.t !== "n" || typeof cell.v !== "number") continue;
      // sheet_to_json takes the text in "w" when there is one.
      cell.w = plainNumberText(cell.v, String(cell.z ?? "General"), SSF, date1904) ?? cell.w;
    }
  }
  const table = utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: false, defval: "" });
  if (table.length < 2) throw new FileError(t().customTask.fileErrors.empty);
  return summarizeRows(file.name.slice(0, 120), table);
}

/** The exact text that will be sent, shown to the person before sending. */
export function describeSummary(summary: DataSummary, leftOut: Set<string>): string {
  const { rows, summary: text } = t().customTask;
  const lines = summary.columns
    .filter((column) => !leftOut.has(column.name))
    .map((column) => {
      const empty = column.empty > 0 ? text.empty(column.empty) : "";
      if (column.type === "číslo") return `- ${column.name}: ${text.number(column.min, column.max)}${empty}`;
      if (column.type === "datum") return `- ${column.name}: ${text.date(column.from, column.to)}${empty}`;
      if (column.type === "ano/ne") return `- ${column.name}: ${text.yesNo}${empty}`;
      return `- ${column.name}: ${text.text(column.distinct)}${empty}`;
    });
  return [text.table(summary.fileName, rows(summary.rows)), ...lines].join("\n");
}
