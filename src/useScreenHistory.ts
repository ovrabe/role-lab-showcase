import { useEffect, useRef, useState } from "react";
import type { Screen } from "./AppScreens";
import { homeScreen } from "./homeScreen";
import { roleOfTask } from "./roles/taskRoles";
import { isWebBuild } from "./buildFlags";
import { screenToPath, searchWithoutScreenFlags, sharedTaskIdOf } from "./screenUrl";
import { customTaskIdOf } from "./customTask/customTaskRole";

// The screens the person came through, so the arrows in the header work like a browser's:
// back returns where they really were (not always to the home page), forward undoes a back.
//
// On the web the trail lives in the browser's own history, so the browser's back button and
// the back gesture on a phone move between screens instead of leaving the site. Inside
// claude.ai (and in a local file) the page sits in a frame without browser arrows and
// history changes are unreliable there, so the trail is kept in the page's own state.
const maxDepth = 30;

type Trail = { past: Screen[]; current: Screen; future: Screen[] };
// What each browser history entry carries: the screen and its place in the trail.
type Entry = { roleLab: true; screen: Screen; index: number };

const sameScreen = (a: Screen, b: Screen) => JSON.stringify(a) === JSON.stringify(b);
const isEntry = (value: unknown): value is Entry =>
  typeof value === "object" && value !== null && (value as Entry).roleLab === true;

// After a reload straight into a task, back should still lead to that role's tasks.
export function startingScreens(first: Screen): Screen[] {
  const home = homeScreen();
  if (first.name === "home" || first.name === "welcome") return [first];
  let screens: Screen[];
  if (first.name === "task") {
    // A custom task has no role page, and its id (the key to its shared link) must not reach an
    // address (/role/custom-<id>): back leads to the custom task page instead.
    if (customTaskIdOf(first.roleId) !== null) screens = [home, { name: "customTask" }, first];
    else screens = [home, { name: "role", roleId: roleOfTask(first.roleId) }, first];
  } else screens = [home, first];
  // On a translated page home is the role itself: the same screen twice would be a dead step back.
  return screens.filter((screen, index) => index === 0 || !sameScreen(screen, screens[index - 1]));
}

// The address a starting screen gets in the browser's history (docs/PRODUCTION.md, part 12).
// The screen that was opened keeps its own address when it already has the right path (and with
// it campaign labels like ?utm_source=...) and the sub-page the visitor came with (/ukol/<id>/podklady,
// /vlastni-vyzva/<id>). Every other entry, and an old query link (?jak-vznikl, ?admin, the old
// shared link ?vlastni-vyzva=<id>), gets the path of its screen.
// `opened` is the address as the visitor came with it, read before the first entry rewrites it.
export function startingUrl(screen: Screen, isOpened: boolean, opened: { pathname: string; search: string }): string {
  const { pathname, search } = opened;
  const path = screenToPath(screen);
  if (!isOpened) return path;
  // Campaign labels (?utm_source=...) of an old link stay when its screen name is replaced by the path.
  const labels = searchWithoutScreenFlags(search);
  // The old shared link carries the task's id in the query; the new one has it in the path.
  if (screen.name === "customTask") {
    const sharedId = sharedTaskIdOf(opened);
    return sharedId ? `/vlastni-vyzva/${encodeURIComponent(sharedId)}${labels}` : path + labels;
  }
  // A task or the admin opened on a tab (/ukol/<id>/podklady) keeps it.
  const isSubPage = pathname.startsWith(`${path}/`) && (screen.name === "task" || screen.name === "admin");
  return pathname === path || isSubPage ? pathname + labels : path + labels;
}

export function useScreenHistory(initial: () => Screen) {
  const [trail, setTrail] = useState<Trail>(() => {
    const screens = startingScreens(initial());
    return { past: screens.slice(0, -1), current: screens[screens.length - 1], future: [] };
  });
  // Web only: how far the browser can go forward from here (entries we pushed after this one).
  const [browserForward, setBrowserForward] = useState(0);
  const [browserIndex, setBrowserIndex] = useState(0);
  // The same index for the popstate listener, which is set up once and can't read fresh state.
  const indexRef = useRef(0);

  useEffect(() => {
    if (!isWebBuild) return;
    // A reload keeps the browser's entry: continue from it instead of starting over.
    if (isEntry(window.history.state)) {
      const entry = window.history.state;
      setTrail({ past: entry.index > 0 ? [homeScreen()] : [], current: entry.screen, future: [] });
      indexRef.current = entry.index;
      setBrowserIndex(entry.index);
    } else {
      // Fresh visit: write the starting screens into the browser's history, so its back
      // button walks the same way as the arrow in the header.
      const screens = startingScreens(trail.current);
      const opened = { pathname: window.location.pathname, search: window.location.search };
      screens.forEach((screen, index) => {
        const entry: Entry = { roleLab: true, screen, index };
        const url = startingUrl(screen, index === screens.length - 1, opened);
        if (index === 0) window.history.replaceState(entry, "", url);
        else window.history.pushState(entry, "", url);
      });
      indexRef.current = screens.length - 1;
      setBrowserIndex(screens.length - 1);
    }
    function onPopState(event: PopStateEvent) {
      if (!isEntry(event.state)) return;
      const entry = event.state;
      // Going back makes one more step forward possible, going forward one fewer.
      const step = entry.index < indexRef.current ? 1 : -1;
      indexRef.current = entry.index;
      setBrowserIndex(entry.index);
      setBrowserForward((forward) => Math.max(0, forward + step));
      setTrail({ past: entry.index > 0 ? [homeScreen()] : [], current: entry.screen, future: [] });
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
    // Runs once: later screens are pushed by open().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function open(next: Screen) {
    if (sameScreen(trail.current, next)) return;
    if (isWebBuild) {
      const index = browserIndex + 1;
      // The address of the screen, without the old query: ?vlastni-vyzva=<id> or ?admin belongs to
      // the screen the link opened, not to every later one (Home and back to "Vlastní výzva"
      // showed the shared task again).
      window.history.pushState({ roleLab: true, screen: next, index } satisfies Entry, "", screenToPath(next));
      indexRef.current = index;
      setBrowserIndex(index);
      setBrowserForward(0);
      setTrail({ past: [homeScreen()], current: next, future: [] });
      return;
    }
    setTrail((now) => {
      // The home page is the root: going there starts the trail again.
      if (next.name === "home") return { past: [], current: next, future: [] };
      // A new step makes the old way forward meaningless, as in a browser.
      return { past: [...now.past, now.current].slice(-maxDepth), current: next, future: [] };
    });
  }

  function back() {
    if (isWebBuild) {
      if (browserIndex > 0) window.history.back();
      return;
    }
    setTrail((now) =>
      now.past.length === 0
        ? now
        : { past: now.past.slice(0, -1), current: now.past[now.past.length - 1], future: [now.current, ...now.future] },
    );
  }

  function forward() {
    if (isWebBuild) {
      if (browserForward > 0) window.history.forward();
      return;
    }
    setTrail((now) =>
      now.future.length === 0 ? now : { past: [...now.past, now.current], current: now.future[0], future: now.future.slice(1) },
    );
  }

  return {
    screen: trail.current,
    open,
    back,
    forward,
    canGoBack: isWebBuild ? browserIndex > 0 : trail.past.length > 0,
    canGoForward: isWebBuild ? browserForward > 0 : trail.future.length > 0,
  };
}
