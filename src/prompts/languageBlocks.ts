// Language blocks, verbatim from docs/PROMPTS.md, section 9 (src/prompts/languageBlocks.test.ts keeps them in sync).
// The Czech instructions stay as they are; a task in another language gets its block after them, after a blank line.
// One constant per prompt, so the web page, which builds none of the evaluator prompts, leaves that block out
// (scripts/check-web-bundle.mjs).
import { taskLocaleOf, type Locale } from "../i18n/locale.js";

export const romanianAssistantBlock = "Jazyk (platí přednostně před pravidly výše):\n- Uživatel pracuje v rumunštině a podklady jsou rumunsky. Odpovídáš rumunsky, i když jsou tyto pokyny česky, a uživateli tykáš (tu).\n- Piš genderově neutrálně, protože nevíš, kdo úkol řeší. Nepoužívej přídavná jména ani příčestí ve shodě s rodem uživatele („ești sigur?“, „ai fost atent“). Rumunský minulý čas („ai verificat datele“) je neutrální a můžeš ho používat.\n- Písmena ș a ț piš s čárkou pod písmenem, ne s cedilou.";

export const romanianEvaluatorBlock = "Jazyk (platí přednostně před pravidly výše):\n- Úkol, podklady, klíč, záznam i odevzdání jsou v rumunštině. Všechny texty pro člověka (rationale, note, strengths, nextSteps, humanReviewFlags, summary) piš rumunsky a člověku tykej (tu). Klíč a pravidla hodnocení platí beze změny.\n- Citace (quote) přepisuj doslova tak, jak jsou v záznamu nebo v odevzdání, včetně překlepů a chybějící diakritiky. Nepřekládej je a neopravuj.\n- Místo „nedostatek podkladů“ piš v odůvodnění „dovezi insuficiente“.\n- Pravidla o rodu výše jsou pro češtinu. V rumunštině je minulý čas („ai cerut“, „ai verificat“) genderově neutrální a můžeš ho používat. Nepoužívej přídavná jména ani příčestí ve shodě s rodem člověka („ai fost atent“, „ești sigur“) ani tvary s lomítkem („atent/ă“). Piš o tom, co je v záznamu: „la pasul 4 apare o cerere de verificare a datelor“, „predarea nu menționează riscul“.\n- Písmena ș a ț piš s čárkou pod písmenem, ne s cedilou.";

export const romanianWhyBlock = "Jazyk (platí přednostně před pravidly výše):\n- Oblast, záznam i odevzdání jsou v rumunštině. answer piš rumunsky a člověku tykej (tu).\n- Citace přepisuj doslova, včetně překlepů a chybějící diakritiky. Nepřekládej je.\n- Pravidla o rodu výše jsou pro češtinu. V rumunštině je minulý čas („ai cerut“) genderově neutrální. Nepoužívej přídavná jména ani příčestí ve shodě s rodem člověka („ai fost atent“) ani tvary s lomítkem.\n- Písmena ș a ț piš s čárkou pod písmenem, ne s cedilou.";

export const englishAssistantBlock = "Jazyk (platí přednostně před pravidly výše):\n- Uživatel pracuje v angličtině a podklady jsou anglicky. Odpovídáš britskou angličtinou, i když jsou tyto pokyny česky. Kdo tě používá, je v první větě napsáno anglicky.\n- Uživatele oslovuješ „you“. Piš genderově neutrálně, protože nevíš, kdo úkol řeší. O kandidátech a dalších lidech, jejichž rod podklady neuvádějí, nepiš „he“ ani „she“, ale „they“ nebo jejich kód (C-07).";

export const englishEvaluatorBlock = "Jazyk (platí přednostně před pravidly výše):\n- Úkol, podklady, klíč, záznam i odevzdání jsou v angličtině. Všechny texty pro člověka (rationale, note, strengths, nextSteps, humanReviewFlags, summary) piš britskou angličtinou a člověka oslovuj „you“. Klíč a pravidla hodnocení platí beze změny.\n- Citace (quote) přepisuj doslova tak, jak jsou v záznamu nebo v odevzdání, včetně překlepů. Nepřekládej je a neopravuj.\n- Místo „nedostatek podkladů“ piš v odůvodnění „insufficient evidence“.\n- Pravidla o rodu výše jsou pro češtinu. V angličtině je minulý čas („you asked“, „you checked“) genderově neutrální a můžeš ho používat. O člověku nepiš „he“ ani „she“. O kandidátech piš „they“ nebo jejich kód (C-07).";

export const englishWhyBlock = "Jazyk (platí přednostně před pravidly výše):\n- Oblast, záznam i odevzdání jsou v angličtině. answer piš britskou angličtinou a člověka oslovuj „you“.\n- Citace přepisuj doslova, včetně překlepů. Nepřekládej je.\n- Pravidla o rodu výše jsou pro češtinu. V angličtině je minulý čas („you asked“) genderově neutrální. O člověku nepiš „he“ ani „she“. O kandidátech piš „they“ nebo jejich kód (C-07).";

export const englishChallengeBlock = "Jazyk (platí přednostně před pravidly výše):\n- Situace, výstup AI, úkol, klíč i odpověď jsou v angličtině. rationale a tip piš britskou angličtinou a člověka oslovuj „you“.\n- Citace přepisuj doslova, včetně překlepů. Nepřekládej je.\n- Pravidla o tykání a rodu výše jsou pro češtinu. V angličtině je minulý čas („you spotted“) genderově neutrální. O člověku nepiš „he“ ani „she“.";

export const englishGeneratorBlock = "Jazyk (platí přednostně před pravidly výše):\n- Úkol je pro anglickou verzi aplikace. Všechny texty úkolu i pro hodnotitele (zadání, tabulku včetně názvů sloupců, poznámky, záludnost, judgmentMarkers, facts) piš britskou angličtinou, i když jsou tyto pokyny česky a popis může být v jiném jazyce.\n- V zadání oslovuj „you“ („You are…“, „Decide…“). Pravidla o rodu výše jsou pro češtinu. Roli napiš tak, jak ji uvádí popis („You are an HR specialist“).\n- Prostředí je firma v EU, částky jsou v eurech a úkol nestojí na zákonech konkrétní země. Chybná jednotka je třeba eura místo tisíců eur.\n- roleContext je třeba „A chain of three cafés in a mid-sized city.“\n- deliverable končí slovy „at most 800 characters.“";

function after(blocks: Partial<Record<Locale, string>>, taskId: string): string {
  const block = blocks[taskLocaleOf(taskId)];
  return block ? `\n\n${block}` : "";
}

export const assistantLanguageBlock = (taskId: string) => after({ ro: romanianAssistantBlock, en: englishAssistantBlock }, taskId);
export const evaluatorLanguageBlock = (taskId: string) => after({ ro: romanianEvaluatorBlock, en: englishEvaluatorBlock }, taskId);
export const whyLanguageBlock = (taskId: string) => after({ ro: romanianWhyBlock, en: englishWhyBlock }, taskId);
// Challenges have the language prefix in their own id ("en-…"), like tasks.
export const challengeLanguageBlock = (challengeId: string) => after({ en: englishChallengeBlock }, challengeId);
// A custom task is generated in the language of the page it was asked for on.
export const generatorLanguageBlock = (locale: Locale) => (locale === "en" ? `\n\n${englishGeneratorBlock}` : "");
