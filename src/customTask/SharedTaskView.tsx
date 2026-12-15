import { useEffect, useState } from "react";
import { fetchCustomTaskStatus, type StatusOutcome } from "./customTaskApi";
import { GeneratedPreview } from "./GeneratedPreview";
import { loadCustomTask, saveCustomTask } from "./savedCustomTask";
import { customTaskConfigId } from "./customTaskRole";
import { t } from "../i18n";

// A link /vlastni-vyzva/<id> (the old one: ?vlastni-vyzva=<id>) opened in another browser than the one that generated the task.

export function SharedTaskView({ id, onStart }: { id: string; onStart: (taskId: string) => void }) {
  const [outcome, setOutcome] = useState<StatusOutcome | null>(null);

  useEffect(() => {
    let active = true;
    void fetchCustomTaskStatus(id).then((result) => active && setOutcome(result));
    return () => {
      active = false;
    };
  }, [id]);

  if (outcome?.kind === "ok" && outcome.status === "approved" && outcome.task) {
    const task = outcome.task;
    return (
      <GeneratedPreview
        task={task}
        onStart={() => {
          // One task fits in this browser: never replace the person's own without asking.
          const own = loadCustomTask();
          if (own && own.id !== id && !window.confirm(t().customTask.shared.replace(task.title, own.task.title))) return;
          // Kept in this browser like an own task, so a reload goes back to it.
          const locale = outcome.locale === "en" ? "en" : undefined;
          saveCustomTask({ id, task, ...(locale ? { locale } : {}) });
          onStart(customTaskConfigId(id, locale));
        }}
      />
    );
  }
  const text = t().customTask.shared;
  return (
    <p role="status" className="card">
      {outcome === null
        ? text.loading
        : outcome.kind === "missing"
          ? text.missing
          : outcome.kind === "error"
            ? outcome.message
            : text.waiting[outcome.status] ?? text.waiting.pending}
    </p>
  );
}
