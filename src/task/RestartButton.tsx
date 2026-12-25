import { useState } from "react";
import { isWebBuild } from "../buildFlags";
import { t } from "../i18n";

// Confirmation lives in the page: window.confirm() may be blocked inside claude.ai.
export function RestartButton({ onConfirm, isEvaluating }: { onConfirm: () => void; isEvaluating: boolean }) {
  const [isConfirming, setIsConfirming] = useState(false);
  const text = t().task;

  if (!isConfirming) {
    return (
      <button
        type="button"
        onClick={() => setIsConfirming(true)}
        className="rounded-full border border-line bg-surface px-4 py-1.5 text-sm text-ink hover:border-[var(--color-control-border)]"
      >
        {text.restart}
      </button>
    );
  }

  return (
    <div role="alertdialog" aria-label={text.restart} className="flex flex-wrap items-center gap-2 text-sm">
      <span>
        {isEvaluating && `${t().evaluation.restartLosesResult} `}
        {/* The web server has already counted the evaluation; claude.ai has no such limit. */}
        {isEvaluating && isWebBuild && `${t().evaluation.stillCounts} `}
        {text.restartQuestion}
      </span>
      <button
        type="button"
        onClick={() => {
          setIsConfirming(false);
          onConfirm();
        }}
        className="rounded-full bg-action text-action-contrast px-4 py-1.5 font-medium"
      >
        {text.restartConfirm}
      </button>
      <button
        type="button"
        autoFocus
        onClick={() => setIsConfirming(false)}
        className="rounded-full border border-line bg-surface px-4 py-1.5"
      >
        {text.restartKeep}
      </button>
    </div>
  );
}
