import { useState } from "react";
import { isParticipantBuild, isWebBuild } from "../buildFlags";
import type { RoleConfig } from "../roles/roleSchema";
import { RoleRubric } from "../methodology/RoleRubric";
import { AiIcon } from "../components/AiIcon";
import { Ban, BarChart3, Calculator, Database, EyeOff, FileSearch, HardDrive, Quote, Scale, ShieldAlert, Sigma, UserCheck, Wallet, type LucideIcon } from "lucide-react";
import { InfoTabs } from "../components/InfoTabs";
import { CalibrationSection } from "../methodology/CalibrationSection";
import { t } from "../i18n";

type MethodologyScreenProps = {
  roles: RoleConfig[];
  onOpenCalibration: () => void;
  onOpenSamples: () => void;
  // Web version: the tab to "O projektu" (src/components/InfoTabs.tsx).
  onOpenAbout?: () => void;
};

// The rubric, thresholds and cap come from the selected role's config; the rest is the same for every role.
export function MethodologyScreen({ roles, onOpenCalibration, onOpenSamples, onOpenAbout }: MethodologyScreenProps) {
  const [roleId, setRoleId] = useState(roles[0]?.id ?? "");
  const role = roles.find((candidate) => candidate.id === roleId);
  const text = t().methodology;
  // Icons stay here, the words are in the dictionary in the same order.
  const withIcons = (icons: LucideIcon[], texts: string[]) => texts.map((item, index) => ({ icon: icons[index], text: item }));

  return (
    <article className="max-w-2xl mx-auto">
      {onOpenAbout && <InfoTabs current="methodology" onSelect={(page) => page === "about" && onOpenAbout()} />}
      <h1 className="mb-6">{text.title}</h1>

      <p className="card flex gap-4 mb-8">
        <span aria-hidden="true" className="shrink-0 grid place-items-center size-10 rounded-full bg-paper">
          <AiIcon size={20} />
        </span>
        <span>{text.intro}</span>
      </p>

      {roles.length > 1 && (
        <label className="block mb-6">
          <span className="font-semibold mr-2">{text.rubricFor}</span>
          <select
            value={roleId}
            onChange={(event) => setRoleId(event.target.value)}
            className="rl-select"
          >
            {roles.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.title}
              </option>
            ))}
          </select>
        </label>
      )}
      {role && <RoleRubric role={role} />}

      <h2 className="mb-3">{text.fairnessTitle}</h2>
      <IconList items={withIcons([Quote, Sigma, UserCheck, EyeOff], text.fairness)} />

      <CalibrationSection />

      <h2 className="mb-3">{text.assistantTitle}</h2>
      <IconList items={withIcons([Calculator, Database, FileSearch, Ban], text.assistant)} />

      <h2 className="mb-3">{text.dataTitle}</h2>
      <IconList
        items={isWebBuild ? withIcons([Wallet, HardDrive, BarChart3, ShieldAlert, UserCheck, Scale], text.webData) : withIcons([HardDrive, Wallet, ShieldAlert], text.claudeAiData)}
      />

      {/* Credit required by the CC BY licence of the profile icons (src/profile/emblems.ts). Here,
          because this page exists in every build; kept small, away from the icons themselves. */}
      <p className="text-sm text-ink-muted mb-4">
        {text.iconsBy}{" "}
        <a href="https://game-icons.net" target="_blank" rel="noopener noreferrer" className="underline">
          game-icons.net
        </a>{" "}
        {text.iconsLicence}
      </p>

      {/* Quiet on purpose: both are for the author, not for people taking the task.
          The samples in particular reveal the data traps, so the participant build has no links. */}
      {!isParticipantBuild && (
        <p className="text-sm text-ink-muted border-t border-line pt-4">
          {text.forAuthor}{" "}
          <button type="button" onClick={onOpenCalibration} className="underline underline-offset-4">
            {text.calibrationLink}
          </button>
          {" · "}
          <button type="button" onClick={onOpenSamples} className="underline underline-offset-4">
            {text.samplesLink}
          </button>
        </p>
      )}
    </article>
  );
}

// The web version calls Claude through the project's own server (docs/PRODUCTION.md); the
// claude.ai pages call it through the viewer's account. Anthropic's API terms checked
// 2026-11-11: API data is not used for training and is deleted within 30 days.
// The last two web facts are the information GDPR (Art. 13) asks for: who, what, where, how long;
// then legal bases and rights. The contact is the feedback form on purpose (the author's decision,
// 24. 11. 2026); the legal basis "you asked for it" for the task and conversation too (25. 11.).

// Facts as a card of rows with a small icon each, instead of a bulleted list.
function IconList({ items }: { items: { icon: LucideIcon; text: string }[] }) {
  return (
    <ul className="card space-y-4 mb-8">
      {items.map(({ icon: Icon, text }) => (
        <li key={text} className="flex gap-3">
          <span aria-hidden="true" className="shrink-0 grid place-items-center size-8 rounded-full bg-paper text-ink-muted">
            <Icon size={16} strokeWidth={2} />
          </span>
          <span className="pt-1">{text}</span>
        </li>
      ))}
    </ul>
  );
}
