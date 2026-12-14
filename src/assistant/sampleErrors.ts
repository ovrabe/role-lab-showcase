// How the page reacts to each error code from sample(), per docs/RUNTIME.md.
// Branch on the code only; `message` is developer-facing English.

export type SampleErrorHandling = {
  // silent: the person stopped it. blocked: AI unusable for this view, hide the chat.
  // notice: tell the person, keep the chat. bug: our page sent something wrong.
  kind: "silent" | "blocked" | "notice" | "bug";
  message: string;
  // Whether the partially written answer (e.text) may stay on screen.
  keepPartial: boolean;
  // Whether to offer a manual "Zkusit znovu" button. The page never retries by itself.
  offerRetry: boolean;
};

import { t } from "../i18n/index.js";

export function handleSampleError(error: unknown): SampleErrorHandling {
  const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "upstream_error";
  const messages = t().sampleErrors;

  switch (code) {
    case "cancelled":
      return { kind: "silent", message: "", keepPartial: true, offerRetry: false };

    case "not_granted":
      return {
        kind: "blocked",
        message: messages.notGranted,
        keepPartial: false,
        offerRetry: false,
      };
    case "sampling_disabled":
    case "not_declared":
    case "capability_disabled":
    case "capability_removed":
      return { kind: "blocked", message: messages.blocked, keepPartial: false, offerRetry: false };

    case "rate_limited":
      return {
        kind: "notice",
        message: messages.rateLimited,
        keepPartial: true,
        offerRetry: true,
      };
    case "session_expired":
      return {
        kind: "notice",
        message: messages.sessionExpired,
        keepPartial: true,
        offerRetry: false,
      };
    case "refused":
      return {
        kind: "notice",
        message: messages.refused,
        keepPartial: false,
        offerRetry: false,
      };
    case "empty_completion":
      return {
        kind: "notice",
        message: messages.emptyCompletion,
        keepPartial: false,
        offerRetry: false,
      };

    // Web build: the project's server is not set up (no API key on the deployment).
    case "unavailable":
      return {
        kind: "blocked",
        message: messages.unavailable,
        keepPartial: false,
        offerRetry: false,
      };
    // Web build: the API is unusable for everyone (credit used up, key rejected). The server
    // gives the attempt back and files a backlog issue (server/claudeFailure.ts), so retrying
    // now would not help and the author does know.
    case "ai_unavailable":
      return {
        kind: "notice",
        message: messages.aiUnavailable,
        keepPartial: true,
        offerRetry: false,
      };
    // Web build: the server cannot check the daily limits (counter store down), so it lets
    // nothing through. Nothing to do with Claude or the person: just try again later.
    case "service_unavailable":
      return {
        kind: "notice",
        message: messages.serviceUnavailable,
        keepPartial: true,
        offerRetry: true,
      };
    // Web build: daily limits (server/rateLimit.ts). Counters reset at midnight Czech time.
    case "limit_person":
      return {
        kind: "notice",
        // One message for every action, so no number: chat, evaluation and challenges have
        // different limits (server/rateLimit.ts).
        message: messages.limitPerson,
        keepPartial: false,
        offerRetry: false,
      };
    // Web build: the server's deadline ended the call (server/claudeClient.ts, callDeadline). It ran
    // and was paid for, so the attempt is not given back.
    case "timeout":
      return {
        kind: "notice",
        message: messages.timeout,
        keepPartial: true,
        offerRetry: true,
      };
    // Web build: the day's money is not spent, but running calls hold it (server/spendBudget.ts).
    case "budget_busy":
      return {
        kind: "notice",
        message: messages.budgetBusy,
        keepPartial: false,
        offerRetry: true,
      };
    case "limit_daily":
      return {
        kind: "notice",
        message: messages.limitDaily,
        keepPartial: false,
        offerRetry: false,
      };
    // Web build: the server found the conversation too long for one call.
    case "too_large":
      return {
        kind: "notice",
        message: messages.tooLarge,
        keepPartial: false,
        offerRetry: false,
      };

    case "invalid_json":
      return {
        kind: "notice",
        message: messages.invalidJson,
        keepPartial: false,
        offerRetry: true,
      };

    // The chat and the evaluator both shorten what they send to fit, so this means a record far
    // beyond normal use. Sending the same again cannot help: no retry.
    case "prompt_too_large":
      return {
        kind: "notice",
        message: messages.promptTooLarge,
        keepPartial: true,
        offerRetry: false,
      };

    case "invalid_request":
    case "unknown_role":
    case "transform_error":
    case "queue_overflow":
      console.error("sample() rejected because of the page:", error);
      return {
        kind: "bug",
        message: messages.pageBug,
        keepPartial: true,
        offerRetry: true,
      };

    // upstream_error and any unknown code
    default:
      return {
        kind: "notice",
        message: messages.connectionLost,
        keepPartial: true,
        offerRetry: true,
      };
  }
}

export function partialTextOf(error: unknown): string {
  return typeof error === "object" && error !== null && "text" in error && typeof error.text === "string"
    ? error.text
    : "";
}
