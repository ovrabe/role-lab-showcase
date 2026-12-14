import { useState } from "react";
import type { DimensionId, RoleConfig } from "../roles/roleSchema";
import type { StoredEvaluation } from "../evaluation/evaluationSchema";
import { computeLevel } from "../evaluation/computeLevel";
import { readItem, writeItem } from "../session/sessionStorage";
import { apiHeaders } from "../ai/apiHeaders";
import { t } from "../i18n";

type Rating = "yes" | "rather_yes" | "rather_no" | "no";
type SendState = "idle" | "sending" | "sent" | "limit" | "error";

const ratings: Rating[] = ["yes", "rather_yes", "rather_no", "no"];

type EvaluationFeedbackProps = { role: RoleConfig; evaluation: StoredEvaluation };

/**
 * "Odpovídá hodnocení tvé práci?" (docs/PRODUCTION.md, part 10, phase 1). Web version only:
 * the answer goes to the project's server (/api/feedback) with the AI scores, never with
 * the conversation. Asked once per evaluation.
 */
export function EvaluationFeedback({ role, evaluation }: EvaluationFeedbackProps) {
  const sentKey = `role-lab:rated:${role.id}:${evaluation.evaluatedAt}`;
  const [rating, setRating] = useState<Rating | null>(null);
  const [disagree, setDisagree] = useState<DimensionId[]>([]);
  const [comment, setComment] = useState("");
  const [state, setState] = useState<SendState>(() => (readItem(sentKey) ? "sent" : "idle"));
  const text = t().result.feedback;

  // After sending, say plainly what happens with the answer, so it does not vanish into nowhere.
  if (state === "sent") {
    return (
      <section aria-labelledby="evaluation-feedback-heading" className="card space-y-3">
        <h2 id="evaluation-feedback-heading">{text.sentTitle}</h2>
        <ul className="list-disc pl-5 space-y-1">
          {text.sentItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    );
  }

  const scores = Object.fromEntries(evaluation.output.dimensions.map((dimension) => [dimension.id, dimension.score])) as Record<
    DimensionId,
    number
  >;

  function toggleArea(id: DimensionId) {
    setDisagree((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  async function send() {
    if (!rating || state === "sending") return;
    setState("sending");
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: apiHeaders(),
        body: JSON.stringify({
          kind: "evaluation",
          rating,
          disagree: rating === "yes" ? [] : disagree,
          comment: comment.trim() || undefined,
          roleId: role.id,
          level: computeLevel(role, scores).level,
          scores,
        }),
      });
      if (response.ok) writeItem(sentKey, "1");
      setState(response.ok ? "sent" : response.status === 429 ? "limit" : "error");
    } catch {
      setState("error");
    }
  }

  return (
    <section aria-labelledby="evaluation-feedback-heading" className="card space-y-4">
      <div>
        <h2 id="evaluation-feedback-heading" className="mb-1">
          {text.question}
        </h2>
        <p className="text-ink-muted">
          {text.intro}
        </p>
      </div>

      <div role="group" aria-label={text.question} className="flex flex-wrap gap-2">
        {ratings.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={rating === option}
            onClick={() => setRating(option)}
            className="rounded-full border border-line bg-surface px-4 py-2 aria-pressed:bg-action aria-pressed:text-action-contrast aria-pressed:border-transparent"
          >
            {text.ratings[option]}
          </button>
        ))}
      </div>

      {rating && rating !== "yes" && (
        <fieldset>
          <legend className="font-medium mb-1">{text.whichArea}</legend>
          <p className="text-sm text-ink-muted mb-2">
            {text.whichAreaHint}
          </p>
          <div className="flex flex-wrap gap-2">
            {role.rubric.map((dimension) => (
              <label
                key={dimension.id}
                className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm has-[:checked]:border-[var(--color-control-border)] has-[:checked]:bg-paper"
              >
                <input type="checkbox" checked={disagree.includes(dimension.id)} onChange={() => toggleArea(dimension.id)} />
                {dimension.name}
                <span className="text-ink-muted tabular-nums">{t().outOfFour(scores[dimension.id])}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {rating && (
        <>
          <label className="block">
            <span className="block font-medium mb-1">
              {rating === "yes" ? text.addSomething : text.whatMissed}
            </span>
            <textarea
              value={comment}
              placeholder={rating === "yes" ? "" : text.placeholder}
              onChange={(event) => setComment(event.target.value)}
              maxLength={2000}
              rows={3}
              className="w-full rounded-control border border-line bg-surface p-3 text-base"
            />
          </label>
          <p className="text-sm text-ink-muted">{text.privacy}</p>
          {state === "limit" && (
            <p role="alert" className="bg-notice text-notice-ink rounded-control p-3">
              {t().common.dailyMessageLimit}
            </p>
          )}
          {state === "error" && (
            <p role="alert" className="bg-notice text-notice-ink rounded-control p-3">
              {text.sendFailed}
            </p>
          )}
          <button
            type="button"
            onClick={send}
            disabled={state === "sending"}
            className="rounded-full bg-action text-action-contrast px-5 py-2 font-semibold disabled:opacity-50"
          >
            {state === "sending" ? t().common.sending : t().common.send}
          </button>
        </>
      )}
    </section>
  );
}
