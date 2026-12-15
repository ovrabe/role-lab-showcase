import type { GuideStep } from "./FirstVisitGuide";
import { t } from "../i18n";

// What a first visitor should do, in this order (shown once; the "?" in the banner repeats it).
export const guideKey = "role-lab:guide:home";
export const guideSteps = (): GuideStep[] => t().home.guide;
