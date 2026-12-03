// The evaluator is told to address the person informally (tykání), but the small model now and
// then slips into vykání ("rozdělujete", "Doplňte"). The instruction alone did not stop it, so the
// server checks the two texts the person reads and asks once more (server/challengeHandler.ts).
// A false alarm only costs one more call, so the pattern may be a little too wide.

const letter = "\\p{L}";
const formalPattern = new RegExp(
  [
    // vy: "vás", "vám", "váš", "vaše", "jste", "byste" (not "vás" inside a longer word)
    `(?<!${letter})(?:vás|vám|vámi|váš|vaše|vašeho|vašemu|vaši|vaším|jste|byste)(?!${letter})`,
    // second person plural of verbs and the plural imperative: "píšete", "rozdělujete", "doplňte", "přidejte", "napište"
    `(?<!${letter})${letter}{2,}(?:ujete|jte|ěte|ete|íte|ňte|ďte|ťte|[sšzž]te)(?!${letter})`,
  ].join("|"),
  "iu",
);

/** True when a text speaks to the person with "vy". */
export function addressesFormally(text: string): boolean {
  return formalPattern.test(text);
}

/** True when the parts of an evaluator's reply that the person reads use vykání. */
export function replyAddressesFormally(raw: unknown): boolean {
  if (typeof raw !== "object" || raw === null) return false;
  const { rationale, tip } = raw as { rationale?: unknown; tip?: unknown };
  return [rationale, tip].some((text) => typeof text === "string" && addressesFormally(text));
}
