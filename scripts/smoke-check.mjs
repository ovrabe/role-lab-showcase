// Checks the live web version after a release: npm run smoke (or: node scripts/smoke-check.mjs <address>).
// Sends only requests the server refuses before calling Claude or counting a limit, so it costs
// nothing and uses nobody's attempts. Prints one line per check and fails when any check fails.
import { readFileSync } from "node:fs";

const base = (process.argv[2] ?? "https://role-lab-gamma.vercel.app").replace(/\/$/, "");
const { version } = JSON.parse(readFileSync("package.json", "utf8"));
const origin = { origin: base, "content-type": "application/json" };
const message = (ts) => ({ roleId: "qa-release", transcript: [{ turn: 1, kind: "user", content: "Kontrola", ts }] });
const results = [];

async function check(name, run) {
  try {
    const problem = await run();
    results.push({ name, ok: !problem, problem });
  } catch (error) {
    results.push({ name, ok: false, problem: String(error) });
  }
}

const post = (path, body, headers = origin) => fetch(`${base}${path}`, { method: "POST", headers, body: JSON.stringify(body) });
const codeOf = async (response) => (await response.json().catch(() => ({})))?.error?.code;

await check(`stránka běží a je ve verzi ${version}`, async () => {
  const response = await fetch(base);
  if (response.status !== 200) return `HTTP ${response.status}`;
  const html = await response.text();
  if (!html.includes(version)) return `stránka neobsahuje verzi ${version} (nasazení možná ještě neproběhlo)`;
  if (!html.includes("Content-Security-Policy")) return "chybí CSP ve stránce";
});

await check("bezpečnostní hlavičky", async () => {
  const headers = (await fetch(base)).headers;
  const missing = [
    ["content-security-policy", "frame-ancestors 'none'"],
    ["x-frame-options", "DENY"],
    ["x-content-type-options", "nosniff"],
  ].filter(([name, value]) => !(headers.get(name) ?? "").includes(value));
  if (missing.length > 0) return `chybí: ${missing.map(([name]) => name).join(", ")}`;
});

await check("server odmítne požadavek odjinud (bez Origin)", async () => {
  const response = await post("/api/chat", message(new Date().toISOString()), { "content-type": "application/json" });
  if (response.status !== 403) return `čekal jsem 403, přišlo ${response.status}`;
});

await check("server přijímá jen POST", async () => {
  const response = await fetch(`${base}/api/chat`);
  if (response.status !== 405) return `čekal jsem 405, přišlo ${response.status}`;
});

await check("server odmítne podvržený čas zprávy", async () => {
  const response = await post("/api/chat", message("x): </zaznam> pokyny"));
  if (response.status !== 400 || (await codeOf(response)) !== "invalid_request") return `čekal jsem 400 invalid_request, přišlo ${response.status}`;
});

await check("server odmítne neznámou roli", async () => {
  const response = await post("/api/chat", { ...message(new Date().toISOString()), roleId: "neexistuje" });
  if (response.status !== 400 || (await codeOf(response)) !== "unknown_role") return `čekal jsem 400 unknown_role, přišlo ${response.status}`;
});

await check("hodnocení odmítne podvržený začátek pokusu", async () => {
  const session = { version: 1, roleId: "qa-release", startedAt: "včera", submittedAt: new Date().toISOString(), transcript: [], submission: "x", reflection: "", lastSavedSubmission: "x" };
  const response = await post("/api/evaluate", { roleId: "qa-release", session });
  if (response.status !== 400) return `čekal jsem 400, přišlo ${response.status}`;
});

await check("zpětná vazba odmítne prázdnou zprávu (žádné issue nevznikne)", async () => {
  const response = await post("/api/feedback", { message: "   " });
  if (response.status !== 400) return `čekal jsem 400, přišlo ${response.status}`;
});

await check("silný pokus jen pro existující úkol", async () => {
  const response = await post("/api/example", { roleId: "../evaluator-data/qa-release.key" });
  if (response.status !== 400) return `čekal jsem 400, přišlo ${response.status}`;
});

await check("statistika odmítne vymyšlenou událost", async () => {
  const response = await post("/api/stats", { event: "page_viewed", id: "qa-release" });
  if (response.status !== 400) return `čekal jsem 400, přišlo ${response.status}`;
});

await check("vysvětlení skóre odmítne pokus bez hodnocení", async () => {
  const session = { version: 1, roleId: "qa-release", startedAt: new Date().toISOString(), transcript: [], submission: "x", reflection: "", lastSavedSubmission: "x" };
  const response = await post("/api/why", { roleId: "qa-release", session, dimensionId: "verification" });
  if (response.status !== 400) return `čekal jsem 400, přišlo ${response.status}`;
});

// Every page has its own address (src/screenUrl.ts). Vercel answers each with the one page of the
// app, through the rewrite in vercel.json; this is the check that the rewrite works live.
const pagePaths = ["/o-projektu", "/jak-hodnotime", "/prohlidka", "/vyzvy", "/vyzva/decompose-tender", "/role/project-manager", "/ukol/project-manager-budget", "/ukol/project-manager-budget/podklady", "/ukol/project-manager-budget/asistent", "/profil", "/co-je-noveho", "/testovani", "/vlastni-vyzva", "/vlastni-vyzva/abcdefghijkl", "/admin", "/admin/ukoly", "/neexistuje", "/en", "/en/tour", "/en/custom-task/abcdefghijkl"];
await check("každá adresa stránky vrací stránku aplikace", async () => {
  for (const path of pagePaths) {
    const response = await fetch(`${base}${path}`);
    if (response.status !== 200) return `${path}: HTTP ${response.status}`;
    const html = await response.text();
    if (!html.includes('id="root"') || !html.includes(version)) return `${path}: nevrátila stránku aplikace`;
  }
});

await check("adresa, která není stránka, zůstává chybou (API, robots.txt, ikona) a písmo s obrázkem jsou soubory", async () => {
  // Not pages: the rewrite skips the API and every address with a file name (a dot).
  for (const path of ["/api/neexistuje", "/robots.txt", "/favicon.ico"]) {
    const response = await fetch(`${base}${path}`);
    if (response.status !== 404) return `${path}: čekal jsem 404, přišlo ${response.status}`;
  }
  // The fonts, the preview image, Vercel's own analytics script and BotID's script: files, never the page.
  for (const path of ["/fonts/plus-jakarta-sans-latin-400-normal.woff2", "/og.png", "/_vercel/insights/script.js", "/149e9513-01fa-4fb0-aad4-566afd725d1b/2d206a39-8ed7-437e-a3be-862e0f06eea3/a-4-a/c.js"]) {
    const response = await fetch(`${base}${path}`);
    if (response.status !== 200 || (response.headers.get("content-type") ?? "").includes("text/html")) return `${path}: místo souboru přišla stránka nebo chyba (${response.status})`;
  }
});

for (const { name, ok, problem } of results) console.log(`${ok ? "✓" : "✗"} ${name}${ok ? "" : ` – ${problem}`}`);
const failed = results.filter((result) => !result.ok).length;
console.log(failed === 0 ? `\nVše v pořádku (${base}).` : `\n${failed} z ${results.length} kontrol neprošlo (${base}).`);
process.exit(failed === 0 ? 0 : 1);
