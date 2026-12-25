import { useState, type ChangeEvent } from "react";
import { FileSpreadsheet, ShieldCheck, TriangleAlert } from "lucide-react";
import { describeSummary, FileError, summarizeFile, type DataSummary } from "../customTask/dataSummary";
import { buildRequestText } from "../customTask/requestText";
import { requestCustomTask, type CustomTaskLocale, type CustomTaskOutcome } from "../customTask/customTaskApi";
import { GeneratedPreview } from "../customTask/GeneratedPreview";
import { loadCustomTask, saveCustomTask, savedCustomConfigId, type SavedCustomTask } from "../customTask/savedCustomTask";
import { SharePanel } from "../customTask/SharePanel";
import { SharedTaskView } from "../customTask/SharedTaskView";
import { findSensitiveData } from "../customTask/sensitiveData";
import { SensitiveNotice } from "../customTask/SensitiveNotice";
import { sharedTaskIdOf } from "../screenUrl";
import { getLocale, t } from "../i18n";

// "Vlastní výzva" (docs/SPEC.md, section 14), step 1 and 2: the description and the optional
// table. Only the text in the preview leaves the browser. Step 3: the server generates the task.
// Step 4: the task opens on the usual task screen (onStart).

export const customTaskLimits = { role: 80, situation: 1500, deliverable: 500 };

const fieldClass = "w-full rounded-control border border-line bg-surface p-3 text-base";

// Only the languages with the whole app have this form; the task is generated in the page's one.
const requestLocale = (): CustomTaskLocale => (getLocale() === "en" ? "en" : "cs");

export function CustomTaskScreen({ onStart }: { onStart: (taskId: string) => void }) {
  // A link to someone else's task shows only that task (src/customTask/SharedTaskView.tsx).
  const linkedId = sharedTaskIdOf(window.location);
  const saved = loadCustomTask();
  if (linkedId && linkedId !== saved?.id) {
    return (
      <article className="max-w-2xl mx-auto space-y-6">
        <h1>{t().customTask.title}</h1>
        <SharedTaskView id={linkedId} onStart={onStart} />
      </article>
    );
  }
  return <CustomTaskForm onStart={onStart} />;
}

function CustomTaskForm({ onStart }: { onStart: (taskId: string) => void }) {
  // The task generated earlier in this browser, so it can be opened again.
  const [saved, setSaved] = useState(loadCustomTask);
  const [role, setRole] = useState("");
  const [situation, setSituation] = useState("");
  const [deliverable, setDeliverable] = useState("");
  const [summary, setSummary] = useState<DataSummary | null>(null);
  const [leftOut, setLeftOut] = useState<Set<string>>(new Set());
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [outcome, setOutcome] = useState<CustomTaskOutcome | null>(null);

  async function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Without this, choosing the same file again (e.g. after editing it) fires no change event.
    if (file) event.target.value = "";
    setFileName(file?.name ?? null);
    setFileError(null);
    setSummary(null);
    setLeftOut(new Set());
    setConfirmed(false);
    if (!file) return;
    try {
      setSummary(await summarizeFile(file));
    } catch (error) {
      setFileError(error instanceof FileError ? error.message : t().customTask.fileErrors.unreadable);
    }
  }

  async function generate() {
    setGenerating(true);
    setOutcome(null);
    const locale = requestLocale();
    const result = await requestCustomTask({ role: role.trim(), situation: situation.trim(), deliverable: deliverable.trim(), data: dataText, locale });
    setGenerating(false);
    setOutcome(result);
    if (result.kind === "ok") {
      const next: SavedCustomTask = { id: result.id, task: result.task, ...(locale === "en" ? { locale } : {}) };
      saveCustomTask(next);
      setSaved(next);
    }
  }

  function toggleColumn(name: string) {
    setConfirmed(false);
    setLeftOut((current) => {
      const next = new Set(current);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }

  const dataText = summary ? describeSummary(summary, leftOut) : null;
  const requestText = buildRequestText({ role, situation, deliverable, data: dataText }, requestLocale());
  const sensitive = findSensitiveData(requestText);
  const isComplete = role.trim().length >= 3 && situation.trim().length >= 40 && !sensitive.some((find) => find.blocking);

  const text = t().customTask;

  return (
    <article className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="mb-2">
          {text.title} <span className="align-middle rounded-full bg-paper px-2 py-0.5 text-sm font-normal">{text.beta}</span>
        </h1>
        <p className="text-ink-muted">
          {text.intro}
        </p>
      </div>

      <p className="flex gap-2 rounded-control bg-notice p-3 text-sm text-notice-ink">
        <TriangleAlert aria-hidden="true" size={18} className="mt-0.5 shrink-0" />
        {text.warning}
      </p>

      <label className="block">
        <span className="block font-semibold mb-1">{text.role}</span>
        <input value={role} maxLength={customTaskLimits.role} onChange={(event) => setRole(event.target.value)} placeholder={text.rolePlaceholder} className={fieldClass} />
      </label>

      <label className="block">
        <span className="block font-semibold mb-1">{text.situation}</span>
        <span className="block text-sm text-ink-muted mb-1">{text.situationHint}</span>
        <textarea value={situation} maxLength={customTaskLimits.situation} rows={5} onChange={(event) => setSituation(event.target.value)} className={fieldClass} />
      </label>

      <label className="block">
        <span className="block font-semibold mb-1">
          {text.deliverable} <span className="font-normal text-ink-muted">{t().common.optional}</span>
        </span>
        <input value={deliverable} maxLength={customTaskLimits.deliverable} onChange={(event) => setDeliverable(event.target.value)} placeholder={text.deliverablePlaceholder} className={fieldClass} />
      </label>

      <div>
        <span className="flex items-center gap-1.5 font-semibold mb-1">
          <FileSpreadsheet aria-hidden="true" size={18} />
          {text.tableTitle} <span className="font-normal text-ink-muted">{t().common.optional}</span>
        </span>
        <p id="custom-task-table-help" className="text-sm text-ink-muted mb-2">
          {text.tableHelp}
        </p>
        {/* The browser writes its own button in its own language, so it lies invisible over ours: clicks and dropped files still reach it. */}
        <label className="relative flex flex-wrap items-center gap-x-3 gap-y-1 text-sm w-fit max-w-full">
          <input
            type="file"
            accept=".csv,.tsv,.txt,.xlsx,.xls,.ods"
            onChange={onFile}
            aria-label={`${text.chooseFile}: ${text.tableLabel}`}
            aria-describedby="custom-task-table-help custom-task-file-name"
            title={fileName ?? text.noFile}
            className="peer absolute inset-0 size-full opacity-0 cursor-pointer file:cursor-pointer"
          />
          <span className="rounded-full border border-line bg-surface px-4 py-1.5 peer-hover:border-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
            {text.chooseFile}
          </span>
          <span id="custom-task-file-name" className="min-w-0 break-all text-ink-muted">
            {fileName ?? text.noFile}
          </span>
        </label>
        {fileError && <p role="alert" className="mt-2 text-sm text-notice-ink">{fileError}</p>}
        {summary && (
          <fieldset className="mt-3 rounded-control border border-line p-3">
            <legend className="px-1 text-sm font-semibold">{text.columnsLegend(text.rows(summary.rows))}</legend>
            <ul className="grid gap-1 sm:grid-cols-2">
              {summary.columns.map((column) => (
                <li key={column.name}>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={!leftOut.has(column.name)} onChange={() => toggleColumn(column.name)} />
                    {column.name} <span className="text-ink-muted">· {text.columnTypes[column.type]}</span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
        )}
      </div>

      <section aria-labelledby="preview-heading" className="card space-y-3">
        <h2 id="preview-heading" className="flex items-center gap-2 text-base">
          <ShieldCheck aria-hidden="true" size={18} className="text-progress" />
          {text.previewTitle}
        </h2>
        <pre className="whitespace-pre-wrap rounded-control bg-paper p-3 font-mono text-xs leading-relaxed">{requestText || text.nothingYet}</pre>
        <SensitiveNotice finds={sensitive} />
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={confirmed} disabled={!isComplete} onChange={(event) => setConfirmed(event.target.checked)} className="mt-1" />
          {text.confirm}
        </label>
        <button
          type="button"
          onClick={generate}
          disabled={!isComplete || !confirmed || generating}
          className="rl-submit-sweep rounded-full px-6 py-2.5 font-semibold disabled:opacity-50"
        >
          {generating ? text.generating : text.generate}
        </button>
        <p role="status" className="text-sm text-ink-muted">
          {generating ? text.takesAMinute : text.onePerDay}
        </p>
        {outcome?.kind === "error" && (
          <p role="alert" className="rounded-control bg-notice p-3 text-sm text-notice-ink">
            {outcome.message}
          </p>
        )}
      </section>

      {saved && <GeneratedPreview task={saved.task} onStart={() => onStart(savedCustomConfigId(saved))} />}
      {saved && <SharePanel key={saved.id} id={saved.id} />}
    </article>
  );
}

