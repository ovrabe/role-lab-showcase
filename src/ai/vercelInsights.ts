import { isWebBuild } from "../buildFlags";

/**
 * Vercel Web Analytics and Speed Insights (web version only, docs/PRODUCTION.md, part 11):
 * where visitors come from, which devices and browsers, how fast the page loads. Both work
 * without cookies and without storing anything in the browser. The scripts come from our own
 * domain (/_vercel/...), never from a third-party address, so the page's Content Security
 * Policy only needs 'self'. They run only in the deployed build; the development mode of the
 * packages would load a debug script from Vercel's CDN.
 */

/**
 * The address Vercel gets: query values are dropped (the old link ?vlastni-vyzva=<id> would hand
 * over someone's task), only the names stay, so ?utm_source is still visible. The id in the path
 * of the new shared link /vlastni-vyzva/<id> (in English /en/custom-task/<id>) is replaced the same way.
 * UTM values stay, they are the campaign labels the author puts into links on purpose.
 */
export function sanitizeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const kept = [...parsed.searchParams].map(([name, value]) =>
      name.startsWith("utm_") && /^[\w.-]{1,40}$/.test(value) ? `${encodeURIComponent(name)}=${value}` : encodeURIComponent(name),
    );
    parsed.search = kept.length > 0 ? `?${kept.join("&")}` : "";
    // The id of a custom task is the key to the task (its shared link /vlastni-vyzva/<id>, or its
    // own id in /role/custom-<id>), Vercel gets none. Looked at decoded, with doubled slashes
    // allowed, so a hand-made address (//vlastni-vyzva/<id>, /vlastni-vyzva%2F<id>) cannot get by.
    let readable = parsed.pathname;
    try {
      readable = decodeURIComponent(readable);
    } catch {
      // A broken escape: the raw path is checked as it is.
    }
    // Any language prefix and either language's words, also mixed up by hand (/en/vlastni-vyzva/<id>).
    const english = /^\/+en(\/|$)/i.test(readable);
    if (/^\/+(?:(?:en|ro)\/+)?(?:vlastni-vyzva|custom-task)\/+[^/]/i.test(readable)) {
      parsed.pathname = english ? "/en/custom-task/shared" : "/vlastni-vyzva/sdilena";
    } else if (/^\/+(?:(?:en|ro)\/+)?(?:role|ukol|task)\/+(?:[a-z]{2}-)?custom-/i.test(readable)) {
      parsed.pathname = english ? "/en/task/custom" : "/ukol/vlastni";
    }
    parsed.hash = "";
    return parsed.toString();
  } catch {
    return "/";
  }
}

export async function startVercelInsights(): Promise<void> {
  if (!isWebBuild || !import.meta.env.PROD) return;
  try {
    const [{ inject }, { injectSpeedInsights }] = await Promise.all([import("@vercel/analytics"), import("@vercel/speed-insights")]);
    const beforeSend = <T extends { url: string }>(event: T): T => ({ ...event, url: sanitizeUrl(event.url) });
    inject({ mode: "production", scriptSrc: "/_vercel/insights/script.js", beforeSend });
    injectSpeedInsights({ scriptSrc: "/_vercel/speed-insights/script.js", beforeSend });
  } catch {
    // Analytics is a convenience for the author; the page works without it.
  }
}
