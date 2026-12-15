import { sweepPositionFor } from "./components/RoleBadge";
import { HomeScreen } from "./screens/HomeScreen";
import { WelcomeScreen } from "./home/WelcomeScreen";
import { leaveWelcome, shouldShowWelcome } from "./home/welcomeGate";
import { hasSeenGuide } from "./home/FirstVisitGuide";
import { guideKey } from "./home/homeGuide";
import { MethodologyScreen } from "./screens/MethodologyScreen";
import { MakingOfScreen } from "./screens/MakingOfScreen";
import { CustomTaskScreen } from "./screens/CustomTaskScreen";
import { AdminScreen } from "./screens/AdminScreen";
import { ReleaseNotesScreen } from "./screens/ReleaseNotesScreen";
import { ChallengeScreen } from "./screens/ChallengeScreen";
import { ChallengeMapScreen } from "./screens/ChallengeMapScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { TaskScreen } from "./screens/TaskScreen";
import { CalibrationScreen } from "./screens/CalibrationScreen";
import { SamplesScreen } from "./screens/SamplesScreen";
import { RoleTasksScreen } from "./screens/RoleTasksScreen";
import { TourScreen } from "./screens/TourScreen";
import { TesterScenarioScreen } from "./screens/TesterScenarioScreen";
import { roleGroups } from "./roles/roleGroups";
import { isParticipantBuild, isWebBuild } from "./buildFlags";
import { loadRoles } from "./roles/loadRoles";
import { loadChallenges } from "./challenges/loadChallenges";
import { dailyChallenge, pragueDay } from "./challenges/dailyChallenge";
import { loadLastRoleId } from "./session/sessionStorage";
import type { AiAvailability } from "./runtime/useAiAvailability";
import type { AiBackend } from "./ai/aiBackend";
import { useMemo } from "react";
import { loadCustomTask, savedCustomConfigId, savedCustomRole } from "./customTask/savedCustomTask";
import { isCustomTask } from "./customTask/customTaskRole";
import { pathToScreen, type KnownContent } from "./screenUrl";
import { getLocale } from "./i18n";
import { isFullLocale, pathWithoutLocale } from "./i18n/locale";
import { homeScreen } from "./homeScreen";

// Plain state instead of a router: the page runs inside claude.ai and from a
// local file, where URL-based routing is unreliable.
export type Screen =
  | { name: "home" }
  // The first-visit welcome page, a full screen without the header and footer (web version only).
  | { name: "welcome" }
  | { name: "methodology" }
  // Old name of the "O projektu" page, still possible in browser history: shows makingOf.
  | { name: "about" }
  | { name: "makingOf" }
  | { name: "customTask" }
  | { name: "admin" }
  | { name: "profile" }
  | { name: "releaseNotes" }
  | { name: "challenge"; challengeId: string }
  | { name: "challengeMap" }
  | { name: "calibration" }
  | { name: "samples" }
  | { name: "tour" }
  | { name: "testing" }
  | { name: "role"; roleId: string }
  | { name: "task"; roleId: string };

// Role configs and challenges are bundled into the page, so loading them once at start is enough.
export const { activeRoles, errors } = loadRoles();
const { challenges } = loadChallenges();
const groups = roleGroups(activeRoles);

// The role's colour in the badge sweep, the same on the home page, the role page and in its tasks.
function sweepPositionOfRole(roleId: string): number {
  return sweepPositionFor(groups.findIndex((group) => group.role.roleId === roleId), groups.length);
}

// What the addresses (src/screenUrl.ts) may point at: only what this page really has.
const knownContent: KnownContent = {
  hasRole: (id) => activeRoles.some((role) => role.roleId === id),
  hasTask: (id) => activeRoles.some((role) => role.id === id),
  hasChallenge: (id) => challenges.some((challenge) => challenge.id === id),
  savedCustomTaskId: () => {
    const saved = loadCustomTask();
    return saved ? savedCustomConfigId(saved) : null;
  },
  hasAuthorTools: () => !isParticipantBuild,
};

// After a reload, go straight back to the task that was open, if that role still exists.
export function initialScreen(): Screen {
  if (!isFullLocale(getLocale())) return initialTranslatedScreen();
  // ?kalibrace opens the author's calibration panel (docs/SPEC.md, M3.5).
  const params = new URLSearchParams(window.location.search);
  // Neither exists in the page for people taking the task (src/buildFlags.ts).
  if (!isParticipantBuild && params.has("kalibrace")) return { name: "calibration" };
  // ?ukazky opens the sample evaluations for demos (docs/DEMO.md).
  if (!isParticipantBuild && params.has("ukazky")) return { name: "samples" };
  // ?brana shows the welcome page while it is being built; the first visit will open it by itself.
  if (isWebBuild && params.has("brana")) return { name: "welcome" };
  // ?prohlidka opens the guided tour, so a link can send someone straight to it.
  if (params.has("prohlidka")) return { name: "tour" };
  // ?testovani opens the tester scenario; it sends answers to the server, so web version only.
  if (isWebBuild && params.has("testovani")) return { name: "testing" };
  // ?jak-vznikl opens the making-of page, so it can be linked from an e-mail.
  if (isWebBuild && params.has("jak-vznikl")) return { name: "makingOf" };
  // ?vlastni-vyzva opens the custom task (docs/SPEC.md, section 14); ?vlastni-vyzva=<id> a shared one.
  if (isWebBuild && params.has("vlastni-vyzva")) return { name: "customTask" };
  // ?admin opens the author's admin page (docs/PRODUCTION.md, part 11); it needs the secret token.
  if (isWebBuild && params.has("admin")) return { name: "admin" };
  // The address of the screen (/o-projektu, /role/project-manager), web version only.
  const fromPath = isWebBuild ? pathToScreen(window.location.pathname, knownContent) : null;
  if (fromPath) return fromPath;
  const lastRoleId = loadLastRoleId();
  // A generated custom task is known only in this browser (src/customTask/savedCustomTask.ts).
  if (lastRoleId && (activeRoles.some((role) => role.id === lastRoleId) || (isWebBuild && savedCustomRole(lastRoleId)))) {
    return { name: "task", roleId: lastRoleId };
  }
  // Someone who opens the bare root for the first time starts at the welcome page.
  const welcome = shouldShowWelcome({ pathname: pathWithoutLocale(window.location.pathname), isWebBuild, guideSeen: hasSeenGuide(guideKey) });
  return welcome ? { name: "welcome" } : { name: "home" };
}

// A translated page opens its address, the task left open, or the role; no welcome, no query links.
function initialTranslatedScreen(): Screen {
  const fromPath = pathToScreen(window.location.pathname, knownContent);
  if (fromPath) return fromPath;
  const lastRoleId = loadLastRoleId();
  if (lastRoleId && activeRoles.some((role) => role.id === lastRoleId)) return { name: "task", roleId: lastRoleId };
  return homeScreen();
}

type ScreenContentProps = {
  screen: Screen;
  setScreen: (screen: Screen) => void;
  aiStatus: AiAvailability;
  backend: AiBackend | null;
};

/** What the main area shows on each screen. The frame around it (header, footer) stays in App. */
export function ScreenContent({ screen, setScreen, aiStatus, backend }: ScreenContentProps) {
  const taskId = screen.name === "task" ? screen.roleId : null;
  // Read once per task: a new object on every render would look like another task to the screen.
  const selectedRole = useMemo(
    () => (taskId ? (activeRoles.find((role) => role.id === taskId) ?? (isWebBuild ? savedCustomRole(taskId) : null) ?? undefined) : undefined),
    [taskId],
  );
  // Worked out on every render, so a page left open past midnight offers the new day's challenge.
  const todaysChallenge = dailyChallenge(challenges, pragueDay(new Date()));
  const selectedChallenge = screen.name === "challenge" ? challenges.find((challenge) => challenge.id === screen.challengeId) : undefined;
  const openChallenge = (challengeId: string) => setScreen({ name: "challenge", challengeId });

  return (
    <>
      {isWebBuild && screen.name === "welcome" && (
        <WelcomeScreen
          roles={groups.map((group) => group.role)}
          onEnter={() => (leaveWelcome("start"), setScreen({ name: "home" }))}
          onPickRole={(roleId) => (leaveWelcome("role"), setScreen({ name: "role", roleId }))}
          dailyChallengeMinutes={todaysChallenge?.minutes ?? null}
          onOpenDailyChallenge={() => {
            if (!todaysChallenge) return;
            leaveWelcome("challenge");
            openChallenge(todaysChallenge.id);
          }}
          onOpenMakingOf={() => (leaveWelcome("about"), setScreen({ name: "makingOf" }))}
        />
      )}
      {screen.name === "home" && (
        <HomeScreen
          activeRoles={activeRoles}
          errors={errors}
          onSelectRole={(roleId) => setScreen({ name: "role", roleId })}
          onOpenMethodology={() => setScreen({ name: "methodology" })}
          onOpenTour={() => setScreen({ name: "tour" })}
          onOpenAbout={isWebBuild ? () => setScreen({ name: "makingOf" }) : undefined}
          onOpenProfile={() => setScreen({ name: "profile" })}
          challenges={challenges}
          dailyChallenge={todaysChallenge}
          onSelectChallenge={openChallenge}
          onOpenChallengeMap={() => setScreen({ name: "challengeMap" })}
          onOpenCustomTask={isWebBuild ? () => setScreen({ name: "customTask" }) : undefined}
        />
      )}
      {screen.name === "methodology" && (
        <MethodologyScreen
          // One entry per role: the rubric belongs to the role, not to a task.
          roles={groups.map((group) => group.role)}
          onOpenCalibration={() => setScreen({ name: "calibration" })}
          onOpenSamples={() => setScreen({ name: "samples" })}
          onOpenAbout={isWebBuild ? () => setScreen({ name: "makingOf" }) : undefined}
        />
      )}
      {screen.name === "profile" && <ProfileScreen roles={activeRoles} onSelectRole={(roleId) => setScreen({ name: "task", roleId })} />}
      {screen.name === "releaseNotes" && <ReleaseNotesScreen />}
      {screen.name === "role" && (
        <RoleTasksScreen
          tasks={activeRoles.filter((task) => task.roleId === screen.roleId)}
          sweepPosition={sweepPositionOfRole(screen.roleId)}
          onSelectTask={(taskId) => setScreen({ name: "task", roleId: taskId })}
        />
      )}
      {screen.name === "challenge" && selectedChallenge && (
        // key: another challenge starts with an empty answer.
        <ChallengeScreen
          key={selectedChallenge.id}
          challenge={selectedChallenge}
          aiStatus={aiStatus}
          backend={backend}
          onBack={() => setScreen({ name: "challengeMap" })}
        />
      )}
      {screen.name === "challengeMap" && (
        <ChallengeMapScreen challenges={challenges} dailyChallengeId={todaysChallenge?.id ?? null} onSelect={openChallenge} />
      )}
      {isWebBuild && (screen.name === "makingOf" || screen.name === "about") && (
        <MakingOfScreen onOpenTour={() => setScreen({ name: "tour" })} onOpenMethodology={() => setScreen({ name: "methodology" })} />
      )}
      {isWebBuild && screen.name === "customTask" && <CustomTaskScreen onStart={(taskId) => setScreen({ name: "task", roleId: taskId })} />}
      {!isParticipantBuild && screen.name === "calibration" && <CalibrationScreen roles={activeRoles} aiStatus={aiStatus} backend={backend} />}
      {!isParticipantBuild && screen.name === "samples" && <SamplesScreen roles={activeRoles} />}
      {isWebBuild && screen.name === "testing" && <TesterScenarioScreen />}
      {isWebBuild && screen.name === "admin" && <AdminScreen />}
      {screen.name === "tour" && (
        <TourScreen
          onChooseTask={() => setScreen({ name: "home" })}
          onTryChallenge={todaysChallenge ? () => openChallenge(todaysChallenge.id) : undefined}
        />
      )}
      {screen.name === "task" && selectedRole && (
        // key: switching roles must start a fresh component with that role's own session.
        <TaskScreen
          key={selectedRole.id}
          role={selectedRole}
          roleSweepPosition={isCustomTask(selectedRole) ? 50 : sweepPositionOfRole(selectedRole.roleId)}
          aiStatus={aiStatus}
          backend={backend}
        />
      )}
    </>
  );
}
