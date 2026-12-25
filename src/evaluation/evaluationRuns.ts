import type { RoleConfig } from "../roles/roleSchema";
import type { TaskSession } from "../session/sessionSchema";
import type { AiBackend } from "../ai/aiBackend";
import type { StoredEvaluation } from "./evaluationSchema";
import { attemptFromEvaluation } from "../progress/progress";
import { loadProgress, recordAttempt } from "../progress/progressStorage";
import { loadSession, saveSession } from "../session/sessionStorage";
import { isCustomTask } from "../customTask/customTaskRole";
import { track } from "../ai/track";
import { t } from "../i18n";

export type EvaluationRun =
  | { status: "idle" }
  | { status: "running"; since: number }
  | { status: "done"; evaluation: StoredEvaluation }
  | { status: "failed"; message: string; canRetry: boolean }
  | { status: "cancelled" };

// Evaluations live outside the task screen: on the web the server counts and pays for the
// evaluation even when the page stops waiting, so leaving the task must not throw it away.
// Kept per attempt (role and start time), so a result can never land in a newer attempt.
const runs = new Map<string, { run: EvaluationRun; controller: AbortController }>();
const listeners = new Set<() => void>();
const idle: EvaluationRun = { status: "idle" };

type Attempt = Pick<TaskSession, "roleId" | "startedAt">;
const attemptKey = ({ roleId, startedAt }: Attempt) => `${roleId}|${startedAt}`;

export const evaluationRunOf = (attempt: Attempt): EvaluationRun => runs.get(attemptKey(attempt))?.run ?? idle;

export function subscribeToRuns(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

// While an evaluation runs, closing or reloading the tab asks first, on any screen: the result
// would be lost, and on the web the attempt would still count toward the daily limit.
const warnBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();

function runsChanged() {
  // Adding the same listener twice or removing a missing one does nothing.
  if ([...runs.values()].some(({ run }) => run.status === "running")) window.addEventListener("beforeunload", warnBeforeUnload);
  else window.removeEventListener("beforeunload", warnBeforeUnload);
  listeners.forEach((listener) => listener());
}

/**
 * Runs the evaluator once per explicit action (submit or "Zkusit znovu"),
 * never on load and never in a retry loop (docs/RUNTIME.md).
 */
export async function startEvaluation(role: RoleConfig, session: TaskSession, backend: AiBackend): Promise<void> {
  const key = attemptKey(session);
  if (runs.get(key)?.run.status === "running") return;
  const controller = new AbortController(); // a new controller for every call
  runs.set(key, { run: { status: "running", since: Date.now() }, controller });
  runsChanged();
  const run = await evaluate(role, session, backend, controller.signal);
  // Forgotten in the meantime: the person started the task again and this attempt is gone.
  if (runs.get(key)?.controller !== controller) return;
  // Another tab may have started the task again: its new attempt must stay as it is.
  const stored = loadSession(session.roleId);
  const isReplaced = stored !== null && stored.startedAt !== session.startedAt;
  if (run.status === "done" && !isReplaced) {
    // The task screen may be closed, so the result goes straight to the stored attempt.
    if (stored?.submittedAt && !stored.evaluation) saveSession({ ...stored, evaluation: run.evaluation });
    countAttempt(role, run.evaluation);
  }
  runs.set(key, { run, controller });
  runsChanged();
}

export function cancelEvaluation(attempt: Attempt): void {
  runs.get(attemptKey(attempt))?.controller.abort();
}

/** The attempt is being deleted: stop waiting and drop whatever still arrives. */
export function forgetEvaluation(attempt: Attempt): void {
  cancelEvaluation(attempt);
  runs.delete(attemptKey(attempt));
  runsChanged();
}

function countAttempt(role: RoleConfig, evaluation: StoredEvaluation) {
  // Only the person's own evaluations count; samples and calibration never pass here.
  // A generated task is not calibrated, so it moves no skill level and unlocks nothing.
  if (!isCustomTask(role)) {
    const attempt = attemptFromEvaluation(role, evaluation);
    const earlier = loadProgress().attempts.filter((item) => item.roleId === role.id);
    recordAttempt(attempt);
    // Do people improve by trying again? Only the attempt number and the change of level are sent.
    const previous = earlier.at(-1);
    track("attempt", role.id, { attempt: earlier.length + 1, levelChange: previous ? attempt.level - previous.level : 0 });
  }
  track("task_evaluated", role.id);
}

async function evaluate(role: RoleConfig, session: TaskSession, backend: AiBackend, signal: AbortSignal): Promise<EvaluationRun> {
  const outcome = await backend.evaluate(role, session, signal);
  const text = t().evaluation;
  if (outcome.kind === "ok") return { status: "done", evaluation: outcome.evaluation };
  if (outcome.kind === "missing_key") return { status: "failed", message: text.missingKey, canRetry: false };
  if (outcome.kind === "invalid") {
    // unreadableResult: the server finished the evaluation, but this page (an older version) cannot read it.
    // invalidCounted: the web server gives an attempt back after such a reply only once a day (server/rateLimit.ts).
    const message = outcome.problems.includes("unexpected_shape")
      ? text.unreadableResult
      : outcome.attemptReturned === false
        ? text.invalidCounted
        : text.invalidReply;
    // Retrying on this old page would fail the same way and use up another attempt.
    return { status: "failed", message, canRetry: !outcome.problems.includes("unexpected_shape") };
  }
  if (outcome.handling.kind === "silent") return { status: "cancelled" };
  if (outcome.handling.kind === "blocked") return { status: "failed", message: text.blocked, canRetry: false };
  return { status: "failed", message: outcome.handling.message, canRetry: outcome.handling.offerRetry };
}
