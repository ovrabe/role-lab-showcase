// The guided tour (src/screens/TourScreen.tsx). The tour's own content is in data/.

export const tourCs = {
  tour: {
    loadFailed: "Prohlídku se teď nepodařilo načíst. Zkus to prosím později.",
    heading: (title: string) => `Prohlídka · ${title}`,
    restart: "Začít znovu",
    stepsLabel: "Kroky prohlídky",
    stages: ["Zadání", "Rozhovor", "Odevzdání", "Hodnocení"],
    briefHeading: "Zadání",
    startChat: "Začít rozhovor s asistentem",
    prepared: "Připravená zpráva",
    send: "Odeslat",
    toSubmission: "Odevzdat výsledek",
    yourResult: "Tvůj výsledek",
    submitAndAssess: "Odevzdat a ohodnotit",
    forRealTitle: "Teď to zkus naostro",
    forRealText: "Skutečný úkol trvá asi 15 minut a hodnotí ho AI. Denní výzva je kratší, asi na 5 minut.",
    chooseTask: "Vybrat úkol",
    dailyChallenge: "Denní výzva",
    materials: (title: string) => `Podklady: ${title}`,
    howToWork: "V prohlídce nic nepíšeš: posíláš připravené zprávy a sleduješ, co se děje.",
  },
};

export const tourEn: typeof tourCs = {
  tour: {
    loadFailed: "The tour could not be loaded. Please try again later.",
    heading: (title: string) => `Tour · ${title}`,
    restart: "Start again",
    stepsLabel: "Tour steps",
    stages: ["Brief", "Chat", "Submission", "Assessment"],
    briefHeading: "Brief",
    startChat: "Start chatting with the assistant",
    prepared: "Prepared message",
    send: "Send",
    toSubmission: "Submit your result",
    yourResult: "Your result",
    submitAndAssess: "Submit and assess",
    forRealTitle: "Now try it for real",
    forRealText: "A real task takes about 15 minutes and is assessed by AI. The daily challenge is shorter, about 5 minutes.",
    chooseTask: "Choose a task",
    dailyChallenge: "Daily challenge",
    materials: (title: string) => `Materials: ${title}`,
    howToWork: "You do not type anything in the tour: you send prepared messages and watch what happens.",
  },
};
