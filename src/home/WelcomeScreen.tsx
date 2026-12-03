import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { RoleConfig } from "../roles/roleSchema";
import { linkedInUrl } from "../components/Footer";
import { welcomeLabel } from "./welcomeLabels";

type WelcomeScreenProps = {
  // One role per chip (the first task of each role carries the role's own fields).
  roles: RoleConfig[];
  onEnter: () => void;
  onPickRole: (roleId: string) => void;
  onOpenMakingOf: () => void;
};

// The first thing a new visitor sees on the web: what Role Lab is, one question, one button.
// It fills the whole screen without the header and footer of the other pages (src/App.tsx);
// the footer's author line is repeated here in short, because nobody sees the footer yet.
export function WelcomeScreen({ roles, onEnter, onPickRole, onOpenMakingOf }: WelcomeScreenProps) {
  const [pickedRoleId, setPickedRoleId] = useState<string | null>(null);

  function toggle(roleId: string) {
    setPickedRoleId((current) => (current === roleId ? null : roleId));
  }

  return (
    <main className="rl-on-dark min-h-svh flex justify-center px-4 bg-linear-to-br from-[#241d5c] via-[#3a2a8a] to-[#5a37b8] text-white">
      <div className="w-full max-w-xl flex flex-col justify-between gap-8 py-10 sm:justify-center sm:gap-14 [@media(max-height:700px)]:gap-5 [@media(max-height:700px)]:py-5">
        <p className="text-center text-lg font-bold">Role Lab</p>

        <div>
          {/* The first heading of the page; the other screens start theirs inside the header's main. */}
          <h1 className="text-[clamp(2.1rem,6.2vw,3.25rem)] [@media(max-height:700px)]:text-[2.1rem] leading-[1.06] font-extrabold tracking-tight text-balance">
            Zjisti, jak dobře pracuješ s&nbsp;AI.
          </h1>
          <p className="mt-6 [@media(max-height:700px)]:mt-3 text-lg leading-relaxed text-white/85 text-pretty">Vyzkoušíš si pracovní úkol s AI asistentem a uvidíš, co ti jde i co zlepšit.</p>
        </div>

        <div>
          <p id="welcome-ask" className="font-bold mb-3 [@media(max-height:700px)]:mb-2">
            Co v práci děláš?
          </p>
          <div role="group" aria-labelledby="welcome-ask" className="flex flex-wrap gap-2">
            {roles.map((role) => (
              <button
                key={role.roleId}
                type="button"
                aria-pressed={pickedRoleId === role.roleId}
                onClick={() => toggle(role.roleId)}
                className="min-h-11 rounded-full border-[1.5px] border-white/60 px-4 font-semibold hover:border-white aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-[#241d5c]"
              >
                {welcomeLabel(role)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={() => (pickedRoleId ? onPickRole(pickedRoleId) : onEnter())}
            className="w-full min-h-14 rounded-full bg-white text-[#241d5c] text-lg font-bold hover:bg-white/90"
          >
            {pickedRoleId ? "Ukázat úkoly" : "Začít"}
          </button>
          {/* One line: © says whose project it is; the links lead to the person and to the page about the project (the numbers, how it was built, how it is protected). */}
          <p className="mt-5 [@media(max-height:700px)]:mt-3 flex flex-wrap items-center justify-center gap-x-2 text-center text-sm text-white/80">
            <span>© Ondřej Vrabeľ</span>
            <span aria-hidden="true">·</span>
            <a href={linkedInUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-6 items-center gap-1 underline underline-offset-4 hover:text-white">
              LinkedIn
              <ArrowUpRight aria-hidden="true" size={14} />
              <span className="sr-only">(otevře se v nové kartě)</span>
            </a>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={onOpenMakingOf} className="inline-flex min-h-6 items-center underline underline-offset-4 hover:text-white">
              O projektu
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}
