import { describe, expect, it } from "vitest";
import { fitTurnsToBudget, type ChatTurn } from "./promptBudget";

const turn = (content: string, role: ChatTurn["role"] = "user"): ChatTurn => ({ role, content });

describe("fitTurnsToBudget", () => {
  it("keeps everything that fits exactly", () => {
    const turns = [turn("1234"), turn("567"), turn("890")];
    expect(fitTurnsToBudget(turns, 10)).toEqual({ turns, droppedTurns: 0 });
  });

  it("drops the oldest turns first and keeps the instructions and the new message", () => {
    const turns = [turn("pokyn"), turn("a".repeat(5)), turn("b".repeat(5), "assistant"), turn("nová")];
    expect(fitTurnsToBudget(turns, 15)).toEqual({ turns: [turns[0], turns[2], turns[3]], droppedTurns: 1 });
  });

  it("counts bytes, not characters", () => {
    // "ř" takes two bytes.
    expect(fitTurnsToBudget([turn("ab"), turn("řř"), turn("cd")], 7)?.droppedTurns).toBe(1);
  });

  it("returns null when the instructions and the new message alone are too large", () => {
    expect(fitTurnsToBudget([turn("pokyny"), turn("stará"), turn("nová zpráva")], 10)).toBeNull();
  });
});
