import { isWebBuild } from "../buildFlags";
import { setLocale } from "./index";
import { localeFromPath } from "./locale";

// The page's language comes from its address (/ro/…), which only the web version has.
// main.tsx imports this first, so the language is set before any module loads its content
// (src/AppScreens.tsx reads the roles when it is imported).
if (isWebBuild) {
  const locale = localeFromPath(window.location.pathname);
  setLocale(locale);
  document.documentElement.lang = locale;
}
