import { FlaskConical } from "lucide-react";
import { t } from "../i18n";

// A language whose texts no native speaker has reviewed yet (docs/LOKALIZACE.md) says so in the
// header on every page, the task included. Built like the preview pill: a tap opens the explanation,
// the native popover closes on Escape and on a tap elsewhere.
export function BetaPill() {
  const text = t().beta;
  return (
    <>
      <button
        type="button"
        popoverTarget="beta-explanation"
        className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-notice text-notice-ink px-3 py-1 text-xs font-semibold whitespace-nowrap"
      >
        <FlaskConical aria-hidden="true" size={14} />
        {text.pill}
      </button>
      <div id="beta-explanation" popover="auto" role="status" className="rl-preview-popover soft-card p-4 text-sm">
        <p className="font-semibold mb-1">{text.pill}</p>
        <p>{text.explanation}</p>
      </div>
    </>
  );
}
