// A quote from the evaluator counts as verified only if it really appears in the
// cited place. Only words and numbers are compared: case, whitespace, punctuation
// and Markdown marks (list dashes, asterisks, backticks) carry no meaning here.
// The words must still match exactly and in order, so a paraphrase is caught.

import { withoutInvisible } from "../text/invisibleCharacters.js";

// Romanian marks (docs/PROMPTS.md, section 9): ș and ț exist with a comma and with a cedilla, and people
// often leave out ă, â, î, ș, ț altogether. These marks (circumflex, breve, comma below, cedilla) do not occur
// in Czech, whose háčky and čárky stay, so Czech quotes are compared exactly as before.
const romanianMarks = /[\u0302\u0306\u0326\u0327]/g;

// English writes thousands with a comma ("2,500") and the evaluator may copy the number without it,
// or the other way round. A comma between a digit and exactly three digits is dropped on both sides.
// Elsewhere a comma still splits numbers apart ("C-03, 500" is not 3500). Czech uses the comma for
// decimals ("0,125"), so quoteAppearsIn also tries the comparison without this rule: what matched
// before English was added still matches.
const thousandsComma = /(?<=\d),(?=\d{3}(?!\d))/g;

// Letters, digits and % are content; invisible characters vanish; everything else becomes a single space.
export function normalizeForQuotes(text: string, joinThousands = true): string {
  const withoutMarks = withoutInvisible(text);
  return (joinThousands ? withoutMarks.replace(thousandsComma, "") : withoutMarks)
    .normalize("NFD")
    .replace(romanianMarks, "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}%]+/gu, " ")
    .trim();
}

// Split before normalizing: normalizing would erase the ellipsis itself.
export function quoteParts(quote: string, joinThousands = true): string[] {
  return quote
    .split(/…|\.\.\./)
    .map((part) => normalizeForQuotes(part, joinThousands))
    .filter((part) => part !== "");
}

/**
 * True when `quote` appears in `source` as whole words. A quote shortened with an ellipsis
 * ("…" or "...") is verified when all its parts appear in that order.
 * Whole words, because "10 %" must not be found in "110 %", nor "kontrol" in "nekontroloval".
 */
export function quoteAppearsIn(quote: string, source: string): boolean {
  return appearsIn(quote, source, false) || appearsIn(quote, source, true);
}

function appearsIn(quote: string, source: string, joinThousands: boolean): boolean {
  // Spaces around both sides make every match start and end on a word boundary.
  const normalizedSource = ` ${normalizeForQuotes(source, joinThousands)} `;
  const parts = quoteParts(quote, joinThousands);
  if (parts.length === 0) return false;

  let searchFrom = 0;
  for (const part of parts) {
    const index = normalizedSource.indexOf(` ${part} `, searchFrom);
    if (index < 0) return false;
    // Continue from the space after this part, so the next part may start right there.
    searchFrom = index + part.length + 1;
  }
  return true;
}
