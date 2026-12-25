import { useState, type FocusEvent } from "react";
import type { TaskSessionControls } from "../session/useTaskSession";
import { maxReflectionChars } from "../assistant/limits";
import { t } from "../i18n";

// The upper limit for every task (docs/SPEC.md, section 4). Going over is allowed while
// writing, so a pasted draft is never cut off; only submitting is blocked.
export const submissionCharLimit = 2500;

/**
 * The limit the task's brief states ("nejvýš 800 znaků", in Romanian "cel mult 800 de caractere"),
 * so the counter agrees with the brief.
 * Every task states one (src/task/charLimit.test.ts); without it the general limit applies.
 */
export function charLimitFromDeliverable(deliverable: string): number {
  // The number starts with a digit, so a long run of spaces cannot be split many ways.
  const match =
    deliverable.match(/nejvýš\s+(\d[\d\s]*?)\s*znaků/i) ??
    deliverable.match(/cel mult\s+(\d[\d.\s]*?)\s*(?:de\s+)?caractere/i) ??
    deliverable.match(/at most\s+(\d[\d,]*?)\s*characters/i);
  // Romanian writes thousands with a dot ("2.500"), English with a comma ("2,500"), Czech with a space.
  const stated = match ? Number(match[1].replace(/[\s.,]/g, "")) : NaN;
  return Number.isFinite(stated) && stated > 0 ? Math.min(stated, submissionCharLimit) : submissionCharLimit;
}

const formatNumber = (value: number) => value.toLocaleString(t().locale);

// On a phone the keyboard covers the lower half of the screen and the phone scrolls only far
// enough to show the caret. Once the keyboard is up, move the whole field to the top (its label
// stays in view through scroll-margin in phoneLayout.css), so there is room to write.
function bringFieldToTop(event: FocusEvent<HTMLTextAreaElement>) {
  if (!window.matchMedia("(max-width: 1023px)").matches) return;
  const field = event.currentTarget;
  window.setTimeout(() => field.scrollIntoView({ block: "start" }), 300);
}

type SubmissionPanelProps = { controls: TaskSessionControls; charLimit: number; onSubmit: () => void };

export function SubmissionPanel({ controls, charLimit, onSubmit }: SubmissionPanelProps) {
  const { session } = controls;
  const length = session.submission.length;
  const overLimit = length - charLimit;
  const text = t().task.submission;

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <label htmlFor="submission" className="block font-semibold mb-1">
          {/* Generic on purpose: what exactly is handed in is described in each role's brief. */}
          {text.label}
        </label>
        <textarea
          id="submission"
          value={session.submission}
          onChange={(event) => controls.setSubmission(event.target.value)}
          onFocus={bringFieldToTop}
          onBlur={controls.commitSubmission}
          rows={10}
          aria-describedby="submission-counter"
          className="rl-submission-field w-full rounded-control border border-line bg-surface p-3 text-base"
        />
        {/* The bar fills towards the limit; over the limit it stays full and the text says
            by how much. Blue, never red: going over is fixed by editing, not a failure. */}
        <div className="mt-2 h-1.5 rounded-full bg-line overflow-hidden" aria-hidden="true">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-300"
            style={{ width: `${Math.min(100, (length / charLimit) * 100)}%` }}
          />
        </div>
        <p id="submission-counter" aria-live="polite" className="text-sm mt-1.5 tabular-nums">
          {overLimit > 0 ? (
            <span className="font-semibold text-accent">
              {text.overLimit(formatNumber(length), formatNumber(charLimit), formatNumber(overLimit))}
            </span>
          ) : (
            <span className="text-ink-muted">
              {text.counter(formatNumber(length), formatNumber(charLimit))}
            </span>
          )}
        </p>
      </div>

      <div>
        <label htmlFor="reflection" className="block font-semibold mb-1">
          {text.reflection} <span className="font-normal text-ink-muted">{t().common.optional}</span>
        </label>
        <textarea
          id="reflection"
          value={session.reflection}
          onChange={(event) => controls.setReflection(event.target.value)}
          maxLength={maxReflectionChars}
          onFocus={bringFieldToTop}
          rows={3}
          className="rl-submission-field w-full rounded-control border border-line bg-surface p-3 text-base"
        />
      </div>

      {!controls.isStored && (
        <p role="alert" className="bg-notice text-notice-ink rounded-control p-3">
          {text.notStored}
        </p>
      )}

      <SubmitControl
        blockedReason={
          session.submission.trim() === ""
            ? text.empty
            : overLimit > 0
              ? text.tooLong
              : null
        }
        onSubmit={onSubmit}
      />
    </div>
  );
}

function SubmitControl({ blockedReason, onSubmit }: { blockedReason: string | null; onSubmit: () => void }) {
  const [isConfirming, setIsConfirming] = useState(false);
  const text = t().task.submission;

  if (isConfirming && !blockedReason) {
    return (
      <div role="alertdialog" aria-label={text.confirmLabel} className="rl-submit-bar pt-2 space-y-3">
        <p>{text.confirmQuestion}</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setIsConfirming(false);
              onSubmit();
            }}
            className="rl-submit-sweep rounded-full px-6 py-2.5 font-semibold"
          >
            {text.confirm}
          </button>
          <button type="button" autoFocus onClick={() => setIsConfirming(false)} className="rounded-full border border-line px-5 py-2">
            {text.keepEditing}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rl-submit-bar pt-2">
      <button
        type="button"
        onClick={() => setIsConfirming(true)}
        disabled={blockedReason !== null}
        aria-describedby={blockedReason ? "submit-blocked-reason" : undefined}
        className="rl-submit-sweep rounded-full px-6 py-2.5 font-semibold disabled:opacity-50"
      >
        {text.submit}
      </button>
      {blockedReason && (
        <p id="submit-blocked-reason" className="text-ink-muted mt-2">
          {blockedReason}
        </p>
      )}
    </div>
  );
}
