import { useCallback, useState } from "react";
import { FirstVisitGuide, hasSeenGuide, type GuideStep } from "../home/FirstVisitGuide";
import { t } from "../i18n";

// The first-visit guide on a task (src/home/FirstVisitGuide.tsx): where the brief and the data
// are, where to work with AI, where the result goes. Shown on the first task only; the "?" in
// the header repeats it (src/home/guideButton.tsx). On a computer the steps point at the tabs, the assistant
// panel and the submission card; on a phone at the tabs in the bottom bar (TaskLayouts.tsx).
// The second step says to check the AI's work, but not that the data hide traps: whether the
// person checks on their own is what the evaluation measures.

const storageKey = "role-lab:guide:task";

// The texts are in src/i18n. The first step points at the Zadání tab alone: the whole tab bar
// (on a phone all four tabs) said less where to look.
export function taskGuideSteps(): GuideStep[] {
  return t().task.guide;
}

export function useTaskGuide() {
  const [isOpen, setIsOpen] = useState(() => !hasSeenGuide(storageKey));
  const steps = taskGuideSteps();
  const open = useCallback(() => setIsOpen(true), []);
  return {
    open,
    guide: isOpen ? <FirstVisitGuide steps={steps} storageKey={storageKey} onClose={() => setIsOpen(false)} /> : null,
  };
}
