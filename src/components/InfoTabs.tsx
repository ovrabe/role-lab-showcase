import { t } from "../i18n";

// The two pages about the project as one section (web version): what Role Lab is and how it
// was built, and how the evaluation works. Same place and look on both, so they read as one.
export type InfoPage = "about" | "methodology";

const pages: InfoPage[] = ["about", "methodology"];

export function InfoTabs({ current, onSelect }: { current: InfoPage; onSelect: (page: InfoPage) => void }) {
  const text = t().infoTabs;
  return (
    // The same look as the tabs inside a task (src/task/TabBar.tsx).
    <nav aria-label={text.label} className="mb-8 inline-flex rounded-full bg-paper p-1">
      {pages.map((id) => (
        <button
          key={id}
          type="button"
          onClick={() => onSelect(id)}
          aria-current={id === current ? "page" : undefined}
          className="rounded-full px-2.5 min-[375px]:px-4 sm:px-5 py-1.5 text-ink-muted whitespace-nowrap hover:text-ink aria-[current=page]:bg-surface aria-[current=page]:text-ink aria-[current=page]:font-semibold aria-[current=page]:shadow-[var(--shadow-card)]"
        >
          {text[id]}
        </button>
      ))}
    </nav>
  );
}
