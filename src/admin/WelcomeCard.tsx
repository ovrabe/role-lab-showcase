import type { WelcomeStats } from "./aggregate";
import { count } from "./AdminParts";
import { cardClass, SweepBar } from "./OverviewParts";

// Below this many views a share means nothing (one visitor is 100 %), so only the count is shown.
const minViewsForShares = 5;

/** The welcome page: how often it was shown and where people went from it (src/home/WelcomeScreen.tsx). */
export function WelcomeCard({ stats }: { stats: WelcomeStats }) {
  // A share is never above 100 %: an exit can arrive without its view (a lost or hand-made request).
  const base = Math.max(stats.views, stats.start + stats.role + stats.challenge + stats.about + stats.left);
  const rows = [
    { label: "Začít", value: stats.start },
    { label: "Obor", value: stats.role },
    { label: "Výzva dne", value: stats.challenge },
    { label: "O projektu", value: stats.about },
    { label: "Bez odchodu", value: stats.left },
  ];
  return (
    <section aria-labelledby="welcome-heading" className={`${cardClass} space-y-4`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="welcome-heading" className="text-xl font-bold">Úvodní brána</h2>
        <p className="text-sm text-ink-muted tabular-nums">Zobrazení: {count(stats.views)}</p>
      </div>
      {stats.views < minViewsForShares ? (
        <p className="text-sm text-ink-muted">Zatím málo dat. Podíly se ukážou od {minViewsForShares} zobrazení.</p>
      ) : (
        rows.map((row) => (
          <div key={row.label} className="grid grid-cols-[110px_minmax(0,1fr)_96px] sm:grid-cols-[140px_minmax(0,1fr)_110px] items-center gap-3">
            <span className="text-sm font-semibold">{row.label}</span>
            <SweepBar share={row.value / base} height="h-3.5" />
            <span className="text-sm text-right tabular-nums">
              {count(row.value)}
              <span className="text-ink-muted"> · {Math.round((row.value / base) * 100)} %</span>
            </span>
          </div>
        ))
      )}
      <p className="text-sm text-ink-muted">
        Obor je výběr oboru a „Ukázat úkoly“. Bez odchodu: zavřeli stránku, obnovili ji nebo se vrátili zpět (každé zobrazení se počítá zvlášť), otevřeli jen LinkedIn nebo ještě vybírají. Odchody se počítají od verze 3.0.1, starší zobrazení se tu ukážou jako bez odchodu.
      </p>
    </section>
  );
}
