import { useEffect, useState } from "react";
import { Share2 } from "lucide-react";
import { CopyButton } from "../components/CopyButton";
import { customTaskLink, fetchCustomTaskStatus, requestCustomTaskShare, type StatusOutcome } from "./customTaskApi";
import { t } from "../i18n";

// Sharing a generated task with colleagues (docs/SPEC.md, section 14): only after the author approves it.

export function SharePanel({ id }: { id: string }) {
  const [outcome, setOutcome] = useState<StatusOutcome | null>(null);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    let active = true;
    void fetchCustomTaskStatus(id).then((result) => active && setOutcome(result));
    return () => {
      active = false;
    };
  }, [id]);

  async function ask() {
    setAsking(true);
    setOutcome(await requestCustomTaskShare(id));
    setAsking(false);
  }

  const status = outcome?.kind === "ok" ? outcome.status : null;
  const text = t().customTask.share;
  return (
    <section aria-labelledby="share-heading" className="card space-y-3">
      <h2 id="share-heading" className="flex items-center gap-2 text-base">
        <Share2 aria-hidden="true" size={18} className="text-progress" />
        {text.title}
      </h2>
      <p role="status" className="text-sm">
        {outcome === null
          ? text.checking
          : outcome.kind === "missing"
            ? text.gone
            : outcome.kind === "error"
              ? outcome.message
              : text.status[outcome.status]}
      </p>
      {status === "none" && (
        <button type="button" onClick={ask} disabled={asking} className="rounded-full border border-line px-4 py-2 font-semibold disabled:opacity-50">
          {asking ? text.asking : text.ask}
        </button>
      )}
      {outcome?.kind === "ok" && (
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <code className="rounded-control bg-paper px-2 py-1 break-all">{customTaskLink(id)}</code>
          <CopyButton getText={() => customTaskLink(id)} label={text.copyLink} />
        </p>
      )}
      <p className="text-xs text-ink-muted">{text.note}</p>
    </section>
  );
}
