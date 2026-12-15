import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { parseRoles, type LoadedRoles } from "../src/roles/parseRoles.js";
import { findEvaluatorKey, type EvaluatorKey } from "../src/evaluation/evaluatorKeySchema.js";
import { findChallengeKey, parseChallenges, type LoadedChallenges } from "../src/challenges/parseChallenges.js";
import type { ChallengeKey } from "../src/challenges/challengeSchema.js";
import type { RoleDefinition } from "../src/roles/roleSchema.js";
import { parseCustomRole } from "../src/customTask/customTaskRole.js";
import { baseTaskId, taskLocaleOf, translatedLocales } from "../src/i18n/locale.js";

/**
 * The web server's view of the role content (docs/SPEC.md, section 13): the same role
 * configs, material files and evaluator keys the page uses, read from disk instead of
 * inlined by Vite, and parsed by the same functions. The evaluator keys live only here
 * in the web build; the page never receives them before submission.
 *
 * Paths are relative to the project root, which is the working directory both in tests
 * and in the deployed function (the files are bundled with it, see vercel.json).
 */
export type ServerContent = {
  roles: LoadedRoles;
  getMaterialText: (file: string) => string | undefined;
  getEvaluatorKey: (roleId: string) => EvaluatorKey | null;
  challenges: LoadedChallenges;
  getChallengeKey: (challengeId: string) => ChallengeKey | null;
  // The generic rubric of generated custom tasks (docs/SPEC.md, section 14).
  customRole: RoleDefinition;
};

function readJsonFiles(directory: string, suffix: string): Record<string, unknown> {
  const files: Record<string, unknown> = {};
  // The public copy of the code has no evaluator keys; the server then answers "missing_key".
  if (!existsSync(directory)) return files;
  for (const name of readdirSync(directory)) {
    if (name.endsWith(suffix)) files[join(directory, name)] = JSON.parse(readFileSync(join(directory, name), "utf8"));
  }
  return files;
}

export function loadServerContent(root: string = process.cwd()): ServerContent {
  const dataDir = join(root, "data");

  // Material files: data/<role>/*.csv|md, keyed like the "file" paths in role configs.
  const materialTexts = new Map<string, string>();
  for (const roleDir of readdirSync(dataDir, { withFileTypes: true })) {
    if (!roleDir.isDirectory() || roleDir.name === "roles") continue;
    for (const name of readdirSync(join(dataDir, roleDir.name))) {
      if (!/\.(csv|md)$/.test(name)) continue;
      const path = join(dataDir, roleDir.name, name);
      materialTexts.set(relative(root, path).split("\\").join("/"), readFileSync(path, "utf8"));
    }
  }
  // Translations (docs/LOKALIZACE.md): data/i18n/<locale>/<role>/*.csv|md.
  for (const locale of translatedLocales) {
    const localeDir = join(dataDir, "i18n", locale);
    if (!existsSync(localeDir)) continue;
    for (const roleDir of readdirSync(localeDir, { withFileTypes: true })) {
      if (!roleDir.isDirectory() || roleDir.name === "roles" || roleDir.name === "tasks") continue;
      for (const name of readdirSync(join(localeDir, roleDir.name))) {
        if (!/\.(csv|md)$/.test(name)) continue;
        const path = join(localeDir, roleDir.name, name);
        materialTexts.set(relative(root, path).split("\\").join("/"), readFileSync(path, "utf8"));
      }
    }
  }
  const getMaterialText = (file: string) => materialTexts.get(file);

  // Role configs are keyed by their path relative to the root, as error messages show it.
  const configsIn = (directory: string) =>
    Object.fromEntries(
      Object.entries(readJsonFiles(directory, ".json")).map(([path, content]) => [relative(root, path).split("\\").join("/"), content]),
    );
  const keyFiles = readJsonFiles(join(root, "evaluator-data"), ".key.json");

  // Czech first, then every translation with its own task ids ("ro-recruiter-shortlist"):
  // the server serves all languages at once and tells them apart by the id.
  const roles = parseRoles(configsIn(join(dataDir, "roles")), configsIn(join(dataDir, "tasks")), getMaterialText);
  const translatedKeys = new Map<string, Record<string, unknown>>();
  for (const locale of translatedLocales) {
    const localeDir = join(dataDir, "i18n", locale);
    if (!existsSync(localeDir)) continue;
    const translated = parseRoles(configsIn(join(localeDir, "roles")), configsIn(join(localeDir, "tasks")), getMaterialText, locale);
    roles.activeRoles.push(...translated.activeRoles);
    roles.errors.push(...translated.errors);
    translatedKeys.set(locale, readJsonFiles(join(root, "evaluator-data", "i18n", locale), ".key.json"));
  }
  const getEvaluatorKey = (roleId: string) => {
    const locale = taskLocaleOf(roleId);
    if (locale === "cs") return findEvaluatorKey(keyFiles, roleId);
    return findEvaluatorKey(translatedKeys.get(locale) ?? {}, baseTaskId(roleId));
  };
  const challengeKeyFiles = readJsonFiles(join(root, "evaluator-data", "challenges"), ".key.json");
  // Challenges like tasks: Czech first, then every translation with the language in the id.
  const challenges = parseChallenges(readJsonFiles(join(dataDir, "challenges"), ".json"));
  const translatedChallengeKeys = new Map<string, Record<string, unknown>>();
  for (const locale of translatedLocales) {
    const challengeDir = join(dataDir, "i18n", locale, "challenges");
    if (!existsSync(challengeDir)) continue;
    const translated = parseChallenges(readJsonFiles(challengeDir, ".json"), locale);
    challenges.challenges.push(...translated.challenges);
    challenges.errors.push(...translated.errors);
    translatedChallengeKeys.set(locale, readJsonFiles(join(root, "evaluator-data", "i18n", locale, "challenges"), ".key.json"));
  }
  const getChallengeKey = (challengeId: string) => {
    const locale = taskLocaleOf(challengeId);
    if (locale === "cs") return findChallengeKey(challengeKeyFiles, challengeId);
    return findChallengeKey(translatedChallengeKeys.get(locale) ?? {}, baseTaskId(challengeId));
  };

  return {
    roles,
    getMaterialText,
    getEvaluatorKey,
    challenges,
    getChallengeKey,
    customRole: parseCustomRole(JSON.parse(readFileSync(join(dataDir, "custom-task", "role.json"), "utf8"))),
  };
}
