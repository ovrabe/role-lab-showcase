# Lokalizace: rumunský recruiter, potom angličtina

Schváleno autorem 14. 12. 2026 („Jo, podle plánu“).

## Cíl a pořadí

1. **3.1.0** – rumunská cesta řešitele pro roli recruiter.
2. **3.2.0** – celá aplikace v angličtině s přepínačem jazyka.

(Dřívější zmínka, že angličtina bude 3.1, tím neplatí.)

## Rozhodnuto

- **Rozsah rumunštiny:** jen cesta řešitele u recruitera (vstup, zadání, podklady, chat s asistentem, odevzdání, výsledek). Bez výzev, prohlídky, domovské stránky, profilu a adminu.
- **Trh:** úkoly se adaptují na Rumunsko (Bukurešť, RON, rumunská jména), poměry čísel zůstanou zachované, aby záludnosti fungovaly. Spočítaná fakta v klíčích se přepočítají.
- **Nové složky:** `data/i18n/ro/` a `evaluator-data/i18n/ro/` (souhlas daný). Doplnění jazykového bloku do `docs/PROMPTS.md` (souhlas daný). Stávající české soubory v `data/` a `evaluator-data/` se nemění.
- **Modely pro práci:** Opus na návrh, rumunštinu, klíče, pokyny hodnotitele, kalibraci a revizi; Sonnet na mechanické vytahování textů.
- **Modely v aplikaci** se nemění, jen se ověří kalibrací v rumunštině.
- **Admin zůstává česky.**

## Otevřené

- **Rodilý mluvčí** na revizi (ideálně recruiter, 1–2 h): autor zatím neřekl, jestli někoho má. Bez revize se rumunská verze označí jako beta.

## Kroky

Před každým krokem ukázat autorovi krátký plán, po každém se zastavit.

1. **Základ.** Větev `lokalizace` (nikdy nepushovat `main`, nasazuje produkci). Vlastní typovaný slovník textů pro cestu řešitele, bez nové závislosti. Čeština musí zůstat vizuálně i textově stejná.
2. **Rumunský recruiter.** Obsah (2 úkoly, rubrika role, mikro-cvičení, podklady, 2 klíče; zhruba 3 000 slov), rumunské rozhraní cesty řešitele, adresa `/ro/recruiter`, jazykový blok v pokynech asistenta a hodnotitele, kalibrace (slabý, střední, silný pokus u obou úkolů; stojí jednotky dolarů, před spuštěním říct).
3. **Revize** rodilým mluvčím a vydání 3.1.0 postupem `/rc`.
4. **Angličtina.** Zbytek rozhraní, všech 9 rolí, 15 výzev, přepínač „CS | EN“ v hlavičce (podle jazyka prohlížeče při první návštěvě), adresy `/en/…`. Vydání 3.2.0.

## Na co si dát pozor

- **Pokyny** asistenta a hodnotitele říkají „piš česky“ a mají pravidla o českém rodu. Neupravovat je; přidat blok pro daný jazyk, který platí přednostně (rumunsky: tykání „tu“, neutrální formulace). České chování musí zůstat beze změny.
- **Citace:** `src/evaluation/verifyQuote.ts` porovnává slova. Rumunské ș/ț existují se čárkou i se cedilou a lidé píšou i bez diakritiky; ověřit testem.
- **Kontrola vykání** (`src/challenges/formalAddress.ts`) je jen česká.
- **Načítání dat:** `import.meta.glob` v `src/roles/loadRoles.ts`, `src/materials/materialFiles.ts`, `src/evaluation/evaluatorKeys.ts` nesahá do podsložek `i18n/`, takže nové složky nic nerozbijí; pro jazyk bude potřeba vlastní načítání. Server skládá prompty z vlastního obsahu (`server/content.ts`).
- **Úniky:** rumunské klíče nesmí do webového balíčku ani do veřejné kopie (`scripts/check-web-bundle.mjs`, `scripts/export-public.mjs`, agent `leak-check`).
- **Limity a rozpočet** platí společně pro oba jazyky.

## Testovací prostředí

Před externí revizí (krok 3) nastavit plnohodnotný náhled: proměnné jen pro Preview a jen pro testovací větev – vlastní `ANTHROPIC_API_KEY` s malým stropem, vlastní Upstash databáze (`KV_REST_API_URL`, `KV_REST_API_TOKEN`), vlastní `ADMIN_TOKEN`; bez Slacku, GitHub issues a `CRON_SECRET`. Klíče zadává autor. Revizorovi sdílený odkaz (Deployment Protection).
