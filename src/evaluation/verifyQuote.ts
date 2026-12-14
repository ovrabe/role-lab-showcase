// A quote from the evaluator counts as verified only if it really appears in the
// cited place. Only words and numbers are compared: case, whitespace, punctuation
// and Markdown marks (list dashes, asterisks, backticks) carry no meaning here.
// The words must still match exactly and in order, so a paraphrase is caught.

import { withoutInvisible } from "../text/invisibleCharacters.js";

// Romanian marks (docs/PROMPTS.md, section 9): ș and ț exist with a comma and with a cedilla, and people
// often leave out ă, â, î, ș, ț altogether. These marks (circumflex, breve, comma below, cedilla) do not occur
// in Czech, whose háčky and čárky stay, so Czech quotes are compared exactly as before.
const romanianMarks = /[\u0302\u0306\u0326\u0327]/g;

// Letters, digits and % are content; invisible characters vanish; everything else becomes a single space.
export function normalizeForQuotes(text: string): string {
  return withoutInvisible(text)
    .normalize("NFD")
    .replace(romanianMarks, "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}%]+/gu, " ")
    .trim();
}

// Split before normalizing: normalizing would erase the ellipsis itself.
export function quoteParts(quote: string): string[] {
  return quote
    .split(/…|\.\.\./)
    .map(normalizeForQuotes)
    .filter((part) => part !== "");
}

/**
 * True when `quote` appears in `source` as whole words. A quote shortened with an ellipsis
 * ("…" or "...") is verified when all its parts appear in that order.
 * Whole words, because "10 %" must not be found in "110 %", nor "kontrol" in "nekontroloval".
 */
export function quoteAppearsIn(quote: string, source: string): boolean {
  // Spaces around both sides make every match start and end on a word boundary.
  const normalizedSource = ` ${normalizeForQuotes(source)} `;
  const parts = quoteParts(quote);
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
