// Language blocks, verbatim from docs/PROMPTS.md, section 9 (src/prompts/languageBlocks.test.ts keeps them in sync).
// The Czech instructions stay as they are; a task in another language gets its block after them, after a blank line.
// One constant per prompt, so the web page, which builds none of the evaluator prompts, leaves that block out
// (scripts/check-web-bundle.mjs).
import { taskLocaleOf, type Locale } from "../i18n/locale.js";

export const romanianAssistantBlock = "Jazyk (platí přednostně před pravidly výše):\n- Uživatel pracuje v rumunštině a podklady jsou rumunsky. Odpovídáš rumunsky, i když jsou tyto pokyny česky, a uživateli tykáš (tu).\n- Piš genderově neutrálně, protože nevíš, kdo úkol řeší. Nepoužívej přídavná jména ani příčestí ve shodě s rodem uživatele („ești sigur?“, „ai fost atent“). Rumunský minulý čas („ai verificat datele“) je neutrální a můžeš ho používat.\n- Písmena ș a ț piš s čárkou pod písmenem, ne s cedilou.";

export const romanianEvaluatorBlock = "Jazyk (platí přednostně před pravidly výše):\n- Úkol, podklady, klíč, záznam i odevzdání jsou v rumunštině. Všechny texty pro člověka (rationale, note, strengths, nextSteps, humanReviewFlags, summary) piš rumunsky a člověku tykej (tu). Klíč a pravidla hodnocení platí beze změny.\n- Citace (quote) přepisuj doslova tak, jak jsou v záznamu nebo v odevzdání, včetně překlepů a chybějící diakritiky. Nepřekládej je a neopravuj.\n- Místo „nedostatek podkladů“ piš v odůvodnění „dovezi insuficiente“.\n- Pravidla o rodu výše jsou pro češtinu. V rumunštině je minulý čas („ai cerut“, „ai verificat“) genderově neutrální a můžeš ho používat. Nepoužívej přídavná jména ani příčestí ve shodě s rodem člověka („ai fost atent“, „ești sigur“) ani tvary s lomítkem („atent/ă“). Piš o tom, co je v záznamu: „la pasul 4 apare o cerere de verificare a datelor“, „predarea nu menționează riscul“.\n- Písmena ș a ț piš s čárkou pod písmenem, ne s cedilou.";

export const romanianWhyBlock = "Jazyk (platí přednostně před pravidly výše):\n- Oblast, záznam i odevzdání jsou v rumunštině. answer piš rumunsky a člověku tykej (tu).\n- Citace přepisuj doslova, včetně překlepů a chybějící diakritiky. Nepřekládej je.\n- Pravidla o rodu výše jsou pro češtinu. V rumunštině je minulý čas („ai cerut“) genderově neutrální. Nepoužívej přídavná jména ani příčestí ve shodě s rodem člověka („ai fost atent“) ani tvary s lomítkem.\n- Písmena ș a ț piš s čárkou pod písmenem, ne s cedilou.";

function after(blocks: Partial<Record<Locale, string>>, taskId: string): string {
  const block = blocks[taskLocaleOf(taskId)];
  return block ? `\n\n${block}` : "";
}

export const assistantLanguageBlock = (taskId: string) => after({ ro: romanianAssistantBlock }, taskId);
export const evaluatorLanguageBlock = (taskId: string) => after({ ro: romanianEvaluatorBlock }, taskId);
export const whyLanguageBlock = (taskId: string) => after({ ro: romanianWhyBlock }, taskId);
