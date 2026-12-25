export type ChatTurn = { role: "user" | "assistant"; content: string };

// sample() accepts at most 256 KiB of text; keep a margin for the platform's framing.
export const maxPromptBytes = 200_000;

const encoder = new TextEncoder();
const bytesOf = (turn: ChatTurn) => encoder.encode(turn.content).length;

export type FittedTurns = { turns: ChatTurn[]; droppedTurns: number };

/**
 * Drops the oldest conversation turns until the call fits the budget. The first
 * turn (instructions) and the last turn (the new message) are never dropped.
 * Returns null when even instructions plus the new message are too large.
 */
export function fitTurnsToBudget(turns: ChatTurn[], budget = maxPromptBytes): FittedTurns | null {
  const [instructions, ...conversation] = turns;
  // Each turn is measured once: measuring everything again after every dropped turn took
  // seconds on a long record.
  const sizes = conversation.map(bytesOf);
  let total = bytesOf(instructions) + sizes.reduce((sum, size) => sum + size, 0);
  let droppedTurns = 0;
  while (droppedTurns < conversation.length - 1 && total > budget) {
    total -= sizes[droppedTurns];
    droppedTurns++;
  }
  return total > budget ? null : { turns: [instructions, ...conversation.slice(droppedTurns)], droppedTurns };
}
