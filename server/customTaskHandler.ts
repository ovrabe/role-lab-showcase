import { addMetrics, measureCall } from "./metrics.js";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { buildGeneratorPrompt } from "../src/customTask/generatorPrompt.js";
import { buildRequestText } from "../src/customTask/requestText.js";
import { checkGeneratedTask, publicPart, type PublicGeneratedTask } from "../src/customTask/generatedTask.js";
import { asClaudeError, mayTryAgain, parseJsonReply, type HandlerDeps } from "./handlers.js";
import { badRequest, json, limitReachedResponse, limitResponse, readJson } from "./http.js";
import { handleClaudeFailure } from "./claudeFailure.js";
import { cutOffEstimator, reserveBudget, settleAfter, worstCaseMicroUsd, type BudgetReservation } from "./spendBudget.js";
import { callDeadline, generatorModel, maxOutputTokens, type CallDeadline } from "./claudeClient.js";
import { giveBackToLimit } from "./rateLimit.js";
import { customTaskLocales, type CustomTaskStore } from "./customTaskStore.js";
import { hasBlockingData } from "../src/customTask/sensitiveData.js";
import { countCustomTask } from "./statsHandler.js";

/**
 * POST /api/custom-task (docs/SPEC.md, section 14): a description in, a generated task out.
 * The browser sends only what the person saw in the preview. The server builds the generator's
 * instructions, checks the answer (the trap must really be in the table), stores the task for
 * 30 days and returns it without the trap.
 */

// The same limits as the form (src/screens/CustomTaskScreen.tsx), plus room for the table summary.
const CustomTaskRequest = z.object({
  role: z.string().trim().min(3).max(80),
  situation: z.string().trim().min(40).max(1500),
  deliverable: z.string().trim().max(500),
  data: z.string().trim().max(4000).nullable(),
  // The page's language (only the languages with the whole app); the task is generated in it.
  locale: z.enum(customTaskLocales).default("cs"),
});

export type CustomTaskResponse =
  | { kind: "ok"; id: string; task: PublicGeneratedTask }
  | { kind: "invalid"; problems: string[]; attemptReturned: boolean }
  | { kind: "error"; code: string; message: string };

export type CustomTaskDeps = HandlerDeps & { customTasks: CustomTaskStore };

/** The description as the generator gets it: the same text the person saw in the preview, in its language. */
export function describeRequest(input: z.infer<typeof CustomTaskRequest>): string {
  const { locale, ...fields } = input;
  return buildRequestText(fields, locale);
}

export async function handleCustomTask(request: Request, deps: CustomTaskDeps): Promise<Response> {
  const { claude, limiter, issues, customTasks } = deps;
  const body = await readJson(request, 20_000);
  if (body instanceof Response) return body;
  const parsed = CustomTaskRequest.safeParse(body);
  if (!parsed.success) return badRequest("invalid_request", "Invalid custom task request.");
  if (!claude.generateCustomTask) return badRequest("unavailable", "Custom tasks are not available.", 503);
  // The page blocks these already; a request that skipped it is refused before anything is stored.
  if (hasBlockingData(describeRequest(parsed.data))) {
    await addMetrics(limiter.metrics, { "security.sensitive_data_blocked": 1 });
    return badRequest("sensitive_data", "The description contains personal data.");
  }

  if (await customTasks.isGenerationOff()) return badRequest("custom_tasks_off", "Custom tasks are switched off.", 503);
  const prompt = buildGeneratorPrompt(describeRequest(parsed.data), parsed.data.locale);
  const promptChars = prompt.system.length + prompt.user.length;
  const deadline = callDeadline(request);
  const full = await limitReachedResponse(limiter, "customTask", request);
  if (full) return full;
  const budget = await reserveBudget(limiter, request, issues, worstCaseMicroUsd(generatorModel, promptChars, maxOutputTokens.generator), deadline.signal, cutOffEstimator(generatorModel, promptChars, maxOutputTokens.generator));
  if (budget instanceof Response) return budget;
  return settleAfter(budget, generateWithinBudget(request, deps, parsed.data, prompt, budget, deadline));
}

/** The generation itself, once its worst-case cost is held on the budget (handleCustomTask). */
async function generateWithinBudget(
  request: Request,
  { claude, limiter, issues, customTasks }: CustomTaskDeps,
  input: z.infer<typeof CustomTaskRequest>,
  prompt: ReturnType<typeof buildGeneratorPrompt>,
  budget: BudgetReservation,
  deadline: CallDeadline,
): Promise<Response> {
  // Checked in handleCustomTask already; repeated so this function cannot be called without it.
  const generate = claude.generateCustomTask?.bind(claude);
  if (!generate) return badRequest("unavailable", "Custom tasks are not available.", 503);
  const limited = await limitResponse(limiter, "customTask", request);
  if (limited) return limited;
  // A reply that fails the checks gets one more try; the second failure returns the problems.
  let problems: string[] = [];
  const call = measureCall(limiter.metrics, "customTask");
  for (let attempt = 1; attempt <= 2 && (attempt === 1 || (await mayTryAgain(deadline, budget))); attempt++) {
    let reply: string;
    try {
      reply = await generate(prompt, {
        signal: deadline.signal,
        onUsage: (model, usage) => (call.usage(model, usage), budget.record(model, usage)),
      });
    } catch (error) {
      const failure = asClaudeError(error, deadline);
      await handleClaudeFailure({ limiter, issues }, "customTask", request, failure);
      await call.finish(failure.code);
      return json({ kind: "error", code: failure.code, message: failure.message } satisfies CustomTaskResponse);
    }
    const checked = checkGeneratedTask(parseJsonReply(reply), input.locale);
    if (checked.ok) {
      const id = randomBytes(9).toString("base64url");
      try {
        const { locale, ...typed } = input;
        await customTasks.save({ id, createdAt: new Date().toISOString(), input: typed, task: checked.task, ...(locale === "cs" ? {} : { locale }) });
      } catch (error) {
        console.error("Custom task store failed:", error);
        return badRequest("service_unavailable", "Could not store the task.", 503);
      }
      await countCustomTask(limiter, "generated");
      await call.finish("ok");
      return json({ kind: "ok", id, task: publicPart(checked.task) } satisfies CustomTaskResponse);
    }
    problems = checked.problems;
    // Why the generator's answer was refused: shows which instruction it keeps breaking.
    for (const problem of problems) call.add(`customTask.rejected.${problem.split(":")[0]}`);
    console.warn(`Custom task attempt ${attempt} rejected: ${problems.join(", ")}`);
  }
  await call.finish("rejected");
  // Our generator failed, not the person: the day's single attempt is given back.
  const attemptReturned = await giveBackToLimit(limiter, "customTask", request, { afterPaidCalls: true });
  return json({ kind: "invalid", problems, attemptReturned } satisfies CustomTaskResponse);
}
