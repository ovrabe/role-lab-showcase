import { useEffect, useMemo, useState } from "react";
import { Check } from "lucide-react";
import { tipsFor } from "../i18n/tips";
import { t } from "../i18n";

/**
 * What the evaluator works through while the person waits, so the wait does not look stuck.
 * The page cannot see inside the evaluator: the steps follow the usual timing (about 35 s on
 * the web), and the last one stays until the result arrives. Below them one prompt tip.
 * The steps and their timing are in src/i18n.
 */

export function EvaluationProgress({ since }: { since: number }) {
  const [seconds, setSeconds] = useState(() => Math.floor((Date.now() - since) / 1000));
  const text = t().evaluation;
  const steps = text.progressSteps;
  // One tip per wait, chosen once so it does not jump while reading.
  const tip = useMemo(() => {
    const allTips = Object.values(tipsFor()).flat();
    return allTips[Math.floor(Math.random() * allTips.length)];
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setSeconds(Math.floor((Date.now() - since) / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, [since]);

  const current = steps.filter((step) => seconds >= step.from).length - 1;
  return (
    <div className="space-y-3">
      <ol className="space-y-1.5" aria-label={text.progressLabel}>
        {steps.map((step, index) => (
          <li
            key={step.text}
            aria-current={index === current ? "step" : undefined}
            className={`flex items-center gap-2 ${index > current ? "text-ink-muted opacity-60" : ""}`}
          >
            {index < current ? (
              <Check aria-hidden="true" size={16} className="shrink-0 text-progress" />
            ) : (
              <span aria-hidden="true" className={`shrink-0 size-4 grid place-items-center`}>
                <span className={`size-2 rounded-full ${index === current ? "bg-progress animate-pulse" : "bg-line"}`} />
              </span>
            )}
            <span className={index === current ? "font-medium" : ""}>
              {step.text}
              {index === current ? "…" : ""}
            </span>
          </li>
        ))}
      </ol>
      <p className="rounded-control bg-paper p-3 text-sm">
        <span className="font-semibold">{text.tip}</span>
        {tip}
      </p>
    </div>
  );
}
