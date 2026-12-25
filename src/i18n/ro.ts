import type { Messages } from "./cs.js";
import { homeEn } from "./areas/home.js";
import { tourEn } from "./areas/tour.js";
import { challengesEn } from "./areas/challenges.js";
import { profileEn } from "./areas/profile.js";
import { methodologyEn } from "./areas/methodology.js";
import { customTaskEn } from "./areas/customTask.js";
import { makingEn } from "./areas/making.js";

// Romanian texts of the participant's path (docs/LOKALIZACE.md, step 2). Informal "tu",
// and no adjectives or past participles that agree with the person, so the text fits anyone.
// Not reviewed by a native speaker yet: the Romanian version is a beta until it is.

/**
 * Romanian plural: 1 mesaj; 0 and 2–19 (also 102–119 …) mesaje; 20 and more "de mesaje".
 * Returns the number with its noun.
 */
export function romanianCount(count: number, one: string, few: string, many: string): string {
  if (count === 1) return `1 ${one}`;
  const lastTwo = Math.abs(count) % 100;
  if (count === 0 || (lastTwo >= 1 && lastTwo <= 19)) return `${count} ${few}`;
  return `${count} de ${many}`;
}

// The counter gets the numbers already formatted ("2.500"); the plural needs the number itself.
const characters = (formatted: string) => {
  const count = Number(formatted.replace(/\D/g, ""));
  return romanianCount(count, "caracter", "caractere", "caractere").replace(/^\d+/, formatted);
};

export const ro: Messages = {
  // Screens a Romanian page does not have (home, tour, …) stay in English.
  ...homeEn,
  ...tourEn,
  ...challengesEn,
  ...profileEn,
  ...methodologyEn,
  ...customTaskEn,
  ...makingEn,

  locale: "ro-RO",
  formatAverage: (average: number) => average.toFixed(1).replace(".", ","),
  outOfFour: (score: number) => `${score} din 4`,

  common: {
    retry: "Încearcă din nou",
    cancel: "Anulează",
    close: "Închide",
    send: "Trimite",
    sending: "Se trimite…",
    loading: "Se încarcă…",
    optional: "(opțional)",
    dailyMessageLimit: "Limita de mesaje pentru azi s-a terminat. Încearcă din nou mâine.",
  },

  header: {
    history: "Istoric",
    back: "Înapoi",
    forward: "Înainte",
    profile: "Profilul meu",
    help: "Ajutor",
    helpLabel: "Ajutor: cum funcționează",
    savedNote: "Sarcina începută a rămas salvată",
    language: "Limba",
  },

  beta: {
    pill: "Beta",
    explanation:
      "Versiunea în română nu a fost încă verificată de un vorbitor nativ. Dacă observi o formulare nefirească, scrie-ne prin „Trimite feedback” din subsolul paginii.",
  },

  preview: {
    pill: "Previzualizare fără AI",
    explanation:
      "Pagina rulează în afara claude.ai sau nu are acces la Claude. De aceea asistentul nu răspunde, iar evaluarea se încarcă dintr-un exemplu. Restul funcționează.",
  },

  footer: {
    newTab: "(se deschide într-o filă nouă)",
    makingOf: ": cum a apărut proiectul",
    releaseNotes: ": ce e nou",
    feedback: "Trimite feedback",
  },

  feedbackDialog: {
    sentTitle: "Mulțumim, mesajul a ajuns",
    sentBody: "Autorul îl va citi.",
    sentWithContact: " Când ajunge la sugestia ta, îți va spune ce a făcut cu ea.",
    title: "Feedback",
    intro: "Ce ți-a plăcut, ce nu a funcționat, ce ar merita schimbat? Mesajul îl citește autorul.",
    message: "Mesaj",
    email: "E-mail (opțional)",
    emailHint:
      "Vrei să afli ce a făcut autorul cu sugestia ta? Lasă un e-mail. Se folosește doar pentru răspunsul la acest mesaj și se șterge automat după 90 de zile.",
    emailPlaceholder: "nume@example.com",
    privacy:
      "Timp de 90 de zile se păstrează doar ce scrii aici, ora trimiterii și ecranul de pe care trimiți mesajul. Textul mesajului ajunge și în lista privată de sugestii a autorului pe GitHub, unde rămâne până când autorul îl șterge. E-mailul nu ajunge acolo.",
    sendFailed: "Mesajul nu a putut fi trimis. Încearcă din nou.",
  },

  errorBoundary: {
    title: "Ceva nu a funcționat",
    body: "Pagina nu a putut fi afișată. Sarcina începută rămâne salvată în browserul tău, reîncărcarea paginii nu o șterge.",
    persists: "Dacă eroarea rămâne și după reîncărcare, anunță-l pe autorul paginii.",
    reload: "Reîncarcă pagina",
  },

  guide: {
    skip: "Sari peste",
    next: "Mai departe",
    done: "Am înțeles",
  },

  roleTasks: {
    chooseTask: "Alege o sarcină",
    difficulty: (difficulty: number, name: string) => `Dificultate ${difficulty} · ${name}`,
    difficultyNames: { 1: "De bază", 2: "Medie", 3: "Avansată" } as Record<number, string>,
    locked: "blocată",
    openAnyway: " În versiunea demonstrativă se poate deschide oricum.",
    minutes: (minutes: number) => `Aproximativ ${romanianCount(minutes, "minut", "minute", "minute")}`,
    best: (label: string) => `Cel mai bun rezultat: ${label}`,
    lockReason: (gateTitle: string | null, level: number, levelLabel: string | undefined) => {
      const levelText = levelLabel ? `nivelul ${level} (${levelLabel})` : `nivelul ${level}`;
      const gate = gateTitle ? `în sarcina „${gateTitle}”` : "într-o sarcină de dificultate 2";
      return `Se deblochează când atingi ${levelText} ${gate}.`;
    },
  },

  status: {
    inProgress: "În lucru",
    submitted: "Predată",
  },

  task: {
    customBadge: "beta · necalibrat",
    restart: "Ia-o de la capăt",
    restartQuestion: "Ștergi tot ce ai lucrat, inclusiv textul, și o iei de la capăt?",
    restartConfirm: "Șterge și ia-o de la capăt",
    restartKeep: "Păstrează",
    timerOver: (limit: number) =>
      `Timpul recomandat de ${romanianCount(limit, "minut", "minute", "minute")} a trecut. Poți continua, nimic nu se blochează.`,
    timerLeft: (remaining: number, limit: number) => `Mai sunt aproximativ ${remaining} min din ${limit}`,
    tabs: { brief: "Cerința", materials: "Materiale", assistant: "Asistent", submit: "Predă" },
    tabDone: ", gata",
    tabNext: ", pasul următor recomandat",
    assistantHeading: "Asistent",
    submissionHeading: "Predare",
    toMaterials: "Vezi materialele",
    toAssistant: "Lucrează cu asistentul",
    steps: {
      title: "Cum să procedezi",
      labels: {
        brief: "Citește cerința",
        materials: "Uită-te prin materiale",
        assistant: "Lucrează cu asistentul",
        submit: "Predă rezultatul",
      },
      done: " (gata)",
      hintWide: "Cerința și materialele sunt aici în stânga, asistentul în dreapta, predarea jos. Ordinea nu este obligatorie.",
      hintPhone: "Pașii sunt în bara de jos, de la stânga la dreapta. Ordinea nu este obligatorie, poți trece oricând de la o filă la alta.",
    },
    guide: [
      {
        target: "task-brief",
        title: "Întâi cerința și datele",
        text: "În Cerință găsești situația și ce ai de predat. În Materiale sunt datele. Atașează-le pentru asistent, ca să poată calcula cu ele.",
      },
      {
        target: "task-assistant",
        title: "Aici lucrezi cu AI",
        text: "Întreabă, cere calcule și propuneri, dar verifică rezultatele. Se evaluează și felul în care lucrezi cu AI, nu doar ce predai.",
      },
      {
        target: "task-submit",
        title: "Rezultatul vine aici, nu în chat",
        text: "Când ai terminat, pune rezultatul aici și predă-l. După aceea sarcina nu se mai poate modifica. Evaluarea durează cel mult un minut.",
      },
    ],
    brief: {
      situation: "Situația",
      task: "Sarcina",
      deliverable: "Ce predai",
      howToWork: "Cum să lucrezi",
    },
    materials: {
      rows: (rows: number) => romanianCount(rows, "rând", "rânduri", "rânduri"),
      attached: "Atașat la mesajul următor",
      attach: "Atașează la conversație",
      download: "Descarcă",
      columns: "Ce înseamnă coloanele",
      emptyFile: "Fișierul este gol.",
      table: (caption: string) => `Tabel: ${caption}`,
    },
    submission: {
      label: "Rezultatul tău",
      overLimit: (length: string, limit: string, over: string) =>
        `${length} / ${characters(limit)}, cu ${over} peste limita din cerință. Scurtează textul înainte de predare.`,
      counter: (length: string, limit: string) => `${length} / ${characters(limit)}`,
      reflection: "Comentariu despre modul de lucru",
      notStored:
        "Browserul nu a permis salvarea. Poți lucra mai departe, dar după reîncărcarea paginii textul se pierde. Copiază-l din când în când în altă parte, ca să fii pe partea sigură.",
      empty: "Scrie rezultatul tău, apoi îl poți preda.",
      tooLong: "Textul depășește limita din cerință. Scurtează-l, apoi îl poți preda.",
      confirmLabel: "Predă rezultatul",
      confirmQuestion: "După predare textul nu se mai poate modifica. Apoi pornește evaluarea, care durează de obicei cel mult un minut. Predai?",
      confirm: "Predă și evaluează",
      keepEditing: "Mai modific",
      submit: "Predă rezultatul",
    },
  },

  events: {
    taskOpened: "Sarcina a fost deschisă",
    dataAttached: (title: string) => `Material atașat: ${title}`,
    materialViewed: (title: string) => `Material afișat: ${title}`,
    materialDownloaded: (title: string) => `Material descărcat: ${title}`,
    submitted: (length: number) => `Predat (${romanianCount(length, "caracter", "caractere", "caractere")})`,
    submissionSaved: (length: number) => `Predare salvată (${romanianCount(length, "caracter", "caractere", "caractere")})`,
  },

  assistant: {
    empty: "Asistentul te ajută cu analiza, calculele sau textul. Îi poți atașa materialele sau poți lipi o parte din ele în mesaj.",
    thinking: "Mă gândesc",
    you: "Tu:",
    name: "Asistent",
    copy: "Copiază",
    previewReply:
      "În previzualizarea fără AI asistentul nu răspunde. Deschide pagina publicată în claude.ai, acolo răspunde Claude.",
    stoppedNote: "\n\n_(Răspunsul a fost oprit.)_",
    interruptedNote: "\n\n_(Răspunsul s-a întrerupt.)_",
    truncatedNote: "\n\n_(Răspunsul a fost scurtat, pentru că era prea lung.)_",
    tooLarge: "Mesajul, împreună cu materialele atașate, este prea lung pentru asistent. Scurtează-l sau atașează mai puține materiale.",
    tooLongText:
      "Mesajul este prea lung, peste 20.000 de caractere. Materialele atașează-le mai bine cu butonul sau lipește doar o parte din ele. Textul a rămas în câmp.",
    droppedTurns: "Conversația este lungă, partea cea mai veche nu se mai trimite asistentului.",
    allUsed: (max: number) =>
      `Toate cele ${romanianCount(max, "mesaj", "mesaje", "mesaje")} pentru asistent s-au terminat. Acum mai rămâne doar să termini și să predai rezultatul.`,
    toSubmission: "Mergi la predare",
    attachments: "Materiale atașate",
    removeAttachment: (title: string) => `Elimină atașamentul ${title}`,
    inputLabel: "Mesaj pentru asistent",
    connecting: "Se conectează asistentul…",
    placeholder: "Scrie un mesaj asistentului",
    stop: "Oprește",
    send: "Trimite",
    remaining: (remaining: number, max: number) =>
      `${remaining === 1 ? "Mai rămâne" : "Mai rămân"} ${romanianCount(remaining, "mesaj", "mesaje", "mesaje")} din ${max}`,
  },

  sampleErrors: {
    notGranted: "Apelul către Claude nu a fost permis, așa că asistentul nu poate răspunde acum. Poți termina sarcina și fără el.",
    blocked: "Această pagină nu are voie să-l apeleze pe Claude, așa că asistentul nu poate răspunde. Poți termina sarcina și fără el.",
    rateLimited: "Claude este acum ocupat sau limita s-a terminat. Încearcă din nou peste puțin timp.",
    sessionExpired: "Sesiunea din claude.ai a expirat. Conectează-te din nou și reîncarcă pagina. Sarcina începută rămâne salvată.",
    refused: "Claude a refuzat să răspundă la acest mesaj. Încearcă să-l formulezi altfel.",
    emptyCompletion: "Claude nu a dat niciun răspuns. Încearcă să scurtezi sau să simplifici mesajul.",
    unavailable: "Asistentul nu este disponibil acum, serverul nu este încă configurat. Poți termina sarcina și fără el.",
    aiUnavailable:
      "AI-ul nu este disponibil temporar. Autorul știe deja. Încearcă din nou mai târziu, sarcina începută rămâne salvată, iar încercarea nu se pune la socoteală.",
    serviceUnavailable: "Role Lab are acum probleme. Încearcă din nou peste câteva minute, lucrul început rămâne salvat.",
    limitPerson: "Limita ta pentru azi la această parte s-a terminat. Încearcă mâine, lucrul început rămâne salvat.",
    timeout:
      "Claude a răspuns prea încet, așa că apelul s-a încheiat. Totuși, s-a socotit în limita zilnică. Încearcă din nou, lucrul început rămâne salvat.",
    budgetBusy: "Role Lab procesează acum multe cereri deodată. Încearcă din nou peste un minut, lucrul început rămâne salvat.",
    limitDaily: "Role Lab a atins azi limita zilnică pentru toată lumea. Încearcă mâine, sarcina începută rămâne salvată.",
    tooLarge: "Mesajul, împreună cu materialele atașate, este prea lung pentru asistent. Scurtează-l sau atașează mai puține materiale.",
    invalidJson: "Evaluatorul a dat un răspuns într-o formă neașteptată. Pornește evaluarea din nou.",
    promptTooLarge: "Înregistrarea lucrului este prea lungă pentru a fi trimisă. Sarcina începută rămâne salvată. Anunță-l pe autor.",
    pageBug: "Ceva nu a funcționat în pagină, mesajul nu s-a trimis. Încearcă din nou. Dacă nu ajută, anunță-l pe autor.",
    connectionLost: "Legătura cu Claude s-a întrerupt. Ce a apucat să scrie rămâne. Poți încerca din nou.",
  },

  evaluation: {
    submitted: "Predat",
    participantPreview: "Evaluarea funcționează doar în pagina deschisă în claude.ai. Aici, în previzualizare, lucrul tău nu va fi evaluat.",
    previewIntro:
      "În previzualizarea fără AI evaluarea nu rulează, deci lucrul tău nu va fi evaluat. Poți vedea cum arată o evaluare pe exemplul unei alte persoane, inventate.",
    running: "Evaluez. De obicei durează cel mult un minut.",
    dontClose: "Poți ieși din sarcină: evaluarea continuă, iar rezultatul îl găsești aici. Dar nu închide și nu reîncărca pagina, altfel rezultatul se pierde.",
    // Web only, after dontClose and restartLosesResult: the server has already counted the evaluation.
    stillCounts: "Evaluarea se scade totuși din limita zilnică.",
    restartLosesResult: "Evaluarea este încă în curs, iar rezultatul ei se va pierde.",
    cancelled: "Evaluarea a fost anulată. Textul predat rămâne, iar evaluarea o poți porni din nou.",
    notRun: "Evaluarea nu a rulat încă sau a fost întreruptă.",
    evaluate: "Evaluează",
    progressLabel: "Progresul evaluării",
    progressSteps: [
      { from: 0, text: "Citesc înregistrarea lucrului și predarea" },
      { from: 8, text: "Compar modul de lucru cu grila și cu ce era în date" },
      { from: 20, text: "Verific citatele în înregistrare" },
      { from: 32, text: "Scriu rezumatul și pașii pentru data viitoare" },
    ],
    tip: "Sfat pentru data viitoare: ",
    missingKey: "Pentru acest rol lipsește cheia evaluatorului. Anunță-l pe autor.",
    invalidReply: "Evaluatorul a dat un răspuns incomplet. Încercarea nu se pune la socoteală, pornește evaluarea din nou.",
    unreadableResult:
      "Evaluarea a rulat, dar această versiune a paginii nu poate citi rezultatul. Reîncarcă pagina și pornește evaluarea încă o dată. Această încercare s-a socotit deja în limita zilnică.",
    invalidCounted:
      "Evaluatorul a dat un răspuns incomplet. De data aceasta încercarea s-a socotit în limita zilnică, pentru că o încercare nereușită se returnează doar o dată pe zi. Dacă îți mai rămâne vreuna, pornește evaluarea din nou.",
    blocked: "Apelul către Claude nu este permis pentru această pagină, așa că evaluarea nu poate rula. Textul predat rămâne salvat.",
    flags: {
      missingTrap: (title: string) => `Evaluatorul nu a spus dacă a fost observată capcana „${title}”.`,
      unverifiedQuotes: (count: number) =>
        count === 1
          ? "Un citat nu a fost găsit nici în înregistrare, nici în predare. Verifică-l."
          : `${romanianCount(count, "citat", "citate", "citate")} nu au fost găsite nici în înregistrare, nici în predare. Verifică-le.`,
      noEvidence: (name: string) => `Dimensiunea ${name} nu are nici citat, nici mențiunea „dovezi insuficiente”.`,
      onlyAssistant: (score: number, name: string) =>
        `Scorul ${score} la ${name} se sprijină doar pe răspunsurile asistentului, nu pe lucrul omului. Verifică-l.`,
    },
    capReason: (names: string[], score: number, description: string) => `${names.join(" și ")} la nivelul ${score}. ${description}`,
  },

  place: {
    submission: "predare",
    reflection: "comentariul despre modul de lucru",
    step: (turn: number | string) => `pasul ${turn}`,
  },

  result: {
    quoted: (quote: string) => `„${quote}“`,
    overallLevel: "Nivelul general",
    adjustedByReviewer: ", modificat de evaluator",
    levelOf: (level: number, total: number) => `Nivelul ${level} din ${total}`,
    ofTotal: (total: number) => `din ${total}`,
    average: (average: string) => `Media celor cinci domenii: ${average}`,
    capTitle: "Se aplică plafonul.",
    capBody: (levelBeforeCap: number) => `După medie ar fi rezultat nivelul ${levelBeforeCap}.`,
    aiProposal: (level: number, label: string, average: string) => `Propunerea AI a fost nivelul ${level} „${label}” (media ${average}).`,
    reviewHeading: "Ce trebuie să verifice un om",
    confidence: (level: "low" | "medium" | "high") =>
      `Siguranța evaluării: ${({ low: "scăzută", medium: "medie", high: "ridicată" } as const)[level]}.`,
    nothingToReview: "Evaluatorul nu a indicat nimic special de verificat.",
    humanDecides: "Evaluarea a fost propusă de AI. Ultimul cuvânt îl are un om.",
    dimensionsHeading: "Cinci domenii",
    aiProposed: (score: number) => `AI a propus ${score}, scor:`,
    changedByReviewer: (aiScore: number, score: number) => `Modificat de evaluator: AI a propus ${aiScore}, evaluatorul ${score}.`,
    insufficientEvidence: "Dovezi insuficiente pentru o evaluare sigură.",
    scoreLabel: (score: number) => `Scor ${score} din 4`,
    citation: (place: string, quote: string) => `Citat din ${place}: ${quote}. Arată în înregistrare.`,
    unverifiedCitation: ", citat neverificat",
    trapsHeading: "Ce era în date",
    trapsIntro: "Materialele conțineau locuri care duc la o concluzie greșită. Aici se vede ce era în ele.",
    trapStatus: {
      caught: "Observat",
      partial: "A fost menționat, dar nu s-a lucrat mai departe cu el",
      missed: "Neobservat",
    },
    whyItMatters: (effect: string) => `De ce contează: ${effect}`,
    growthHeading: "Ce îți iese bine și ce să încerci data viitoare",
    exercise: "Exercițiu: ",
    tipsHeading: (area: string) => `Fițuică: cum să formulezi pentru AI în domeniul ${area}`,
    tipsIntro: "Exemple de formulări pe care le poți adapta și folosi data viitoare. Înlocuiește parantezele drepte cu conținutul tău.",
    downloadJson: "Descarcă rezultatul (JSON)",
    closeReviewer: "Închide modul evaluator",
    openReviewer: "Deschide în modul evaluator",
    recordHeading: "Înregistrarea lucrului",
    recordIntro: "Locurile evidențiate au fost citate de evaluator. Dacă dai clic pe un citat din stânga, înregistrarea se derulează până aici.",
    recordLabels: { user: "Tu", assistant: "Asistent", event: "Eveniment" },
    recordSubmission: "Predare",
    recordReflection: "Comentariu despre modul de lucru",
    cites: (labels: string) => ` · citează: ${labels}`,
    why: {
      heading: "De ce acest scor",
      ask: "De ce acest scor?",
      asking: "Îl întreb pe evaluator…",
      failed: "Explicația nu a reușit. Încearcă din nou.",
      notFound: "· citatul nu a fost găsit în înregistrare",
    },
    reviewer: {
      note: "Nota evaluatorului",
      heading: "Modul evaluator",
      intro: (level: number, label: string, average: string) =>
        `Scorurile domeniilor le modifici mai sus. Nivelul se recalculează după aceleași reguli ca la AI. Propunerea AI rămâne salvată: nivelul ${level} „${label}”, media ${average}.`,
      reset: "Anulează modificările și revino la propunerea AI",
    },
    strong: {
      heading: "Cum a rezolvat-o o încercare puternică",
      intro: "O încercare puternică inventată pentru aceeași sarcină. Compar-o cu modul tău de lucru.",
      show: "Arată o încercare puternică",
      none: "Pentru această sarcină nu există încă o încercare puternică.",
      needsEvaluation: "La un rezultat mai vechi încercarea puternică nu se poate afișa. O vei vedea la următoarea evaluare a acestei sarcini.",
      loadFailed: "Încercarea puternică nu a putut fi încărcată.",
      label: "Încercare puternică",
      messages: "Mesaje către asistent",
      step: (turn: number) => `Pasul ${turn}`,
      submission: "Rezultatul predat",
      praised: "Ce a apreciat evaluatorul",
    },
    samples: {
      none: (roleTitle: string) => `Pentru rolul ${roleTitle} nu există încă niciun exemplu.`,
      showOne: "Arată o evaluare de exemplu",
      show: (label: string) => `Exemplu: ${label}`,
      defaultLabel: "Exemplu",
      noticeTitle: "Exemplu, nu lucrul tău.",
      noticeBody:
        "Înregistrarea, predarea și evaluarea aparțin unei persoane inventate. Modificările în modul evaluator nu se salvează la exemplu.",
    },
    feedback: {
      sentTitle: "Mulțumim, răspunsul a fost salvat",
      sentItems: [
        "Îl va citi autorul Role Lab.",
        "Dacă dezacordul la același domeniu se repetă, autorul ajustează regulile evaluatorului și le testează din nou pe încercări de probă.",
        "Evaluarea ta și nivelurile competențelor nu se schimbă din această cauză.",
      ],
      question: "Corespunde evaluarea lucrului tău?",
      intro:
        "Evaluarea a fost propusă de AI și poate greși. Dacă ți se pare că a scăpat ceva sau a înțeles greșit, spune-ne. Rezultatele tale nu se schimbă, răspunsul ajută la îmbunătățirea evaluatorului.",
      ratings: { yes: "Da", rather_yes: "Mai degrabă da", rather_no: "Mai degrabă nu", no: "Nu" },
      whichArea: "În ce domeniu crezi că a greșit evaluatorul? (opțional)",
      whichAreaHint:
        "Uită-te la argumentele de la domeniile de mai sus. Un motiv bun de dezacord este când în înregistrarea lucrului e ceva ce evaluatorul nu a menționat.",
      addSomething: "Vrei să mai adaugi ceva? (opțional)",
      whatMissed: "Ce a scăpat evaluatorul sau ce a judecat greșit? (opțional)",
      placeholder: "De exemplu: la pasul 12 există o verificare a datelor pe care evaluatorul nu a menționat-o.",
      privacy: "Se salvează doar răspunsul tău și scorurile, nu înregistrarea lucrului.",
      sendFailed: "Răspunsul nu a putut fi trimis. Încearcă din nou.",
    },
    progress: {
      heading: "Ce s-a schimbat",
      first: "Aceasta este prima ta evaluare. De la următoarea încercare vei vedea aici cum au evoluat competențele tale.",
      unchanged: "Nivelurile competențelor au rămas aceleași ca data trecută.",
      up: "(progres)",
      down: "(regres)",
      newBadge: (title: string) => `Insignă nouă: ${title}`,
    },
    card: {
      button: "Descarcă fișa cu rezultatul",
      failed: "Fișa nu a putut fi creată.",
      tagline: "Role Lab · lucru cu AI pe o sarcină din practică",
      strengths: "Ce îți iese bine",
      nextSteps: "Data viitoare încearcă",
    },
  },

  files: {
    copied: "Copiat",
    copyFailed: "Copierea nu a reușit",
    downloadCancelled: "Descărcarea a fost anulată.",
    fallback: "Descărcarea nu este disponibilă aici. Selectează textul de mai jos și copiază-l.",
    downloadPending: "O descărcare așteaptă deja confirmarea. Termin-o, apoi încearcă din nou.",
    imagesUnavailable: "Descărcarea imaginilor nu este disponibilă aici.",
  },
};
