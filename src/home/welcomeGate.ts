import { writeItem } from "../session/sessionStorage";
import { track } from "../ai/track";
import { guideKey } from "./homeGuide";

/**
 * Who sees the welcome page: someone who opens the bare root of the web version and has never been
 * through the home page's first-visit guide. People who come by a link to a screen (/role/..., /vyzva/...)
 * and everyone who used the app before the welcome page existed (they have the guide's "seen" mark)
 * go where they were going. The page and the guide share one mark: leaving the welcome page counts
 * as having seen the guide's introduction, so two welcomes do not follow each other.
 */
export function shouldShowWelcome({ pathname, isWebBuild, guideSeen }: { pathname: string; isWebBuild: boolean; guideSeen: boolean }): boolean {
  const isRoot = pathname.split("/").every((part) => part === "");
  return isWebBuild && isRoot && !guideSeen;
}

/**
 * Called when the person leaves the welcome page, whichever way: remembers it and counts where they
 * went ("start", "role", "challenge" or "about"), anonymously, for the admin page.
 */
export function leaveWelcome(exit: "start" | "role" | "challenge" | "about"): void {
  writeItem(guideKey, "seen");
  track("welcome_exit", exit);
}
