import { isWebBuild } from "../buildFlags";
import { hasScreenInQuery } from "../screenUrl";
import { readItem } from "../session/sessionStorage";
import { setLocale } from "./index";
import { firstVisitPath, localeChoiceKey, localeFromPath } from "./locale";

// The page's language comes from its address (/ro/…, /en/…), which only the web version has.
// main.tsx imports this first, so the language is set before any module loads its content
// (src/AppScreens.tsx reads the roles when it is imported).
if (isWebBuild) {
  // The bare root goes to the language chosen earlier, or else the browser's (docs/LOKALIZACE.md).
  const redirect = firstVisitPath({
    pathname: window.location.pathname,
    search: window.location.search,
    hasScreenInQuery: hasScreenInQuery(window.location.search),
    savedLocale: readItem(localeChoiceKey),
    browserLanguages: navigator.languages ?? [navigator.language],
  });
  if (redirect) window.history.replaceState(null, "", redirect);
  const locale = localeFromPath(window.location.pathname);
  setLocale(locale);
  document.documentElement.lang = locale;
}
