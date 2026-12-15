# Role Lab

Člověk řeší realistický pracovní úkol své role s AI asistentem, odevzdá výsledek a druhé volání Clauda ohodnotí podle rubriky, jak s AI pracoval (zadání, úprava výstupu, ověření, finální odevzdání). Každé skóre je doložené citací a člověk ho může upravit.

Vite, React, TypeScript, Tailwind, zod, vitest. Ostrá verze běží na https://role-lab-gamma.vercel.app. Aktuální verze je v `package.json`, historie v `CHANGELOG.md`, seznam rolí v `data/roles/`.

## Plány

Začínej jen na pokyn autora. Když se plán splní nebo změní, uprav tenhle seznam.

1. **Anglické výzvy:** dokalibrovat (zatím zkoušené 2 z 15). Anglické role jsou hotové ve 3.3.0, jen úkol `research-associate-inflammation` zůstal česky, důvod je v `docs/LOKALIZACE.md`.
2. **Lidský etalon:** autor naslepo ohodnotí vzorové pokusy a změří se shoda s hodnotitelem.
3. **Zkouška s lidmi** a revize rumunštiny rodilým mluvčím (do té doby beta).
4. **BotID** zatím jen počítá. Blokovat až po desítkách skutečných návštěvníků.

Vědomě ne: testovací prostředí na Vercelu a velký refaktoring, dokud je provoz malý.

## Pravidla

- **Neprodlužuj rozsah.** Nová role, jazyk nebo funkce jen na výslovné zadání. Nápad navíc řekni, ale nedělej.
- **`main` nasazuje produkci.** Nepushuj ho, dokud autor neřekne „Vydej“. Vydání vždy přes skill `/rc`.
- **Bez souhlasu neměň** `docs/SPEC.md`, `docs/PROMPTS.md`, `data/` ani `evaluator-data/`. Když si odporují, zeptej se.
- **Nic natvrdo** pro jednu roli ani jeden jazyk.
- **Novou závislost** přidej jen se zdůvodněním.
- **Po změně rozložení** zkontroluj mobil (skill `mobile-ui-check`) a světlý i tmavý motiv.

## Dva buildy, dvě sady pravidel

- **claude.ai** (`dist/` pro autora, `dist-resitel/` pro řešitele): jeden soubor HTML, všechno uvnitř. Žádný server, API klíč ani volání `api.anthropic.com`, Clauda volá jen `claude.use("sample")`. Mimo claude.ai musí fungovat náhledový režim.
- **Web** (`dist-web/`, Vercel, funkce v `api/` a `server/`): Clauda volá jen server. Klíč je jen v nastavení Vercelu, nikdy v kódu, v gitu ani v prohlížeči. Pokyny a klíč hodnotitele skládá server.
- Stránka nevolá nic cizího. Výjimka jsou Google Fonts v buildu pro claude.ai a na webu vlastní funkce a měření Vercelu.
- Angličtina (`/en/…`), rumunština (`/ro/recruiter`), admin a vlastní výzva jsou jen na webu.

## Hodnocení

- Asistent nesmí dostat klíč hodnotitele ani vědět o záludnostech. V rozhraní se klíč ukáže až po odevzdání.
- Celkovou úroveň počítá kód podle konfigurace role, ne model.
- Nic veřejného (`CHANGELOG.md`, docs, veřejná kopie, chybové hlášky) nesmí napovědět, co hodnotitel hledá. Changelog vidí v aplikaci každý.

## Texty

- Prostá čeština bez anglicismů, buzzwordů a doslovných překladů z angličtiny. Tykání a rodově neutrálně (ne „vybral jsi“, ne „sám“).
- První věta na stránce nerozkazuje. Žádná ujištění typu „trénink, ne zkouška“ nebo „bez registrace“.
- Texty cesty řešitele jsou ve slovnících `src/i18n/`. Při změně české věty uprav i anglickou a rumunskou, u changelogu i `CHANGELOG.en.md`.
- Kód, názvy a komentáře anglicky. Admin zůstává jen česky.

## Spuštění a testy

| Příkaz | K čemu |
| --- | --- |
| `npm run dev:web:mock` | web lokálně s falešnou AI, zdarma (běžná volba) |
| `npm run dev:web` | web lokálně se skutečnou AI, stojí centy, předem to řekni |
| `npm run dev` | verze pro claude.ai v náhledovém režimu |
| `npm test` | všechny testy |
| `npm run build:web`, `npm run build`, `npm run build:resitel` | tři buildy včetně kontrol úniků |
| `npm run smoke` | kontrola produkce po vydání |

Během práce pouštěj jen dotčené testy (`npx vitest run src/task`). Před commitem všechny a build, kterého se změna týká. Výstup neposílej do `tail` v řetězu s `&&`, skryje chybu. Dev server spouštěj přes `.claude/launch.json`.

## Úsporná práce

- **Model:** Sonnet na texty, mechanické úpravy a běžné opravy. Opus na návrh, hodnotitele a klíče, limity, útratu a těžké chyby. Když se model k úkolu nehodí, řekni to na začátku.
- **Nový velký úkol = nová session** s krátkým zadáním. Rozhodnutí zapiš do `docs/`, ne jen do chatu.
- **Čti cíleně.** Nejdřív hledej, pak otevři jen potřebnou část. `SPEC.md`, `PROMPTS.md` a `PRODUCTION.md` mají kolem 4 000 slov každý, čti z nich jen kapitoly. Nečti `dist*/`, `fixtures/` ani `package-lock.json`.
- **Agenti:** běžně žádný. Po rizikové změně (peníze, limity, přihlášení, pokyny pro AI) jeden cílený na konkrétní commity. Víc než dva jen v `/rc` nebo po souhlasu.
- **Placená AI:** vyvíjej s falešnou. Kalibruj jen změněný úkol (`npm run calibrate -- --task <id>`), celé kolo stojí asi 2 $. Cenu řekni předem.
- **Dvě neúspěšné opravy za sebou:** zastav se a navrhni jinou cestu.

## Kde co je

- `docs/SPEC.md` co stavíme a design, `docs/PROMPTS.md` pokyny pro AI a výpočet úrovně, `docs/ARCHITECTURE.md` schéma
- `docs/PRODUCTION.md` web, bezpečnost, metriky, adresy; `docs/LOKALIZACE.md` jazyky
- `docs/RUNTIME.md` a `docs/claude-runtime/*.d.ts` volání z claude.ai (`.d.ts` mají přednost před tvou pamětí)
- `README.md` jak přidat roli nebo úkol a kroky vydání
- `data/` role, úkoly, výzvy a podklady; `evaluator-data/` klíče; překlady v podsložkách `i18n/`
- `.claude/agents/` kontrolní agenti, `.claude/skills/rc` postup vydání

## Známé pasti

- **Horní lišta na mobilu** překrývala obsah, chybělo odsazení pro bezpečnou zónu. Počítej s `env(safe-area-inset-top)`, i claude.ai jím posílá výšku své hlavičky.
- **Otevřená klávesnice** nechávala z pole s výsledkem jeden řádek. Pole se proto po ťuknutí posune nahoru (`SubmissionPanel.tsx`) a spodní lišta se schová (`src/phoneLayout.css`). Po zásahu ověř, že jsou vidět aspoň 3 řádky.
- **Importy v kódu, který používá server**, musí končit `.js`. Testy to nechytí, jen `npm run build:web`.
- **Graf na O projektu** má místo pro 5 milníků, další shodí celou stránku. Před vydáním ji otevři.
- **Id vlastní výzvy** je klíč ke sdílenému odkazu: nesmí do cesty úkolu, metrik ani logů.
- **Úvodní brána** se ukazuje jen při první návštěvě, vynutí ji `?brana`.

## Jak pracovat s autorem

Není vývojář, rozumí produktu a AI. Piš česky a tykej mu.

- Před větším krokem krátký plán a počkej na „jo“. Jeden ucelený krok naráz.
- Po kroku: co se změnilo, proč takhle a jak si to ověří. Co jsi neověřil, napiš.
- Špatný nápad řekni rovnou a navrhni nejjednodušší řešení.
