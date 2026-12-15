// Welcome page, home page and what sits in the frame of the home page (theme menu, the
// tabs of the two pages about the project). One file per area, both languages side by side.

export const homeCs = {
  welcome: {
    title: "Zjisti, jak dobře pracuješ s AI.",
    subtitle: "Vyzkoušíš si pracovní úkol s\u00a0AI asistentem a\u00a0uvidíš, co ti jde i\u00a0co zlepšit.",
    ask: "Co v\u00a0práci děláš?",
    showTasks: "Ukázat úkoly",
    start: "Začít",
    orChallenge: "Nebo rovnou",
    challenge: (minutes: number) => `Výzva dne na ${minutes}\u00a0minut`,
    about: "O projektu",
    // The field of each role (src/home/welcomeLabels.ts); an unlisted role keeps its title.
    fields: {
      "project-manager": "Projekty",
      "category-manager": "Nákup",
      marketer: "Marketing",
      recruiter: "Nábor",
      "it-helpdesk": "IT podpora",
      qa: "Testování",
      "ai-tech-lead": "AI a vývoj",
      controller: "Finance",
      "research-associate": "Výzkum",
    } as Record<string, string>,
  },
  home: {
    title: "Práce s AI na úkolu z praxe",
    intro: "Vyzkoušíš si pracovní úkol s\u00a0AI asistentem a\u00a0uvidíš, co ti jde i\u00a0co zlepšit.",
    tour: "Prohlídka na 2 minuty",
    about: "O projektu",
    methodology: "Jak hodnotíme",
    chooseRole: "Vyber si roli",
    noRoles: "Zatím není dostupná žádná role. Autor stránky ji musí zapnout v konfiguraci.",
    // Only a translated page lacks roles; the Czech one has them all, so this never shows.
    otherRolesInCzech: (_count: number) => "",
    configErrors: "Některé role se nepodařilo načíst. Oprav jejich konfiguraci a sestav stránku znovu.",
    // Czech plural: 1 úkol, 2–4 úkoly, 5 and more úkolů.
    taskCount: (count: number) => {
      if (count === 1) return "1 úkol";
      return count >= 2 && count <= 4 ? `${count} úkoly` : `${count} úkolů`;
    },
    daily: {
      label: (minutes: number, score: number | null) =>
        `Výzva dne · asi ${minutes} minut${score === null ? "" : ` · hotovo ${score} / 4`}`,
      all: (count: number) => `Všechny výzvy (${count})`,
    },
    customCard: {
      title: "Vlastní výzva",
      beta: "beta",
      heading: "Úkol na 15 minut podle tvé role a situace",
      noteHere: "Nekalibrovaný, jeden denně. Pracuje jen s vymyšlenými daty.",
      noteOnWeb: "Běží na webové verzi Role Lab, otevře se v nové kartě. Nekalibrovaný, jeden denně.",
    },
    teaser: {
      title: "Můj profil",
      focus: (skill: string) => `Doporučeno trénovat: ${skill}`,
      yourProgress: "Tvůj pokrok",
      badges: (earned: number, total: number) => `Odznaky ${earned} z ${total}`,
    },
    guide: [
      {
        target: "tour",
        title: "Začni prohlídkou",
        text: "Na ukázkovém úkolu uvidíš za 2 minuty celý postup: zadání, rozhovor s AI, odevzdání a hodnocení. Nic se nepočítá.",
      },
      {
        target: "roles",
        title: "Pak si vyber roli",
        text: "Každá role má úkoly podle obtížnosti, od 15 do 45 minut. Úkol řešíš s AI asistentem a na konci uvidíš hodnocení s konkrétními kroky, jak se zlepšit.",
      },
      {
        target: "challenge",
        title: "Na krátkou chvíli",
        text: "Výzva dne procvičí jednu dovednost za 5 minut a hned ji ohodnotí.",
      },
    ],
  },
  theme: {
    title: "Vzhled",
    current: (name: string) => `Vzhled: ${name}`,
    system: "Podle systému",
    light: "Světlý",
    dark: "Tmavý",
  },
  infoTabs: {
    label: "O projektu",
    about: "O projektu",
    methodology: "Jak hodnotíme",
  },
};

export const homeEn: typeof homeCs = {
  welcome: {
    title: "See how well you work with AI.",
    subtitle: "Take on a realistic work task with an AI assistant and find out what you do well and where you can improve.",
    ask: "What do you do at work?",
    showTasks: "Show tasks",
    start: "Start",
    orChallenge: "Or take the",
    challenge: (minutes: number) => `${minutes}-minute daily challenge`,
    about: "About the project",
    fields: {
      "project-manager": "Projects",
      "category-manager": "Purchasing",
      marketer: "Marketing",
      recruiter: "Recruitment",
      "it-helpdesk": "IT support",
      qa: "Testing",
      "ai-tech-lead": "AI and development",
      controller: "Finance",
      "research-associate": "Research",
    },
  },
  home: {
    title: "Working with AI on a real-world task",
    intro: "Take on a realistic work task with an AI assistant and find out what you do well and where you can improve.",
    tour: "2-minute tour",
    about: "About the project",
    methodology: "How we assess",
    chooseRole: "Choose a role",
    noRoles: "No role is available yet. The page's author has to switch one on in the configuration.",
    otherRolesInCzech: (count: number) =>
      count === 1 ? "One more role is available in Czech for now." : `${count} more roles are available in Czech for now.`,
    configErrors: "Some roles could not be loaded. Fix their configuration and build the page again.",
    taskCount: (count: number) => (count === 1 ? "1 task" : `${count} tasks`),
    daily: {
      label: (minutes: number, score: number | null) =>
        `Daily challenge · about ${minutes} minutes${score === null ? "" : ` · done ${score} / 4`}`,
      all: (count: number) => `All challenges (${count})`,
    },
    customCard: {
      title: "Your own challenge",
      beta: "beta",
      heading: "A 15-minute task built around your role and situation",
      noteHere: "Not calibrated, one a day. Works with made-up data only.",
      noteOnWeb: "Runs on the web version of Role Lab and opens in a new tab. Not calibrated, one a day.",
    },
    teaser: {
      title: "My profile",
      focus: (skill: string) => `Recommended to practise: ${skill}`,
      yourProgress: "Your progress",
      badges: (earned: number, total: number) => `Badges ${earned} of ${total}`,
    },
    guide: [
      {
        target: "tour",
        title: "Start with the tour",
        text: "A sample task shows you the whole process in 2 minutes: brief, chat with the AI, submission and assessment. Nothing counts.",
      },
      {
        target: "roles",
        title: "Then choose a role",
        text: "Each role has tasks by difficulty, from 15 to 45 minutes. You work with an AI assistant and finish with an assessment and concrete next steps.",
      },
      {
        target: "challenge",
        title: "If you only have a moment",
        text: "The daily challenge practises one skill in 5 minutes and assesses it straight away.",
      },
    ],
  },
  theme: {
    title: "Appearance",
    current: (name: string) => `Appearance: ${name}`,
    system: "Match system",
    light: "Light",
    dark: "Dark",
  },
  infoTabs: {
    label: "About the project",
    about: "About the project",
    methodology: "How we assess",
  },
};
