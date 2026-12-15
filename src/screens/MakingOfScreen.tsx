import { ExternalLink, Play } from "lucide-react";
import { appVersion } from "../buildFlags";
import { ArchitectureDiagram } from "../components/makingOf/ArchitectureDiagram";
import { DeliveryPipeline } from "../components/makingOf/DeliveryPipeline";
import { DevelopmentChart } from "../components/makingOf/DevelopmentChart";
import { decisions, figures, sourceCodeUrl, statusDate } from "../components/makingOf/makingOfContent";
import { InfoTabs } from "../components/InfoTabs";
import { panelClass } from "../components/makingOf/makingOfStyles";
import { t } from "../i18n";

// "O projektu" (web version): what Role Lab is and how it was built, a factual record for people
// who look at the project as a reference. Order: what it is, numbers and the development chart
// (for anyone), how it works and what it protects against (for technical readers), how decisions
// were made. Neutral on purpose: no personal bio, no comparison without a source, no money.
// How the evaluation works is the other tab, "Jak hodnotíme" (MethodologyScreen).

// The real function from src/evaluation/verifyQuote.ts, comments left out; makingOfContent.test.ts
// compares the two.
export const quoteCheckCode = `function appearsIn(quote: string, source: string, joinThousands: boolean): boolean {
  const normalizedSource = \` \${normalizeForQuotes(source, joinThousands)} \`;
  const parts = quoteParts(quote, joinThousands);
  if (parts.length === 0) return false;

  let searchFrom = 0;
  for (const part of parts) {
    const index = normalizedSource.indexOf(\` \${part} \`, searchFrom);
    if (index < 0) return false;
    searchFrom = index + part.length + 1;
  }
  return true;
}`;

const outcomeClass = {
  accepted: "bg-progress/15 text-progress",
  rejected: "bg-notice text-notice-ink",
  stopped: "bg-paper text-ink-muted ring-1 ring-line",
};

type MakingOfScreenProps = { onOpenTour: () => void; onOpenMethodology: () => void };

/** What the project is and how it was built. Web version only. */
export function MakingOfScreen({ onOpenTour, onOpenMethodology }: MakingOfScreenProps) {
  const text = t().makingOf;

  return (
    <article className="max-w-2xl mx-auto">
      <InfoTabs current="about" onSelect={(page) => page === "methodology" && onOpenMethodology()} />
      <h1 className="mb-1">{text.title}</h1>
      <p className="mb-6 text-sm text-ink-muted tabular-nums">
        {text.status(text.date(statusDate), appVersion)}
      </p>
      <p className="mb-8">
        {text.lead}
      </p>

      {/* Numbers and the chart first: the quickest answer to "what is this and how was it made". */}
      <h2 className="mb-3">{text.numbers}</h2>
      <ul className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {figures.map((figure) => (
          <li key={figure.label} className="rounded-[8px] bg-ink-muted/[0.07] p-4">
            <span className="block text-[13px] text-ink-muted">{text.figureLabels[figure.label]}</span>
            <span className="block text-2xl font-medium tabular-nums">{figure.value}</span>
          </li>
        ))}
      </ul>

      <h2 className="mb-3">{text.howMade}</h2>
      <p className="mb-4">
        {text.howMadeText}
      </p>
      <DevelopmentChart />
      <p className="mb-8 text-sm text-ink-muted">
        {text.hoursNote}
      </p>

      <h2 className="mb-3">{text.howWorks}</h2>
      <p className="mb-4">
        {text.howWorksText}
      </p>
      <ArchitectureDiagram />
      <p className="mb-2">
        {text.quoteCheck}
      </p>
      <pre className={`${panelClass} mb-8 overflow-x-auto p-4 font-mono text-xs leading-relaxed`}>
        <code>{quoteCheckCode}</code>
      </pre>

      <h2 className="mb-3">{text.problem}</h2>
      <p className="mb-3">
        {text.problemText}
      </p>
      <ul className="mb-8 list-disc space-y-2 pl-5">
        {text.benefits.map((benefit) => (
          <li key={benefit}>{benefit}</li>
        ))}
      </ul>

      <h2 className="mb-3">{text.threatsTitle}</h2>
      <dl className={`${panelClass} mb-8 divide-y-[0.5px] divide-ink-muted/30 px-4 py-1`}>
        {text.threats.map((item) => (
          <div key={item.threat} className="grid gap-1 py-3 sm:grid-cols-[13rem_1fr] sm:gap-4">
            <dt className="font-medium">{item.threat}</dt>
            <dd className="text-ink-muted">{item.defence}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mb-3">{text.customTitle}</h2>
      <ul className="mb-8 list-disc space-y-2 pl-5">
        {text.customFacts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>

      <h2 className="mb-3">{text.pipelineTitle}</h2>
      <DeliveryPipeline />
      <p className="mb-8 text-sm text-ink-muted">
        {text.pipelineNote}
      </p>

      <h2 className="mb-3">{text.decisionsTitle}</h2>
      <ol className="mb-8 divide-y-[0.5px] divide-ink-muted/30 border-y-[0.5px] border-ink-muted/30">
        {decisions.map((decision, index) => (
          <li key={text.decisions[index].title} className="grid gap-x-4 gap-y-1 py-3 sm:grid-cols-[3.5rem_1fr_auto]">
            <span className="font-mono text-xs text-ink-muted sm:pt-0.5">{text.date(decision.date)}</span>
            <div>
              <p className="font-medium">{text.decisions[index].title}</p>
              <p className="text-sm text-ink-muted">{text.decisions[index].reason}</p>
            </div>
            <span className={`h-fit w-fit rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${outcomeClass[decision.tone]}`}>
              {text.decisions[index].outcome}
            </span>
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onOpenTour}
          className="inline-flex items-center gap-2 rounded-full bg-action px-4 py-2 font-medium text-action-contrast hover:opacity-90"
        >
          <Play aria-hidden="true" size={16} />
          {text.tour}
        </button>
        <a
          href={sourceCodeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border-[0.5px] border-ink-muted/60 px-4 py-2 font-medium hover:bg-paper"
        >
          {text.sourceCode}
          <ExternalLink aria-hidden="true" size={16} />
          <span className="sr-only">{t().footer.newTab}</span>
        </a>
      </div>
    </article>
  );
}
