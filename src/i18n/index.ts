import { cs, type Messages } from "./cs.js";
import { ro } from "./ro.js";
import { en } from "./en.js";
import type { Locale } from "./locale.js";

/**
 * The texts of the participant's path in the current language (docs/LOKALIZACE.md).
 * Our own small dictionary instead of a library: one plain object per language, and the
 * type of the Czech one makes every other language complete.
 *
 * Call t() where the text is used (in a component, in a function), never at the top of a
 * module: a constant made at import time would keep its language for good.
 */
export type { Messages };
export type { Locale } from "./locale.js";

const dictionaries: Record<Locale, Messages> = { cs, ro, en };

let currentLocale: Locale = "cs";

export function t(): Messages {
  return dictionaries[currentLocale];
}

/** The texts of a given language, for code that serves several at once (the web server). */
export function messagesFor(locale: Locale): Messages {
  return dictionaries[locale];
}

export function getLocale(): Locale {
  return currentLocale;
}

/** Picks the language before the page is drawn; nothing re-renders by itself after a change. */
export function setLocale(locale: Locale) {
  currentLocale = locale;
}
