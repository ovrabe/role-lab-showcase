// Short challenges: the map, one challenge, its result and the names of the five skills.

export const challengesCs = {
  skillNames: {
    framing: "Zadání a kontext",
    decomposition: "Rozklad úkolu",
    verification: "Ověřování",
    iteration: "Iterace",
    judgment: "Úsudek a výsledek",
  },
  // What a challenge on each skill trains, in one plain sentence (shown on the challenge screen).
  // Neutral on purpose: it must never hint that the AI's answer holds a mistake or what to look for.
  skillGoals: {
    framing: "zadat AI cíl, souvislosti i omezení, aby nemusela hádat.",
    decomposition: "rozdělit práci na kroky a ke každému napsat, co od AI chceš.",
    verification: "poznat, jestli se na odpověď AI dá spolehnout.",
    iteration: "odpověď AI zlepšit konkrétními opravami.",
    judgment: "rozhodnout se samostatně a rozhodnutí obhájit, ne jen převzít doporučení AI.",
  },
  challengeMap: {
    title: "Krátké výzvy",
    intro: (done: number, total: number) =>
      `Pět minut na jednu dovednost. Hotovo ${done} z ${total}. Výsledky výzev se ukládají jen v tomto prohlížeči a úroveň dovedností v profilu nemění, tu určují celé úkoly.`,
    daily: "Výzva dne",
    notTried: "Nezkoušeno",
    best: (score: number) => `Nejlépe ${score} / 4`,
  },
  challenge: {
    heading: (skill: string, minutes: number) => `Krátká výzva · ${skill} · asi ${minutes} minut`,
    intro: "Přečti si situaci a odpověď AI. Pak splň úkol níže.",
    youWillPractise: "Procvičíš si, jak",
    situation: "Situace",
    aiOutput: "Co vrátila AI",
    task: "Úkol",
    yourAnswer: "Tvoje odpověď",
    placeholder: "Tvoje odpověď…",
    submit: "Odevzdat odpověď",
    unavailable: "Hodnocení výzev běží jen v publikované stránce nebo na webu.",
    tooShort: (chars: number) => `Napiš aspoň ${chars} znaků.`,
    howLong: "Hodnocení obvykle trvá do půl minuty.",
    evaluating: "Hodnotím odpověď, obvykle to trvá do půl minuty…",
    all: "Všechny výzvy",
    interrupted: "Hodnocení se přerušilo.",
    missingKey: "K této výzvě chybí klíč hodnotitele, takže ji teď nejde ohodnotit.",
    unusableReply: "Odpověď hodnotitele nešla použít. Zkus to prosím znovu.",
  },
  challengeResult: {
    heading: "Hodnocení",
    trapStatus: {
      caught: "Zachyceno",
      partial: "Naznačeno, ale nepojmenováno",
      missed: "Nezachyceno",
    },
    hidden: "Co výzva skrývala",
    hiddenIntro: "Tohle měla dobrá odpověď zachytit.",
    tip: "Tip na příště",
    toCheck: "K ověření člověkem",
    notVerbatim: "(citace v odpovědi není doslova)",
    quoted: (text: string) => `„${text}“`,
    // Added by the code (src/challenges/challengeResult.ts).
    flags: {
      quoteNotFound: "Některá citace v odpovědi není doslova.",
      trapNotJudged: (title: string) => `Hodnotitel neuvedl stav záludnosti „${title}“, počítá se jako přehlédnutá.`,
      trapQuoteNotFound: "Citace u některé záludnosti v odpovědi není doslova.",
    },
  },
};

export const challengesEn: typeof challengesCs = {
  skillNames: {
    framing: "Brief and context",
    decomposition: "Breaking down the task",
    verification: "Verification",
    iteration: "Iteration",
    judgment: "Judgement and result",
  },
  skillGoals: {
    framing: "give AI the goal, context and constraints so that it does not have to guess.",
    decomposition: "split the work into steps and say what you want from AI in each one.",
    verification: "tell whether an AI answer can be relied on.",
    iteration: "improve an AI answer with specific corrections.",
    judgment: "decide for yourself and defend the decision, not just take over the AI's recommendation.",
  },
  challengeMap: {
    title: "Short challenges",
    intro: (done: number, total: number) =>
      `Five minutes on one skill. ${done} of ${total} done. Challenge results are saved only in this browser and do not change the skill levels in your profile; those come from full tasks.`,
    daily: "Daily challenge",
    notTried: "Not tried",
    best: (score: number) => `Best ${score} / 4`,
  },
  challenge: {
    heading: (skill: string, minutes: number) => `Short challenge · ${skill} · about ${minutes} minutes`,
    intro: "Read the situation and the AI's answer. Then do the task below.",
    youWillPractise: "You will practise how to",
    situation: "Situation",
    aiOutput: "What AI returned",
    task: "Task",
    yourAnswer: "Your answer",
    placeholder: "Your answer…",
    submit: "Submit answer",
    unavailable: "Challenges are assessed only in the published page or on the web.",
    tooShort: (chars: number) => `Write at least ${chars} characters.`,
    howLong: "The assessment usually takes up to half a minute.",
    evaluating: "Assessing your answer, this usually takes up to half a minute…",
    all: "All challenges",
    interrupted: "The assessment was interrupted.",
    missingKey: "The assessor's key for this challenge is missing, so it cannot be assessed right now.",
    unusableReply: "The assessor's answer could not be used. Please try again.",
  },
  challengeResult: {
    heading: "Assessment",
    trapStatus: {
      caught: "Caught",
      partial: "Hinted at, but not named",
      missed: "Missed",
    },
    hidden: "What the challenge was hiding",
    hiddenIntro: "A good answer should have caught this.",
    tip: "Tip for next time",
    toCheck: "For a person to check",
    notVerbatim: "(quote is not word for word in the answer)",
    quoted: (text: string) => `“${text}”`,
    flags: {
      quoteNotFound: "A quote is not word for word in the answer.",
      trapNotJudged: (title: string) => `The assessor did not give a status for the trap “${title}”, so it counts as missed.`,
      trapQuoteNotFound: "A quote for one of the traps is not word for word in the answer.",
    },
  },
};
