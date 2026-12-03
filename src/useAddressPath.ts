import { useEffect } from "react";
import { isWebBuild } from "./buildFlags";
import { searchWithoutScreenFlags } from "./screenUrl";

/**
 * Shows the sub-page of a screen in the address (/ukol/<id>/podklady, /admin/ukoly) in the web
 * version. It replaces the current history entry instead of adding one: a tab is not a step to go
 * back from, so the back button still leaves the task. The query stays, without the names of
 * the old links (?admin): the path says it now.
 */
export function useAddressPath(path: string) {
  useEffect(() => {
    if (!isWebBuild || window.location.pathname === path) return;
    window.history.replaceState(window.history.state, "", path + searchWithoutScreenFlags(window.location.search));
  }, [path]);
}
