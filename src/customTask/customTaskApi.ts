import { apiHeaders } from "../ai/apiHeaders";
import { handleSampleError } from "../assistant/sampleErrors";
import type { PublicGeneratedTask } from "./generatedTask";
import { sharedTaskPath } from "../screenUrl";
import { t } from "../i18n";

// The page's side of POST /api/custom-task (server/customTaskHandler.ts).

export type CustomTaskInput = { role: string; situation: string; deliverable: string; data: string | null };
export type CustomTaskOutcome = { kind: "ok"; id: string; task: PublicGeneratedTask } | { kind: "error"; message: string };
// Only the languages with the whole app have the form; the task is generated in the page's one.
export type CustomTaskLocale = "cs" | "en";

export async function requestCustomTask(input: CustomTaskInput & { locale: CustomTaskLocale }, signal?: AbortSignal): Promise<CustomTaskOutcome> {
  try {
    const response = await fetch("/api/custom-task", { method: "POST", headers: apiHeaders(), body: JSON.stringify(input), signal });
    const body = (await response.json().catch(() => ({}))) as
      | { kind: "ok"; id: string; task: PublicGeneratedTask }
      | { kind: "invalid"; problems: string[]; attemptReturned?: boolean }
      | { kind: "error"; code: string; message: string }
      | { error?: { code?: string } };
    if ("kind" in body && body.kind === "ok") return body;
    const invalidCode = "kind" in body && body.kind === "invalid" && body.attemptReturned === false ? "invalid_counted" : "invalid";
    const code = "kind" in body ? (body.kind === "invalid" ? invalidCode : body.code) : (body.error?.code ?? "upstream_error");
    return { kind: "error", message: t().customTask.errors[code] ?? handleSampleError({ code }).message ?? t().customTask.failed };
  } catch {
    return { kind: "error", message: handleSampleError({ code: "upstream_error" }).message };
  }
}

// Sharing (server/customTaskShare.ts). "missing": the task expired or the link is wrong.
export type ShareStatus = "none" | "pending" | "approved" | "rejected";
export type StatusOutcome =
  | { kind: "ok"; status: ShareStatus; task?: PublicGeneratedTask; locale?: CustomTaskLocale }
  | { kind: "missing" }
  | { kind: "error"; message: string };

async function postId(path: string, id: string): Promise<StatusOutcome> {
  try {
    const response = await fetch(path, { method: "POST", headers: apiHeaders(), body: JSON.stringify({ id }) });
    const body = (await response.json().catch(() => ({}))) as StatusOutcome | { error?: { code?: string } };
    if ("kind" in body && (body.kind === "ok" || body.kind === "missing")) return body;
    const code = ("error" in body && body.error?.code) || "upstream_error";
    return { kind: "error", message: handleSampleError({ code }).message || t().customTask.failed };
  } catch {
    return { kind: "error", message: handleSampleError({ code: "upstream_error" }).message };
  }
}

export const fetchCustomTaskStatus = (id: string) => postId("/api/custom-task-status", id);
export const requestCustomTaskShare = (id: string) => postId("/api/custom-task-share", id);

/** The one link for both: the status for whoever generated the task, the task for colleagues once approved. */
// In the page's language: /vlastni-vyzva/<id>, /en/custom-task/<id>.
export const customTaskLink = (id: string) => `${window.location.origin}${sharedTaskPath(id)}`;
