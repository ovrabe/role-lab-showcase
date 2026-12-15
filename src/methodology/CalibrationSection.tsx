import { t } from "../i18n";

// Calibration of the evaluator (docs/SPEC.md, M3.5), on the "Jak hodnotíme" page: how stable
// the scores are across repeated runs of the same sample attempts.
// Average of the five areas, scale 1–4, from the
// author's calibration runs. Update together with the samples in fixtures/ after a recalibration.
const calibrationRows = [
  { task: "newsletter", role: "category-manager", difficulty: 1, weak: "1,0", medium: "1,2", strong: "3,2–3,4" },
  { task: "black-friday-pick", role: "category-manager", difficulty: 2, weak: "1,0–1,2", medium: "2,6–2,8", strong: "4,0" },
  { task: "black-friday-order", role: "category-manager", difficulty: 3, weak: "1,2", medium: "2,4–2,6", strong: "3,6–3,8" },
  { task: "budget-burn", role: "project-manager", difficulty: 1, weak: "1,2", medium: "1,8", strong: "3,0–3,2" },
  { task: "kompas-status", role: "project-manager", difficulty: 2, weak: "1,2", medium: "–", strong: "3,8" },
  { task: "launch-decision", role: "project-manager", difficulty: 3, weak: "1,2", medium: "2,4", strong: "3,6–3,8" },
  // Roles added in 1.4.0: one round per run so far, hence single numbers instead of ranges.
  { task: "triage-model", role: "ai-tech-lead", difficulty: 1, weak: "1,0", medium: "1,2", strong: "4,0" },
  // Difficulty 2 and 3 of the newer roles, calibrated through the Batch API (three rounds each).
  { task: "chatbot-rollout", role: "ai-tech-lead", difficulty: 2, weak: "1,2", medium: "2,4", strong: "3,6" },
  { task: "new-model", role: "ai-tech-lead", difficulty: 3, weak: "1,2", medium: "2,2–2,4", strong: "3,6" },
  { task: "second-round", role: "recruiter", difficulty: 1, weak: "1,0", medium: "1,6", strong: "3,6" },
  { task: "data-engineer", role: "recruiter", difficulty: 2, weak: "1,2", medium: "1,8–2,0", strong: "3,0" },
  { task: "landing-page", role: "marketer", difficulty: 1, weak: "1,0", medium: "1,4", strong: "3,6" },
  { task: "january-sale", role: "marketer", difficulty: 2, weak: "1,2", medium: "1,8–2,0", strong: "3,4–3,6" },
  { task: "morning-queue", role: "it-helpdesk", difficulty: 1, weak: "1,0", medium: "1,6", strong: "2,8" },
  { task: "vpn", role: "it-helpdesk", difficulty: 2, weak: "1,0–1,2", medium: "2,0", strong: "3,0–3,2" },
  { task: "server-recovery", role: "it-helpdesk", difficulty: 3, weak: "1,0–1,2", medium: "1,6–1,8", strong: "3,4–3,6" },
  { task: "release-3-8", role: "qa", difficulty: 1, weak: "1,0", medium: "1,4", strong: "3,4" },
  { task: "flaky-tests", role: "qa", difficulty: 2, weak: "1,0–1,2", medium: "1,6–1,8", strong: "2,8" },
  { task: "ciprofloxacin", role: "research-associate", difficulty: 1, weak: "1,0", medium: "1,6", strong: "3,4" },
  { task: "k-12", role: "research-associate", difficulty: 2, weak: "1,0–1,2", medium: "1,8–2,2", strong: "3,0–3,2" },
  { task: "october-variance", role: "controller", difficulty: 1, weak: "1,0", medium: "1,4", strong: "3,6" },
  { task: "hydraulics-margin", role: "controller", difficulty: 2, weak: "1,2", medium: "1,6", strong: "2,8" },
];

export function CalibrationSection() {
  const text = t().calibration;
  return (
    <>
      <h2 className="mb-3">{text.title}</h2>
      <p className="mb-4">{text.text}</p>
      {text.note && <p className="mb-4 text-ink-muted">{text.note}</p>}
      <div className="card mb-8 overflow-x-auto">
        <table className="w-full text-left tabular-nums">
          <caption className="caption-bottom pt-3 text-sm text-ink-muted text-left">
            {text.caption}
          </caption>
          <thead className="text-sm text-ink-muted">
            <tr>
              <th className="py-2 pr-4 font-medium">{text.task}</th>
              <th className="py-2 pr-4 font-medium">{text.weak}</th>
              <th className="py-2 pr-4 font-medium">{text.medium}</th>
              <th className="py-2 font-medium">{text.strong}</th>
            </tr>
          </thead>
          <tbody>
            {calibrationRows.map((row) => (
              <tr key={row.task} className="border-t border-line">
                <td className="py-2 pr-4">
                  <span className="block">{text.tasks[row.task]}</span>
                  <span className="block text-sm text-ink-muted">
                    {text.roles[row.role]} · {text.difficulty(row.difficulty)}
                  </span>
                </td>
                <td className="py-2 pr-4 whitespace-nowrap">{text.score(row.weak)}</td>
                <td className="py-2 pr-4 whitespace-nowrap">{text.score(row.medium)}</td>
                <td className="py-2 whitespace-nowrap">{text.score(row.strong)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
