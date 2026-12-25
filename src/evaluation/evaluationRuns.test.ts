import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AiBackend } from "../ai/aiBackend";
import { loadRoles } from "../roles/loadRoles";
import type { TaskSession } from "../session/sessionSchema";
import { sessionKey } from "../session/sessionStorage";
import type { StoredEvaluation } from "./evaluationSchema";
import { cancelEvaluation, evaluationRunOf, forgetEvaluation, startEvaluation, subscribeToRuns } from "./evaluationRuns";

type Outcome = Awaited<ReturnType<AiBackend["evaluate"]>>;

const role = loadRoles().activeRoles.find((candidate) => candidate.id === "qa-release")!;
const evaluation = {
  evaluatedAt: "2026-12-25T10:20:00.000Z",
  output: {
    dimensions: ["framing", "decomposition", "verification", "iteration", "judgment"].map((id) => ({ id, score: 2 })),
    traps: [],
  },
} as unknown as StoredEvaluation;
const ok: Outcome = { kind: "ok", evaluation };
const outage: Outcome = { kind: "error", handling: { kind: "message", message: "Výpadek", offerRetry: true } as never };

let attemptNumber = 0;
// Every test gets its own attempt, because the runs are kept for as long as the page is open.
function newAttempt(): TaskSession {
  const startedAt = new Date(Date.UTC(2026, 11, 25, 10, attemptNumber++)).toISOString();
  return { version: 1, roleId: role.id, startedAt, submittedAt: startedAt, transcript: [], submission: "Návrh", reflection: "", lastSavedSubmission: "Návrh" };
}

/** A backend whose answer arrives when the test says so. */
function slowBackend() {
  let answer!: (outcome: Outcome) => void;
  const evaluate = vi.fn((_role: unknown, _session: unknown, signal: AbortSignal) =>
    new Promise<Outcome>((resolve) => {
      answer = resolve;
      signal.addEventListener("abort", () => resolve({ kind: "error", handling: { kind: "silent" } as never }));
    }));
  return { backend: { evaluate } as unknown as AiBackend, evaluate, answer: (outcome: Outcome) => answer(outcome) };
}

const store = new Map<string, string>();
const pageListeners = new Set<string>();
const storeSession = (session: TaskSession) => store.set(sessionKey(role.id), JSON.stringify(session));
const storedSession = () => JSON.parse(store.get(sessionKey(role.id))!);
const countedAttempts = () => JSON.parse(store.get("role-lab:progress") ?? '{"attempts":[]}').attempts.length;

beforeEach(() => {
  store.clear();
  pageListeners.clear();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
    },
    addEventListener: (name: string) => void pageListeners.add(name),
    removeEventListener: (name: string) => void pageListeners.delete(name),
  });
});
afterEach(() => void vi.unstubAllGlobals());

describe("an evaluation the person walked away from", () => {
  it("finishes, is stored with the task and counts once", async () => {
    const session = newAttempt();
    storeSession(session);
    const { backend, answer } = slowBackend();
    const finished = startEvaluation(role, session, backend);
    expect(evaluationRunOf(session).status).toBe("running");

    // Nobody listens: the task screen is closed.
    answer(ok);
    await finished;
    expect(storedSession().evaluation.evaluatedAt).toBe(evaluation.evaluatedAt);
    expect(countedAttempts()).toBe(1);
    expect(evaluationRunOf(session)).toEqual({ status: "done", evaluation });
  });

  it("shows as still running after coming back, and does not start a second time", async () => {
    const session = newAttempt();
    storeSession(session);
    const { backend, evaluate, answer } = slowBackend();
    const finished = startEvaluation(role, session, backend);
    await startEvaluation(role, { ...session }, backend);
    expect(evaluate).toHaveBeenCalledTimes(1);
    expect(evaluationRunOf({ ...session }).status).toBe("running");
    answer(ok);
    await finished;
  });

  it("keeps a failure to show on return, and can be run again", async () => {
    const session = newAttempt();
    storeSession(session);
    const { backend, answer } = slowBackend();
    const failed = startEvaluation(role, session, backend);
    answer(outage);
    await failed;
    expect(evaluationRunOf(session)).toEqual({ status: "failed", message: "Výpadek", canRetry: true });
    expect(storedSession().evaluation).toBeUndefined();
    expect(countedAttempts()).toBe(0);

    const again = startEvaluation(role, session, backend);
    answer(ok);
    await again;
    expect(evaluationRunOf(session).status).toBe("done");
    expect(countedAttempts()).toBe(1);
  });

  it("still reaches an open screen when the browser stores nothing", async () => {
    const session = newAttempt();
    const { backend, answer } = slowBackend();
    const listener = vi.fn();
    const unsubscribe = subscribeToRuns(listener);
    const finished = startEvaluation(role, session, backend);
    answer(ok);
    await finished;
    unsubscribe();
    expect(listener).toHaveBeenCalledTimes(2);
    expect(evaluationRunOf(session).status).toBe("done");
  });
});

describe("a task started again during its evaluation", () => {
  it("drops the old result, even when it arrives after all", async () => {
    const session = newAttempt();
    // This backend ignores the cancellation, like a reply that was already on its way.
    let answer!: (outcome: Outcome) => void;
    const backend = { evaluate: () => new Promise<Outcome>((resolve) => (answer = resolve)) } as unknown as AiBackend;
    const finished = startEvaluation(role, session, backend);
    forgetEvaluation(session);
    const next = newAttempt();
    storeSession(next);
    answer(ok);
    await finished;
    expect(storedSession()).toEqual(next);
    expect(countedAttempts()).toBe(0);
    expect(evaluationRunOf(session).status).toBe("idle");
    expect(evaluationRunOf(next).status).toBe("idle");
  });

  it("leaves alone a new attempt started in another tab", async () => {
    const session = newAttempt();
    const { backend, answer } = slowBackend();
    const finished = startEvaluation(role, session, backend);
    const next = newAttempt();
    storeSession(next);
    answer(ok);
    await finished;
    expect(storedSession()).toEqual(next);
    expect(countedAttempts()).toBe(0);
  });
});

describe("closing the page", () => {
  it("asks first only while some evaluation runs", async () => {
    const [first, second] = [newAttempt(), newAttempt()];
    const [one, two] = [slowBackend(), slowBackend()];
    const firstDone = startEvaluation(role, first, one.backend);
    const secondDone = startEvaluation(role, second, two.backend);
    expect(pageListeners.has("beforeunload")).toBe(true);
    one.answer(outage);
    await firstDone;
    expect(pageListeners.has("beforeunload")).toBe(true);
    cancelEvaluation(second);
    await secondDone;
    expect(evaluationRunOf(second).status).toBe("cancelled");
    expect(pageListeners.has("beforeunload")).toBe(false);
  });
});
