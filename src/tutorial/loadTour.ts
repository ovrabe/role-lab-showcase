import tourFile from "../../data/tutorial/tour.json";
import englishTourFile from "../../data/i18n/en/tutorial/tour.json";
import { getLocale } from "../i18n";
import { parseTour } from "./tour";

// Bundled into the page like the role configs, checked once per language. The tour names its
// role in the file, so nothing here is tied to one role. If anything is broken, the tour screen
// says so instead of showing a half-working walkthrough.
const roleFiles = import.meta.glob("../../data/roles/*.json", { eager: true, import: "default" });
const englishRoleFiles = import.meta.glob("../../data/i18n/en/roles/*.json", { eager: true, import: "default" });

let loaded: ReturnType<typeof parseTour> | null = null;

/** The tour in the page's language (the language never changes without a reload). */
export function loadTour() {
  if (!loaded) {
    const english = getLocale() === "en";
    const file = english ? englishTourFile : tourFile;
    const role = english ? englishRoleFiles[`../../data/i18n/en/roles/${file.roleId}.json`] : roleFiles[`../../data/roles/${file.roleId}.json`];
    loaded = parseTour(file, role);
    if (!loaded.ok) console.error("The guided tour is not valid:", loaded.problems);
  }
  return loaded;
}
