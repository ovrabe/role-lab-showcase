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

## Angličtina: rozhodnuto 14. 12. 2026

Rumunština vyšla 14. 12. 2026 jako 3.1.0 (beta, bez revize rodilým mluvčím).

- **Trh:** mezinárodní firma v EU, částky v eurech, bez zákonů konkrétní země. Záludnosti, které stojí na českém zákoně nebo svátcích (např. výpovědní lhůta u recruitera), se přepíšou tak, aby fakt stál v podkladech (např. výpovědní lhůta ze smlouvy kandidáta). Poměry čísel zůstanou.
- **Vydání po částech:** **3.2.0** anglické rozhraní, přepínač „CS | EN“ a první tři role (AI tech lead, projektový manažer, recruiter); **3.3.0** zbylých šest rolí (13 úkolů, `research-associate-inflammation` zůstal jen česky).
- **Bez štítku Beta.**
- **Jen česky zůstane** admin a scénář pro testery (`/testovani`). Přeloží se i O projektu, Jak vznikl, Co je nového a vlastní výzva.
- **Jen webová verze**, stejně jako rumunština. Ukázky pro náhled v claude.ai se nepřekládají, jen silné vzorové pokusy a kalibrační pokusy.

Kroky (každý v nové session, po každém zastávka a commit na větvi `lokalizace`):

- **4a. Rozhraní:** adresy `/en/…` pro všechny obrazovky a přepínač (Opus); zbylé texty do slovníku a anglický slovník (Sonnet). Čeština beze změny.
- **4b. Obsah prvních tří rolí:** role, úkoly, podklady a klíče, přepočítaná fakta, test jako u rumunštiny (Opus).
- **4c. Pokyny pro AI:** anglické jazykové bloky pro asistenta, hodnotitele, vysvětlení skóre, hodnotitele výzev a generátor vlastní výzvy (Opus).
- **4d. Kalibrační a silné pokusy** prvních tří rolí (Sonnet), pak kalibrace přes Batch API (před spuštěním říct cenu).
- **4e. Vydání 3.2.0** postupem `/rc`.
- Pak 3.3.0: zbylé role stejným postupem.
- **Změna 15. 12. 2026 (rozhodnutí autora):** všech 15 výzev se přeložilo už do 3.2.0 (`data/i18n/en/challenges/`, `evaluator-data/i18n/en/challenges/`, ID s předponou `en-` jako u úkolů). Ve 3.3.0 zbývá šest rolí.

## Verze 3.3.0: zbylých šest rolí anglicky (schváleno autorem 15. 12. 2026)

Kroky jdou po sobě, každý v nové session na větvi `lokalizace`. Po každém commit a zastávka, nic se nepushuje.

- **5a. Category manager, controller, IT helpdesk** (8 úkolů): role, úkoly, podklady, klíče, test (Opus).
- **5b. Marketér, QA, molekulární biolog** (6 úkolů): stejně jako 5a (Sonnet).
- **5c. Zkušební pokusy a kalibrace** všech 14 nových anglických úkolů (Sonnet). Stojí asi 5,50 $. Předem ověřit kredit, běží z něj i web.
- **5d. Kontrola klíčů z 5b a vydání** přes `/rc` (Opus). Vydat až po „Vydej“.

Rozhodnuto:

- Britská angličtina, firma v EU, 1 € = 25 Kč. Poměry čísel zůstávají.
- Žádné zákony ani účetní předpisy konkrétní země. Fakt, který řešitel potřebuje, musí stát v podkladech.
- Controller: firma účtuje v eurech a díly nakupuje v dolarech (v češtině koruny a eura).
- Čeština se nemění. Nové soubory v `data/i18n/en/` a `evaluator-data/i18n/en/` jsou schválené.
- Mimo rozsah: kalibrace 15 anglických výzev a rumunština.

### Stav a předání pro krok 5b

Krok 5a je hotový 15. 12. 2026 (role, 8 úkolů, podklady, klíče, testy). Postup pro marketéra, QA a molekulárního biologa:

1. **Soubory:** `data/i18n/en/roles/<role>.json`, `data/i18n/en/tasks/<úkol>.json`, podklady v `data/i18n/en/<role>/` s anglickými názvy, klíče v `evaluator-data/i18n/en/<úkol>.key.json`. Vzorem je controller. ID úkolů, podkladů i záludností zůstávají stejná jako v češtině, i když jsou česká.
2. **Pevné texty:** `howToWork`, `dataNote`, `levels` a `_warning` zkopíruj z hotové role. Limit piš „at most N characters“.
3. **Tabulky převáděj skriptem** z českého CSV, ne ručně. Částky děl 25 a nech centy, kde nevyjdou celá eura. Desetinná čárka se mění na tečku, hodnota s čárkou patří do uvozovek. Fakta v klíči počítej z anglických podkladů.
4. **Místa a jména** neutrální pro EU, bez českých měst. Časové pásmo piš „Central European Time“. Když v podkladech není, jakého rodu člověk je, piš neutrálně.
5. **Zapojení:** `translatedRoleIds.en` v `src/roles/parseRoles.ts`. Čipy na uvítací stránce se přidají samy. Názvy úkolů srovnej s `methodologyEn.calibration.tasks` v `src/i18n/areas/methodology.ts`.
6. **Testy:** do `src/roles/englishContent.test.ts` přidej role a úkoly a změň `untranslatedRoleCount("en")` na 0. Do `calibratedTaskIds` je nepřidávej, dokud nejsou zkušební pokusy (5c). `src/screenUrlEn.test.ts` používá marketéra jako roli bez angličtiny, po jeho přidání bude potřeba jiný příklad.
7. **Nic, co napovídá záludnost,** nepatří do `src/` ani do `docs/`, obojí jde do veřejné kopie. Kontroly čísel v klíčích proto patří do `evaluator-data/i18n/en/keyFacts.test.ts`.
8. **Prohlížeč:** `preview_start` spouští hlavní složku. Server pro worktree: `npm run dev:web:mock -- --port 5186 --strictPort` v jeho složce.

### Stav a předání pro krok 5c

Krok 5b je hotový 15. 12. 2026: role marketér, QA a molekulární biolog, 6 úkolů, podklady a klíče, zapojení v `translatedRoleIds.en` (anglicky je teď všech devět rolí, poznámka „ostatní role česky“ na úvodní stránce zmizela). Kontroly čísel v klíčích jsou v `evaluator-data/i18n/en/keyFacts.test.ts`, společné kontroly rolí v `src/roles/englishContent.test.ts`.

- **Zkušební pokusy** (5c): hotové, viz výsledek níže.

### Výsledek kroku 5c (15. 12. 2026)

13 z 14 anglických úkolů z 5a a 5b má tři zkušební pokusy (`fixtures/en-<úkol>.calibration.json`), stejné pořadí a stavy záludností jako české, a jsou v `calibratedTaskIds`. Kalibrace: 3 kola, Batch API, asi 5,4 $.

- **13 úkolů prošlo** pořadím, záludnostmi i stabilitou. Z jejich silných běhů je 13 náhledů `fixtures/en-<úkol>.preview-strong.json` (skutečné hodnocení z kola 1).
- **`en-research-associate-inflammation` je z angličtiny vyřazený (rozhodnutí autora 15. 12. 2026).** Hodnotitel (Batch API) na něj vracel `stop_reason: "refusal"` s nulovým výstupem, a to 9 ze 9 odpovědí, i po přeformulování zadání („animal model“ místo „mouse model“; přímá volání pak procházela, dávka ne). Česká verze kalibrací prošla. Anglický překlad úkolu, jeho podklady, klíč, zkušební pokusy a kontrola čísel jsou smazané z větve, ale zůstávají v historii gitu (commity `5b3cf11`, `303fc70`, `9c1a68c`). Když se k tomu vrátíš: obnov soubory z těch commitů, vrať úkol do `calibratedTaskIds` a `keyFacts.test.ts`, a ověř kalibraci přímými voláními. Anglicky má molekulární biolog zatím jediný úkol (`research-associate-mic`).

### Stav kroku 5d (15. 12. 2026)

Kontrola před vydáním je hotová.

- Pět zbylých klíčů z 5b odpovídá významem českým. Upravené jsou jen dva odborné výrazy u molekulárního biologa, podmínky ani čísla se nezměnily, nová kalibrace proto není potřeba.
- Stránka O projektu a poznámka pod tabulkou kalibrace uvádějí devět anglických rolí a jeden úkol jen v češtině. Počet hodnocení (186 = 69 z verze 3.2.0 a 117 z kroku 5c) i počet testů jsou aktuální. Citace ve 117 nových hodnoceních se v záznamech našly všechny.
- Kontroly klíčů anglických rolí jsou celé v `evaluator-data/i18n/en/keyFacts.test.ts`. Stejný přesun čeká rumunštinu (`src/roles/romanianContent.test.ts`).
- Verze 3.3.0 je připravená přes `/rc`, vydá se po „Vydej“.

### Co má v 5d zkontrolovat Opus (bez nápověd k záludnostem)

- Klíče šesti úkolů z 5b proti českým klíčům: jestli je význam podmínek zachycení, částečného zachycení a správných odpovědí stejný.
- Odborné termíny u molekulárního biologa (MIC, kategorie EUCAST, název kontrolního kmene) a u QA (flaky test, staging).
- Fakta v klíčích a jejich čísla: kontroluje je `keyFacts.test.ts`, ale smysl vět ne.
- Zaokrouhlení a částky v eurech u marketéra (1 € = 25 Kč).
- Podrobnosti jsou v poznámkách mimo repozitář.

## Na co si dát pozor

- **Pokyny** asistenta a hodnotitele říkají „piš česky“ a mají pravidla o českém rodu. Neupravovat je; přidat blok pro daný jazyk, který platí přednostně (rumunsky: tykání „tu“, neutrální formulace). České chování musí zůstat beze změny.
- **Citace:** `src/evaluation/verifyQuote.ts` porovnává slova. Rumunské ș/ț existují se čárkou i se cedilou a lidé píšou i bez diakritiky; ověřit testem.
- **Kontrola vykání** (`src/challenges/formalAddress.ts`) je jen česká.
- **Načítání dat:** `import.meta.glob` v `src/roles/loadRoles.ts`, `src/materials/materialFiles.ts`, `src/evaluation/evaluatorKeys.ts` nesahá do podsložek `i18n/`, takže nové složky nic nerozbijí; pro jazyk bude potřeba vlastní načítání. Server skládá prompty z vlastního obsahu (`server/content.ts`).
- **Úniky:** rumunské klíče nesmí do webového balíčku ani do veřejné kopie (`scripts/check-web-bundle.mjs`, `scripts/export-public.mjs`, agent `leak-check`).
- **Limity a rozpočet** platí společně pro oba jazyky.

## Testovací prostředí

Před externí revizí (krok 3) nastavit plnohodnotný náhled: proměnné jen pro Preview a jen pro testovací větev – vlastní `ANTHROPIC_API_KEY` s malým stropem, vlastní Upstash databáze (`KV_REST_API_URL`, `KV_REST_API_TOKEN`), vlastní `ADMIN_TOKEN`; bez Slacku, GitHub issues a `CRON_SECRET`. Klíče zadává autor. Revizorovi sdílený odkaz (Deployment Protection).
