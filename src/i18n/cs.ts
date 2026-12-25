import { homeCs } from "./areas/home.js";
import { tourCs } from "./areas/tour.js";
import { challengesCs } from "./areas/challenges.js";
import { profileCs } from "./areas/profile.js";
import { methodologyCs } from "./areas/methodology.js";
import { customTaskCs } from "./areas/customTask.js";
import { makingCs } from "./areas/making.js";

// Czech texts of the participant's path: role page, task, assistant, submission, evaluation,
// result and the frame around them (header, footer). Other languages copy this shape
// (docs/LOKALIZACE.md); the type below makes a missing text a build error.
// Texts with a number are functions, because every language says "1 zpráva / 2 zprávy" its own way.
// Texts from data/ (briefs, materials, rubrics, tips) and the badges are not here yet.

export const cs = {
  ...homeCs,
  ...tourCs,
  ...challengesCs,
  ...profileCs,
  ...methodologyCs,
  ...customTaskCs,
  ...makingCs,

  // For numbers and dates (toLocaleString).
  locale: "cs-CZ",
  formatAverage: (average: number) => average.toFixed(1).replace(".", ","),
  outOfFour: (score: number) => `${score} ze 4`,

  common: {
    retry: "Zkusit znovu",
    cancel: "Zrušit",
    close: "Zavřít",
    send: "Odeslat",
    sending: "Odesílám…",
    loading: "Načítám…",
    optional: "(nepovinné)",
    dailyMessageLimit: "Dnešní limit zpráv je vyčerpaný. Zkus to prosím zítra.",
  },

  header: {
    history: "Historie",
    back: "Zpět",
    forward: "Vpřed",
    profile: "Můj profil",
    help: "Nápověda",
    helpLabel: "Nápověda: jak na to",
    savedNote: "Rozpracovaný úkol zůstal uložený",
    language: "Jazyk",
  },

  // Shown only for a language in betaLocales; Czech has it for the shape of the dictionary.
  beta: {
    pill: "Beta",
    explanation:
      "Tuto jazykovou verzi ještě nezkontroloval rodilý mluvčí. Když narazíš na nepřirozenou formulaci, napiš nám přes „Poslat zpětnou vazbu“ v patičce stránky.",
  },

  preview: {
    pill: "Náhled bez AI",
    explanation:
      "Stránka běží mimo claude.ai, nebo v ní není povolený přístup ke Claudovi. Asistent proto neodpovídá a hodnocení se načte z ukázky. Všechno ostatní funguje.",
  },

  footer: {
    newTab: "(otevře se v nové kartě)",
    makingOf: ": jak projekt vznikl",
    releaseNotes: ": co je nového",
    feedback: "Poslat zpětnou vazbu",
  },

  feedbackDialog: {
    sentTitle: "Díky, zpráva dorazila",
    sentBody: "Autor si ji přečte.",
    sentWithContact: " Až se k námětu dostane, dá ti vědět, jak s ním naložil.",
    title: "Zpětná vazba",
    intro: "Co se líbilo, co nefungovalo, co by stálo za změnu? Zprávu si přečte autor.",
    message: "Zpráva",
    email: "E-mail (nepovinné)",
    emailHint:
      "Chceš vědět, jak autor s námětem naložil? Nech e-mail. Použije se jen k odpovědi na tuhle zprávu a za 90 dní se automaticky smaže.",
    emailPlaceholder: "jmeno@example.com",
    privacy:
      "Na 90 dní se uloží jen to, co sem napíšeš, čas odeslání a obrazovka, ze které zprávu posíláš. Text zprávy jde i do soukromého seznamu námětů autora na GitHubu, kde zůstane, dokud ho autor nesmaže. E-mail tam nejde.",
    sendFailed: "Zprávu se nepodařilo odeslat. Zkus to prosím znovu.",
  },

  errorBoundary: {
    title: "Něco se pokazilo",
    body: "Stránku se nepodařilo zobrazit. Rozpracovaný úkol zůstává uložený v tvém prohlížeči, obnovení stránky ho nesmaže.",
    persists: "Když chyba trvá i po obnovení, dej vědět autorovi stránky.",
    reload: "Obnovit stránku",
  },

  // The first-visit guide (src/home/FirstVisitGuide.tsx), shared with the home page.
  guide: {
    skip: "Přeskočit",
    next: "Další",
    done: "Rozumím",
  },

  roleTasks: {
    chooseTask: "Vyber si úkol",
    difficulty: (difficulty: number, name: string) => `Obtížnost ${difficulty} · ${name}`,
    difficultyNames: { 1: "Základní", 2: "Střední", 3: "Pokročilá" } as Record<number, string>,
    locked: "zamčeno",
    openAnyway: " V ukázkové verzi jde otevřít i tak.",
    minutes: (minutes: number) => `Asi ${minutes} minut`,
    best: (label: string) => `Nejlépe: ${label}`,
    // levelLabel: the name of the level, when the role has one.
    lockReason: (gateTitle: string | null, level: number, levelLabel: string | undefined) => {
      const levelText = levelLabel ? `úrovně ${level} (${levelLabel})` : `úrovně ${level}`;
      const gate = gateTitle ? `v úkolu „${gateTitle}“` : "v úkolu obtížnosti 2";
      return `Odemkne se, až ${gate} dosáhneš ${levelText}.`;
    },
  },

  // "Rozpracováno / Odevzdáno" on the task cards.
  status: {
    inProgress: "Rozpracováno",
    submitted: "Odevzdáno",
  },

  task: {
    customBadge: "beta · nekalibrováno",
    restart: "Začít znovu",
    restartQuestion: "Smazat celý průběh včetně textu a začít znovu?",
    restartConfirm: "Smazat a začít znovu",
    restartKeep: "Ponechat",
    timerOver: (limit: number) => `Doporučený čas ${limit} minut uplynul. Můžeš pokračovat, nic se nezablokuje.`,
    timerLeft: (remaining: number, limit: number) => `Zbývá asi ${remaining} min z ${limit}`,
    tabs: { brief: "Zadání", materials: "Podklady", assistant: "Asistent", submit: "Odevzdat" },
    tabDone: ", hotovo",
    tabNext: ", doporučený další krok",
    assistantHeading: "Asistent",
    submissionHeading: "Odevzdání",
    toMaterials: "Prohlédnout podklady",
    toAssistant: "Pracovat s asistentem",
    steps: {
      title: "Jak postupovat",
      labels: {
        brief: "Přečti zadání",
        materials: "Prohlédni podklady",
        assistant: "Pracuj s asistentem",
        submit: "Odevzdej výsledek",
      },
      done: " (hotovo)",
      hintWide: "Zadání a podklady máš tady vlevo, asistenta vpravo, odevzdání dole. Pořadí není povinné.",
      hintPhone: "Kroky najdeš v liště dole, zleva doprava. Pořadí není povinné, mezi záložkami můžeš kdykoli přepínat.",
    },
    // The second step says to check the AI's work, but not that the data hide traps.
    guide: [
      {
        target: "task-brief",
        title: "Nejdřív zadání a data",
        text: "V Zadání je situace a co máš odevzdat. V Podkladech jsou data. Přilož je asistentovi, ať s nimi může počítat.",
      },
      {
        target: "task-assistant",
        title: "Tady pracuješ s AI",
        text: "Ptej se, nech si počítat a navrhovat, ale výsledky ověřuj. Hodnotí se i to, jak s AI pracuješ, nejen co odevzdáš.",
      },
      {
        target: "task-submit",
        title: "Výsledek patří sem, ne do chatu",
        text: "Až budeš mít hotovo, vlož výsledek sem a odevzdej. Pak už úkol nejde měnit. Hodnocení trvá do minuty.",
      },
    ],
    brief: {
      situation: "Situace",
      task: "Úkol",
      deliverable: "Co odevzdáváš",
      howToWork: "Jak pracovat",
    },
    materials: {
      rows: (rows: number) => `${rows} řádků`,
      attached: "Přiloženo k další zprávě",
      attach: "Přiložit do konverzace",
      download: "Stáhnout",
      columns: "Co znamenají sloupce",
      emptyFile: "Soubor je prázdný.",
      table: (caption: string) => `Tabulka: ${caption}`,
    },
    submission: {
      label: "Tvůj výsledek",
      overLimit: (length: string, limit: string, over: string) =>
        `${length} / ${limit} znaků, o ${over} víc, než je limit ze zadání. Před odevzdáním text zkrať.`,
      counter: (length: string, limit: string) => `${length} / ${limit} znaků`,
      reflection: "Komentář k postupu",
      notStored:
        "Prohlížeč nedovolil průběh uložit. Můžeš pracovat dál, ale po obnovení stránky se text ztratí. Pro jistotu si ho průběžně kopíruj jinam.",
      empty: "Napiš svůj výsledek, pak ho můžeš odevzdat.",
      tooLong: "Text je delší než limit ze zadání. Zkrať ho, pak ho můžeš odevzdat.",
      confirmLabel: "Odevzdat výsledek",
      confirmQuestion: "Po odevzdání už text nepůjde upravit. Pak se spustí hodnocení, které obvykle trvá do minuty. Odevzdat?",
      confirm: "Odevzdat a vyhodnotit",
      keepEditing: "Ještě upravit",
      submit: "Odevzdat výsledek",
    },
  },

  // Notes the app writes into the record of the work; the evaluator reads them too.
  events: {
    taskOpened: "Úkol otevřen",
    dataAttached: (title: string) => `Přiložen podklad: ${title}`,
    materialViewed: (title: string) => `Podklad zobrazen: ${title}`,
    materialDownloaded: (title: string) => `Podklad stažen: ${title}`,
    submitted: (length: number) => `Odevzdáno (${length} znaků)`,
    submissionSaved: (length: number) => `Odevzdání uloženo (${length} znaků)`,
  },

  assistant: {
    empty: "Asistent ti pomůže s analýzou, výpočty nebo textem. Podklady mu můžeš přiložit, nebo mu část vložit do zprávy.",
    thinking: "Přemýšlím",
    you: "Ty:",
    name: "Asistent",
    copy: "Kopírovat",
    previewReply: "V náhledu bez AI asistent neodpovídá. Otevři publikovanou stránku v claude.ai, tam odpovídá Claude.",
    // Appended to a stored answer, in Markdown.
    stoppedNote: "\n\n_(Odpověď byla zastavena.)_",
    interruptedNote: "\n\n_(Odpověď se přerušila.)_",
    truncatedNote: "\n\n_(Odpověď byla zkrácena, protože byla příliš dlouhá.)_",
    tooLarge: "Zpráva i s přiloženými podklady je na asistenta příliš dlouhá. Zkrať ji nebo přilož méně podkladů.",
    tooLongText:
      "Zpráva je moc dlouhá, víc než 20 000 znaků. Podklady přilož raději tlačítkem, nebo vlož jen jejich část. Text ti zůstal v poli.",
    droppedTurns: "Konverzace je dlouhá, nejstarší část se asistentovi už neposílá.",
    allUsed: (max: number) => `Všech ${max} zpráv pro asistenta je vyčerpaných. Teď už jen dokonči a odevzdej svůj výsledek.`,
    toSubmission: "Přejít k odevzdání",
    attachments: "Přiložené podklady",
    removeAttachment: (title: string) => `Odebrat přílohu ${title}`,
    inputLabel: "Zpráva pro asistenta",
    connecting: "Připojuji asistenta…",
    placeholder: "Napiš zprávu asistentovi",
    stop: "Zastavit",
    send: "Odeslat",
    // Czech plural: 1 zpráva, 2–4 zprávy, 0 and 5+ zpráv.
    remaining: (remaining: number, max: number) => {
      if (remaining === 1) return `Zbývá 1 zpráva z ${max}`;
      if (remaining >= 2 && remaining <= 4) return `Zbývají ${remaining} zprávy z ${max}`;
      return `Zbývá ${remaining} zpráv z ${max}`;
    },
  },

  // What the person reads for each error code of a Claude call (src/assistant/sampleErrors.ts).
  sampleErrors: {
    notGranted: "Volání Clauda nebylo povoleno, takže asistent teď nemůže odpovídat. Úkol můžeš dokončit i bez něj.",
    blocked: "Tahle stránka nemá povolené volat Clauda, takže asistent nemůže odpovídat. Úkol můžeš dokončit i bez něj.",
    rateLimited: "Claude je teď vytížený nebo je vyčerpaný limit. Zkus to za chvíli.",
    sessionExpired: "Přihlášení do claude.ai vypršelo. Přihlas se znovu a obnov stránku. Rozpracovaný úkol zůstane uložený.",
    refused: "Claude na tuhle zprávu odmítl odpovědět. Zkus ji položit jinak.",
    emptyCompletion: "Claude nevrátil žádnou odpověď. Zkus zprávu zkrátit nebo zjednodušit.",
    unavailable: "Asistent je teď nedostupný, server ještě není nastavený. Úkol můžeš dokončit i bez něj.",
    aiUnavailable:
      "AI je teď dočasně nedostupná. Autor už o tom ví. Zkus to prosím později, rozpracovaný úkol zůstane uložený a pokus se ti nepočítá.",
    serviceUnavailable: "Role Lab má teď potíže. Zkus to prosím za pár minut, rozpracovaná práce zůstane uložená.",
    limitPerson: "Tvůj dnešní limit pro tuhle část je vyčerpaný. Zkus to zítra, rozpracovaná práce zůstane uložená.",
    timeout:
      "Claude odpovídal příliš dlouho, a tak se volání ukončilo. Do denního limitu se ale započítalo. Zkus to prosím znovu, rozpracovaná práce zůstane uložená.",
    budgetBusy: "Role Lab teď zpracovává hodně požadavků najednou. Zkus to prosím za minutu, rozpracovaná práce zůstane uložená.",
    limitDaily: "Role Lab dnes vyčerpal denní limit pro všechny. Zkus to zítra, rozpracovaný úkol zůstane uložený.",
    tooLarge: "Zpráva i s přiloženými podklady je na asistenta příliš dlouhá. Zkrať ji nebo přilož méně podkladů.",
    invalidJson: "Hodnotitel vrátil odpověď v nečekaném tvaru. Zkus hodnocení spustit znovu.",
    promptTooLarge: "Záznam práce je na odeslání příliš dlouhý. Rozpracovaný úkol zůstává uložený. Dej prosím vědět autorovi.",
    pageBug: "Něco se pokazilo na straně stránky, zpráva se neodeslala. Zkus to znovu. Když to nepomůže, dej vědět autorovi.",
    connectionLost: "Spojení s Claudem se přerušilo. Co stihl napsat, zůstává. Můžeš to zkusit znovu.",
  },

  evaluation: {
    submitted: "Odevzdáno",
    participantPreview: "Hodnocení běží jen ve stránce otevřené v claude.ai. Tady v náhledu tvoje práce ohodnocená nebude.",
    previewIntro:
      "V náhledu bez AI hodnocení neběží, tvoje práce proto ohodnocená nebude. Můžeš se podívat, jak hodnocení vypadá, na ukázce jiného, vymyšleného člověka.",
    running: "Hodnotím. Obvykle to trvá do minuty.",
    dontClose: "Z úkolu můžeš odejít, hodnocení doběhne a výsledek najdeš tady. Stránku ale nezavírej ani neobnovuj, jinak se výsledek ztratí.",
    // Web only, after dontClose and restartLosesResult: the server has already counted the evaluation.
    stillCounts: "Do denního limitu se hodnocení přesto započítá.",
    restartLosesResult: "Hodnocení ještě běží a jeho výsledek se ztratí.",
    cancelled: "Hodnocení je zrušené. Odevzdaný text zůstává, hodnocení můžeš spustit znovu.",
    notRun: "Hodnocení zatím neproběhlo nebo bylo přerušeno.",
    evaluate: "Vyhodnotit",
    progressLabel: "Průběh hodnocení",
    // What the evaluator works through while the person waits (EvaluationProgress.tsx), with the second it starts at.
    progressSteps: [
      { from: 0, text: "Čtu záznam práce a odevzdání" },
      { from: 8, text: "Porovnávám postup s rubrikou a s tím, co bylo v datech" },
      { from: 20, text: "Ověřuji citace v záznamu" },
      { from: 32, text: "Píšu shrnutí a kroky na příště" },
    ],
    tip: "Tip na příště: ",
    missingKey: "Pro tuhle roli chybí klíč hodnotitele. Dej vědět autorovi.",
    invalidReply: "Hodnotitel vrátil neúplnou odpověď. Pokus se nepočítá, zkus hodnocení spustit znovu.",
    unreadableResult:
      "Hodnocení proběhlo, ale tahle verze stránky neumí výsledek přečíst. Načti stránku znovu a spusť hodnocení ještě jednou. Tenhle pokus se do denního limitu už započítal.",
    invalidCounted:
      "Hodnotitel vrátil neúplnou odpověď. Tentokrát se pokus započítal do denního limitu, protože nepovedený pokus se vrací jen jednou denně. Jestli ti ještě nějaký zbývá, zkus hodnocení spustit znovu.",
    blocked: "Volání Clauda není pro tuhle stránku povolené, takže hodnocení nemůže proběhnout. Odevzdaný text zůstává uložený.",
    // Flags the code adds for a human to check (src/evaluation/validateEvaluation.ts).
    flags: {
      missingTrap: (title: string) => `Hodnotitel neuvedl, zda byla zachycena záludnost „${title}“.`,
      unverifiedQuotes: (count: number) =>
        count === 1
          ? "Jedna citace se v záznamu ani v odevzdání nenašla. Zkontroluj ji."
          : `${count} citací se v záznamu ani v odevzdání nenašlo. Zkontroluj je.`,
      noEvidence: (name: string) => `Dimenze ${name} nemá citaci ani označení „nedostatek podkladů“.`,
      onlyAssistant: (score: number, name: string) =>
        `Skóre ${score} v oblasti ${name} dokládají jen odpovědi asistenta, ne práce člověka. Zkontroluj ho.`,
    },
    // Why the cap applied (src/evaluation/computeLevel.ts): "Ověřování a Úsudek na úrovni 1. <rule>".
    capReason: (names: string[], score: number, description: string) => `${names.join(" a ")} na úrovni ${score}. ${description}`,
  },

  // Where a quote is from: "krok 3", "odevzdání", "komentář k postupu".
  place: {
    submission: "odevzdání",
    reflection: "komentář k postupu",
    step: (turn: number | string) => `krok ${turn}`,
  },

  result: {
    quoted: (quote: string) => `„${quote}“`,
    overallLevel: "Celková úroveň",
    adjustedByReviewer: ", upravená hodnotitelem",
    levelOf: (level: number, total: number) => `Úroveň ${level} ze ${total}`,
    ofTotal: (total: number) => `ze ${total}`,
    average: (average: string) => `Průměr pěti oblastí ${average}`,
    capTitle: "Platí strop.",
    capBody: (levelBeforeCap: number) => `Podle průměru by vyšla úroveň ${levelBeforeCap}.`,
    aiProposal: (level: number, label: string, average: string) => `Návrh AI byl úroveň ${level} „${label}“ (průměr ${average}).`,
    reviewHeading: "Co má zkontrolovat člověk",
    confidence: (level: "low" | "medium" | "high") =>
      `Jistota hodnocení: ${({ low: "nízká", medium: "střední", high: "vysoká" } as const)[level]}.`,
    nothingToReview: "Hodnotitel nic zvláštního ke kontrole neuvedl.",
    humanDecides: "Hodnocení navrhla AI. Konečné slovo má člověk.",
    dimensionsHeading: "Pět oblastí",
    aiProposed: (score: number) => `AI navrhla ${score}, skóre:`,
    changedByReviewer: (aiScore: number, score: number) => `Upraveno hodnotitelem: AI navrhla ${aiScore}, hodnotitel ${score}.`,
    insufficientEvidence: "Nedostatek podkladů pro jisté hodnocení.",
    scoreLabel: (score: number) => `Skóre ${score} ze 4`,
    citation: (place: string, quote: string) => `Citace z místa ${place}: ${quote}. Ukázat v záznamu.`,
    unverifiedCitation: ", neověřená citace",
    trapsHeading: "Co bylo v datech",
    trapsIntro: "Podklady obsahovaly místa, která svádí k chybnému závěru. Tady je vidět, co v nich bylo.",
    trapStatus: {
      caught: "Zachyceno",
      partial: "Zaznělo, ale dál se s tím nepracovalo",
      missed: "Nezachyceno",
    },
    whyItMatters: (effect: string) => `Proč na tom záleží: ${effect}`,
    growthHeading: "Co ti jde a co zkusit příště",
    exercise: "Cvičení: ",
    tipsHeading: (area: string) => `Tahák: jak zadávat AI v oblasti ${area}`,
    tipsIntro: "Ukázky formulací, které můžeš příště upravit a použít. Hranaté závorky nahraď svým obsahem.",
    downloadJson: "Stáhnout výsledek (JSON)",
    closeReviewer: "Zavřít režim hodnotitele",
    openReviewer: "Otevřít v režimu hodnotitele",
    recordHeading: "Záznam práce",
    recordIntro: "Zvýrazněná místa hodnotitel citoval. Kliknutím na citaci vlevo se sem záznam posune.",
    recordLabels: { user: "Ty", assistant: "Asistent", event: "Událost" },
    recordSubmission: "Odevzdání",
    recordReflection: "Komentář k postupu",
    cites: (labels: string) => ` · cituje: ${labels}`,
    why: {
      heading: "Proč tohle skóre",
      ask: "Proč tohle skóre?",
      asking: "Ptám se hodnotitele…",
      failed: "Vysvětlení se nepodařilo. Zkus to znovu.",
      notFound: "· citace se v záznamu nenašla",
    },
    reviewer: {
      note: "Poznámka hodnotitele",
      heading: "Režim hodnotitele",
      intro: (level: number, label: string, average: string) =>
        `Skóre jednotlivých oblastí změníš výše. Úroveň se přepočítá stejnými pravidly jako u AI. Návrh AI zůstává uložený: úroveň ${level} „${label}“, průměr ${average}.`,
      reset: "Zrušit úpravy a vrátit návrh AI",
    },
    strong: {
      heading: "Jak to řešil silný pokus",
      intro: "Vymyšlený silný pokus o stejný úkol. Porovnej si ho se svým postupem.",
      show: "Ukázat silný pokus",
      none: "Pro tenhle úkol zatím silný pokus není.",
      needsEvaluation: "U staršího výsledku se silný pokus ukázat nedá. Uvidíš ho u dalšího hodnocení tohohle úkolu.",
      loadFailed: "Silný pokus se nepodařilo načíst.",
      label: "Silný pokus",
      messages: "Zprávy asistentovi",
      step: (turn: number) => `Krok ${turn}`,
      submission: "Odevzdaný výsledek",
      praised: "Co na něm hodnotitel ocenil",
    },
    samples: {
      none: (roleTitle: string) => `Pro roli ${roleTitle} zatím není žádná ukázka.`,
      showOne: "Zobrazit ukázkové hodnocení",
      show: (label: string) => `Ukázka: ${label}`,
      defaultLabel: "Ukázka",
      noticeTitle: "Ukázka, ne tvoje práce.",
      noticeBody: "Záznam, odevzdání i hodnocení patří vymyšlenému člověku. Úpravy v režimu hodnotitele se u ukázky neukládají.",
    },
    feedback: {
      sentTitle: "Díky, odpověď je uložená",
      sentItems: [
        "Přečte si ji autor Role Lab.",
        "Když se nesouhlas u stejné oblasti opakuje, upraví pravidla hodnotitele a znovu je vyzkouší na vzorových pokusech.",
        "Tvoje hodnocení ani úrovně dovedností se tím nemění.",
      ],
      question: "Odpovídá hodnocení tvé práci?",
      intro:
        "Hodnocení navrhla AI a může se splést. Když podle tebe něco přehlédla nebo špatně pochopila, dej vědět. Tvoje výsledky se tím nezmění, odpověď slouží ke zlepšení hodnotitele.",
      ratings: { yes: "Ano", rather_yes: "Spíš ano", rather_no: "Spíš ne", no: "Ne" },
      whichArea: "Ve které oblasti se hodnotitel podle tebe spletl? (nepovinné)",
      whichAreaHint:
        "Projdi zdůvodnění u oblastí výš. Dobrý důvod k nesouhlasu je, když v záznamu práce je něco, co hodnotitel nezmínil.",
      addSomething: "Chceš něco dodat? (nepovinné)",
      whatMissed: "Co hodnotitel přehlédl nebo posoudil špatně? (nepovinné)",
      placeholder: "Například: v kroku 12 je ověření dat, které hodnotitel nezmínil.",
      privacy: "Uloží se jen tvoje odpověď a skóre, ne záznam práce.",
      sendFailed: "Odpověď se nepodařilo odeslat. Zkus to prosím znovu.",
    },
    progress: {
      heading: "Co se změnilo",
      first: "Tohle je tvoje první hodnocení. Od příštího pokusu tu uvidíš, jak se tvoje dovednosti posunuly.",
      unchanged: "Úrovně dovedností zůstaly stejné jako minule.",
      up: "(zlepšení)",
      down: "(pokles)",
      newBadge: (title: string) => `Nový odznak: ${title}`,
    },
    card: {
      button: "Stáhnout kartu s výsledkem",
      failed: "Kartu se nepodařilo vytvořit.",
      tagline: "Role Lab · práce s AI na úkolu z praxe",
      strengths: "Co ti jde",
      nextSteps: "Příště zkus",
    },
  },

  files: {
    copied: "Zkopírováno",
    copyFailed: "Kopírování se nepovedlo",
    downloadCancelled: "Stažení bylo zrušeno.",
    fallback: "Stahování tu není dostupné. Označ text níže a zkopíruj si ho.",
    downloadPending: "Jedno stahování už čeká na potvrzení. Dokonči ho, pak to zkus znovu.",
    imagesUnavailable: "Stahování obrázků tu není dostupné.",
  },
};

export type Messages = typeof cs;
