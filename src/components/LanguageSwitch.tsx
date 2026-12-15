import { Fragment } from "react";
import type { Screen } from "../AppScreens";
import { isWebBuild } from "../buildFlags";
import { getLocale, t } from "../i18n";
import { switchedPath } from "../i18n/languageSwitch";
import { fullLocales, isFullLocale, localeChoiceKey, type FullLocale } from "../i18n/locale";
import { writeItem } from "../session/sessionStorage";

// Each language names itself, so someone who does not read the current one still finds theirs.
const languageNames: Record<FullLocale, string> = { cs: "Čeština", en: "English" };

/**
 * „CS | EN“ in the header and on the welcome page (onDark: white on its purple background; docs/LOKALIZACE.md). Web version only, and only on the pages with
 * the whole app: the Romanian pages have their own address and no switch. The choice is kept,
 * so the bare root opens it next time. The page loads again: the language is set before any
 * content is read (src/i18n/pageLocale.ts), so switching in place would mix the two.
 */
export function LanguageSwitch({ screen, onDark = false }: { screen: Screen; onDark?: boolean }) {
  const current = getLocale();
  if (!isWebBuild || !isFullLocale(current)) return null;

  function choose(target: FullLocale) {
    if (target === current) return;
    writeItem(localeChoiceKey, target);
    window.location.assign(switchedPath(screen, target, window.location));
  }

  return (
    <div role="group" aria-label={t().header.language} className="flex items-center text-sm">
      {fullLocales.map((locale, index) => (
        <Fragment key={locale}>
          {index > 0 && (
            <span aria-hidden="true" className={onDark ? "text-white/80" : "text-ink-muted"}>
              |
            </span>
          )}
          {/* min-h-6 min-w-6: a click target of at least 24 px (WCAG 2.2, 2.5.8). The visible code is part of the name (2.5.3). */}
          <button
            type="button"
            lang={locale}
            onClick={() => choose(locale)}
            aria-current={locale === current ? "true" : undefined}
            aria-label={`${locale.toUpperCase()} – ${languageNames[locale]}`}
            title={languageNames[locale]}
            className={`min-h-6 min-w-6 px-1 rounded font-medium aria-[current=true]:font-semibold ${
              onDark ? "text-white/80 hover:text-white aria-[current=true]:text-white" : "text-ink-muted hover:text-ink aria-[current=true]:text-ink"
            }`}
          >
            {locale.toUpperCase()}
          </button>
        </Fragment>
      ))}
    </div>
  );
}
