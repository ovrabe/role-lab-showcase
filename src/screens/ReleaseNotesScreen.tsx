import { useEffect } from "react";
import czechChangelog from "../../CHANGELOG.md?raw";
import englishChangelog from "../../CHANGELOG.en.md?raw";
import { Markdown } from "../components/Markdown";
import { appVersion } from "../buildFlags";
import { t } from "../i18n";

// CHANGELOG.md (and its translation CHANGELOG.en.md) is the source of the release notes: the page shows it as it is, from the
// first version heading on. The file's own title and intro are replaced by the page's heading.
function withoutTitle(changelog: string): string {
  const firstVersionAt = changelog.indexOf("\n## ");
  return firstVersionAt === -1 ? changelog : changelog.slice(firstVersionAt + 1);
}

/** "Co je nového": the release notes, opened from the version in the footer. */
export function ReleaseNotesScreen() {
  // Opened from the footer, so the window is usually scrolled to the bottom of the last page.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);
  const text = t().releaseNotes;
  const releaseNotes = withoutTitle(t().locale.startsWith("en") ? englishChangelog : czechChangelog);
  return (
    <article className="max-w-2xl mx-auto">
      <h1 className="mb-2">{text.title}</h1>
      <p className="mb-8 text-ink-muted">{text.current(appVersion)}</p>
      <Markdown text={releaseNotes} />
    </article>
  );
}
