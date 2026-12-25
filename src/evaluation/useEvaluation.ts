import { useEffect, useSyncExternalStore } from "react";
import type { RoleConfig } from "../roles/roleSchema";
import type { TaskSession } from "../session/sessionSchema";
import type { TaskSessionControls } from "../session/useTaskSession";
import type { AiBackend } from "../ai/aiBackend";
import { cancelEvaluation, evaluationRunOf, forgetEvaluation, startEvaluation, subscribeToRuns } from "./evaluationRuns";

/** The evaluation of the attempt on screen. It keeps running when the person leaves the task (evaluationRuns.ts). */
export function useEvaluation(role: RoleConfig, controls: TaskSessionControls, backend: AiBackend | null) {
  const { session, saveEvaluation } = controls;
  const run = useSyncExternalStore(subscribeToRuns, () => evaluationRunOf(session));

  // The store has saved the result already; this shows it on the open screen, even when
  // the browser does not allow storage.
  const needsResult = run.status === "done" && !session.evaluation;
  useEffect(() => {
    if (needsResult && run.status === "done") saveEvaluation(run.evaluation);
    // saveEvaluation is new on every render; the result is taken over once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needsResult, run]);

  return {
    run,
    evaluate: (submitted: TaskSession) => {
      if (backend) void startEvaluation(role, submitted, backend);
    },
    cancel: () => cancelEvaluation(session),
    forget: () => forgetEvaluation(session),
  };
}
