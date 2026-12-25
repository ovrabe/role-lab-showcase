import type { Messages } from "./cs.js";
import { homeEn } from "./areas/home.js";
import { tourEn } from "./areas/tour.js";
import { challengesEn } from "./areas/challenges.js";
import { profileEn } from "./areas/profile.js";
import { methodologyEn } from "./areas/methodology.js";
import { customTaskEn } from "./areas/customTask.js";
import { makingEn } from "./areas/making.js";

// English texts of the whole app (docs/LOKALIZACE.md, step 4a): British spelling, for an
// international company in the EU. The shape is the Czech one, so a missing text fails the build.

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const en: Messages = {
  ...homeEn,
  ...tourEn,
  ...challengesEn,
  ...profileEn,
  ...methodologyEn,
  ...customTaskEn,
  ...makingEn,

  locale: "en-GB",
  formatAverage: (average: number) => average.toFixed(1),
  outOfFour: (score: number) => `${score} out of 4`,

  common: {
    retry: "Try again",
    cancel: "Cancel",
    close: "Close",
    send: "Send",
    sending: "Sending…",
    loading: "Loading…",
    optional: "(optional)",
    dailyMessageLimit: "Today's message limit is used up. Please try again tomorrow.",
  },

  header: {
    history: "History",
    back: "Back",
    forward: "Forward",
    profile: "My profile",
    help: "Help",
    helpLabel: "Help: how to use this",
    savedNote: "Your unfinished task has been saved",
    language: "Language",
  },

  beta: {
    pill: "Beta",
    explanation:
      "A native speaker has not checked this language version yet. If something sounds unnatural, tell us through “Send feedback” at the bottom of the page.",
  },

  preview: {
    pill: "Preview without AI",
    explanation:
      "The page is running outside claude.ai, or it has no permission to reach Claude. The assistant therefore does not answer and the assessment comes from a sample. Everything else works.",
  },

  footer: {
    newTab: "(opens in a new tab)",
    makingOf: ": how the project was made",
    releaseNotes: ": what's new",
    feedback: "Send feedback",
  },

  feedbackDialog: {
    sentTitle: "Thank you, your message has arrived",
    sentBody: "The author will read it.",
    sentWithContact: " Once your suggestion has been dealt with, you will hear what happened to it.",
    title: "Feedback",
    intro: "What did you like, what did not work, what should change? The author reads your message.",
    message: "Message",
    email: "E-mail (optional)",
    emailHint:
      "Would you like to know what happened to your suggestion? Leave your e-mail. It is used only to reply to this message and is deleted automatically after 90 days.",
    emailPlaceholder: "name@example.com",
    privacy:
      "For 90 days we keep only what you write here, the time you sent it and the screen you sent it from. The text of the message also goes to the author's private list of suggestions on GitHub, where it stays until the author deletes it. Your e-mail does not go there.",
    sendFailed: "The message could not be sent. Please try again.",
  },

  errorBoundary: {
    title: "Something went wrong",
    body: "The page could not be displayed. Your unfinished task stays saved in your browser, and reloading the page will not delete it.",
    persists: "If the error is still there after reloading, please let the page's author know.",
    reload: "Reload the page",
  },

  guide: {
    skip: "Skip",
    next: "Next",
    done: "Got it",
  },

  roleTasks: {
    chooseTask: "Choose a task",
    difficulty: (difficulty: number, name: string) => `Difficulty ${difficulty} · ${name}`,
    difficultyNames: { 1: "Basic", 2: "Intermediate", 3: "Advanced" },
    locked: "locked",
    openAnyway: " In the demo version you can open it anyway.",
    minutes: (minutes: number) => `About ${count(minutes, "minute", "minutes")}`,
    best: (label: string) => `Best: ${label}`,
    lockReason: (gateTitle: string | null, level: number, levelLabel: string | undefined) => {
      const levelText = levelLabel ? `level ${level} (${levelLabel})` : `level ${level}`;
      const gate = gateTitle ? `in the task “${gateTitle}”` : "in a task of difficulty 2";
      return `Unlocks once you reach ${levelText} ${gate}.`;
    },
  },

  status: {
    inProgress: "In progress",
    submitted: "Submitted",
  },

  task: {
    customBadge: "beta · not calibrated",
    restart: "Start again",
    restartQuestion: "Delete all your progress, including the text, and start again?",
    restartConfirm: "Delete and start again",
    restartKeep: "Keep",
    timerOver: (limit: number) => `The recommended ${limit} minutes are up. You can carry on, nothing will be blocked.`,
    timerLeft: (remaining: number, limit: number) => `About ${remaining} min of ${limit} left`,
    tabs: { brief: "Brief", materials: "Materials", assistant: "Assistant", submit: "Submit" },
    tabDone: ", done",
    tabNext: ", suggested next step",
    assistantHeading: "Assistant",
    submissionHeading: "Submission",
    toMaterials: "Look through the materials",
    toAssistant: "Work with the assistant",
    steps: {
      title: "How to go about it",
      labels: {
        brief: "Read the brief",
        materials: "Look through the materials",
        assistant: "Work with the assistant",
        submit: "Submit your result",
      },
      done: " (done)",
      hintWide: "The brief and materials are here on the left, the assistant on the right and the submission below. You can take them in any order.",
      hintPhone: "You will find the steps in the bar at the bottom, from left to right. You can take them in any order and switch between tabs at any time.",
    },
    guide: [
      {
        target: "task-brief",
        title: "Start with the brief and the data",
        text: "The brief describes the situation and what you have to hand in. The data is under Materials. Attach it to the assistant so it can work with it.",
      },
      {
        target: "task-assistant",
        title: "This is where you work with the AI",
        text: "Ask questions, let it calculate and suggest, but check the results. You are assessed on how you work with AI, not just on what you hand in.",
      },
      {
        target: "task-submit",
        title: "Your result goes here, not in the chat",
        text: "When you are done, paste your result here and submit it. After that the task cannot be changed. The assessment takes up to a minute.",
      },
    ],
    brief: {
      situation: "Situation",
      task: "Task",
      deliverable: "What you hand in",
      howToWork: "How to work",
    },
    materials: {
      rows: (rows: number) => count(rows, "row", "rows"),
      attached: "Attached to your next message",
      attach: "Attach to the conversation",
      download: "Download",
      columns: "What the columns mean",
      emptyFile: "The file is empty.",
      table: (caption: string) => `Table: ${caption}`,
    },
    submission: {
      label: "Your result",
      overLimit: (length: string, limit: string, over: string) =>
        `${length} / ${limit} characters, ${over} more than the brief allows. Shorten the text before submitting.`,
      counter: (length: string, limit: string) => `${length} / ${limit} characters`,
      reflection: "Note on your approach",
      notStored:
        "Your browser would not save your progress. You can carry on working, but the text will be lost if you reload the page. To be safe, copy it somewhere else as you go.",
      empty: "Write your result, then you can submit it.",
      tooLong: "The text is longer than the brief allows. Shorten it, then you can submit.",
      confirmLabel: "Submit result",
      confirmQuestion: "You cannot edit the text after submitting. The assessment then starts and usually takes up to a minute. Submit?",
      confirm: "Submit and assess",
      keepEditing: "Keep editing",
      submit: "Submit result",
    },
  },

  events: {
    taskOpened: "Task opened",
    dataAttached: (title: string) => `Material attached: ${title}`,
    materialViewed: (title: string) => `Material viewed: ${title}`,
    materialDownloaded: (title: string) => `Material downloaded: ${title}`,
    submitted: (length: number) => `Submitted (${count(length, "character", "characters")})`,
    submissionSaved: (length: number) => `Submission saved (${count(length, "character", "characters")})`,
  },

  assistant: {
    empty: "The assistant can help you with analysis, calculations or writing. Attach the materials to your message, or paste part of them into it.",
    thinking: "Thinking",
    you: "You:",
    name: "Assistant",
    copy: "Copy",
    previewReply: "The assistant does not answer in the preview without AI. Open the published page in claude.ai, where Claude replies.",
    stoppedNote: "\n\n_(The reply was stopped.)_",
    interruptedNote: "\n\n_(The reply was interrupted.)_",
    truncatedNote: "\n\n_(The reply was shortened because it was too long.)_",
    tooLarge: "The message with the attached materials is too long for the assistant. Shorten it or attach fewer materials.",
    tooLongText:
      "The message is too long, over 20,000 characters. It is better to attach materials with the button, or paste only part of them. Your text is still in the box.",
    droppedTurns: "The conversation is long, so its oldest part is no longer sent to the assistant.",
    allUsed: (max: number) => `All ${max} messages to the assistant are used up. Now just finish and submit your result.`,
    toSubmission: "Go to submission",
    attachments: "Attached materials",
    removeAttachment: (title: string) => `Remove attachment ${title}`,
    inputLabel: "Message to the assistant",
    connecting: "Connecting the assistant…",
    placeholder: "Write a message to the assistant",
    stop: "Stop",
    send: "Send",
    remaining: (remaining: number, max: number) => `${count(remaining, "message", "messages")} left of ${max}`,
  },

  sampleErrors: {
    notGranted: "Calling Claude was not allowed, so the assistant cannot answer at the moment. You can finish the task without it.",
    blocked: "This page is not allowed to call Claude, so the assistant cannot answer. You can finish the task without it.",
    rateLimited: "Claude is busy or a limit has been reached. Try again in a moment.",
    sessionExpired: "Your claude.ai sign-in has expired. Sign in again and reload the page. Your unfinished task stays saved.",
    refused: "Claude declined to answer this message. Try asking in a different way.",
    emptyCompletion: "Claude returned no answer. Try shortening or simplifying your message.",
    unavailable: "The assistant is unavailable right now because the server is not set up yet. You can finish the task without it.",
    aiUnavailable:
      "AI is temporarily unavailable. The author already knows. Please try later; your unfinished task stays saved and the attempt does not count.",
    serviceUnavailable: "Role Lab is having trouble right now. Try again in a few minutes; your unfinished work stays saved.",
    limitPerson: "You have used up today's limit for this part. Try again tomorrow; your unfinished work stays saved.",
    timeout:
      "Claude took too long to answer, so the call was ended. It still counted towards the daily limit. Please try again; your unfinished work stays saved.",
    budgetBusy: "Role Lab is handling a lot of requests at once. Please try again in a minute; your unfinished work stays saved.",
    limitDaily: "Role Lab has reached today's limit for everyone. Try again tomorrow; your unfinished task stays saved.",
    tooLarge: "The message with the attached materials is too long for the assistant. Shorten it or attach fewer materials.",
    invalidJson: "The assessor returned an answer in an unexpected form. Run the assessment again.",
    promptTooLarge: "The record of your work is too long to send. Your unfinished task stays saved. Please let the author know.",
    pageBug: "Something went wrong on the page and the message was not sent. Try again. If that does not help, let the author know.",
    connectionLost: "The connection to Claude was interrupted. What it managed to write stays here. You can try again.",
  },

  evaluation: {
    submitted: "Submitted",
    participantPreview: "Assessment only runs on the page opened in claude.ai. Your work will not be assessed here in the preview.",
    previewIntro:
      "Assessment does not run in the preview without AI, so your work will not be assessed. You can see what an assessment looks like using a sample from another, made-up person.",
    running: "Assessing. This usually takes up to a minute.",
    dontClose: "You can leave the task: the assessment will finish and the result will be here. Just do not close or reload the page, or the result will be lost.",
    // Web only, after dontClose and restartLosesResult: the server has already counted the evaluation.
    stillCounts: "The assessment will still count towards the daily limit.",
    restartLosesResult: "The assessment is still running and its result will be lost.",
    cancelled: "The assessment was cancelled. Your submitted text is still here and you can run the assessment again.",
    notRun: "The assessment has not run yet, or it was interrupted.",
    evaluate: "Assess",
    progressLabel: "Assessment progress",
    progressSteps: [
      { from: 0, text: "Reading the record of your work and your submission" },
      { from: 8, text: "Comparing your approach with the rubric and with what was in the data" },
      { from: 20, text: "Checking the quotes against the record" },
      { from: 32, text: "Writing the summary and next steps" },
    ],
    tip: "Tip for next time: ",
    missingKey: "The assessor's key for this role is missing. Please let the author know.",
    invalidReply: "The assessor returned an incomplete answer. The attempt does not count; run the assessment again.",
    unreadableResult:
      "The assessment ran, but this version of the page cannot read the result. Reload the page and run the assessment once more. This attempt has already counted towards the daily limit.",
    invalidCounted:
      "The assessor returned an incomplete answer. This time the attempt counted towards the daily limit, because a failed attempt is only given back once a day. If you have any left, run the assessment again.",
    blocked: "Calling Claude is not allowed on this page, so the assessment cannot run. Your submitted text stays saved.",
    flags: {
      missingTrap: (title: string) => `The assessor did not say whether the trap “${title}” was caught.`,
      unverifiedQuotes: (n: number) =>
        n === 1
          ? "One quote was found neither in the record nor in the submission. Check it."
          : `${n} quotes were found neither in the record nor in the submission. Check them.`,
      noEvidence: (name: string) => `The area ${name} has neither a quote nor a “not enough evidence” mark.`,
      onlyAssistant: (score: number, name: string) =>
        `The score of ${score} for ${name} is backed only by the assistant's replies, not by the person's work. Check it.`,
    },
    capReason: (names: string[], score: number, description: string) => `${names.join(" and ")} at level ${score}. ${description}`,
  },

  place: {
    submission: "submission",
    reflection: "note on approach",
    step: (turn: number | string) => `step ${turn}`,
  },

  result: {
    quoted: (quote: string) => `“${quote}”`,
    overallLevel: "Overall level",
    adjustedByReviewer: ", adjusted by a reviewer",
    levelOf: (level: number, total: number) => `Level ${level} of ${total}`,
    ofTotal: (total: number) => `of ${total}`,
    average: (average: string) => `Average of the five areas ${average}`,
    capTitle: "A cap applies.",
    capBody: (levelBeforeCap: number) => `On the average alone, the level would be ${levelBeforeCap}.`,
    aiProposal: (level: number, label: string, average: string) => `The AI proposed level ${level} “${label}” (average ${average}).`,
    reviewHeading: "What a person should check",
    confidence: (level: "low" | "medium" | "high") =>
      `Confidence of the assessment: ${({ low: "low", medium: "medium", high: "high" } as const)[level]}.`,
    nothingToReview: "The assessor did not flag anything in particular.",
    humanDecides: "The assessment was proposed by AI. A person has the final say.",
    dimensionsHeading: "Five areas",
    aiProposed: (score: number) => `AI proposed ${score}. Final score:`,
    changedByReviewer: (aiScore: number, score: number) => `Adjusted by a reviewer: AI proposed ${aiScore}, the reviewer ${score}.`,
    insufficientEvidence: "Not enough evidence for a confident score.",
    scoreLabel: (score: number) => `Score ${score} out of 4`,
    citation: (place: string, quote: string) => `Quote from ${place}: ${quote}. Show it in the record.`,
    unverifiedCitation: ", unverified quote",
    trapsHeading: "What was in the data",
    trapsIntro: "The materials held points that could lead you to a wrong conclusion. Here is what they were.",
    trapStatus: {
      caught: "Caught",
      partial: "Mentioned, but not followed up",
      missed: "Missed",
    },
    whyItMatters: (effect: string) => `Why it matters: ${effect}`,
    growthHeading: "What you do well and what to try next",
    exercise: "Exercise: ",
    tipsHeading: (area: string) => `Cheat sheet: how to prompt AI on ${area}`,
    tipsIntro: "Example wording you can adapt and use next time. Replace the square brackets with your own content.",
    downloadJson: "Download result (JSON)",
    closeReviewer: "Close reviewer mode",
    openReviewer: "Open in reviewer mode",
    recordHeading: "Record of your work",
    recordIntro: "The highlighted places were quoted by the assessor. Click a quote on the left to jump to it here.",
    recordLabels: { user: "You", assistant: "Assistant", event: "Event" },
    recordSubmission: "Submission",
    recordReflection: "Note on approach",
    cites: (labels: string) => ` · cites: ${labels}`,
    why: {
      heading: "Why this score",
      ask: "Why this score?",
      asking: "Asking the assessor…",
      failed: "The explanation failed. Try again.",
      notFound: "· quote not found in the record",
    },
    reviewer: {
      note: "Reviewer's note",
      heading: "Reviewer mode",
      intro: (level: number, label: string, average: string) =>
        `Change the scores for individual areas above. The level is recalculated by the same rules as for AI. The AI's proposal stays saved: level ${level} “${label}”, average ${average}.`,
      reset: "Discard changes and restore the AI's proposal",
    },
    strong: {
      heading: "How a strong attempt handled it",
      intro: "A made-up strong attempt at the same task. Compare it with your own approach.",
      show: "Show the strong attempt",
      none: "There is no strong attempt for this task yet.",
      needsEvaluation: "A strong attempt cannot be shown for an older result. You will see it with your next assessment of this task.",
      loadFailed: "The strong attempt could not be loaded.",
      label: "Strong attempt",
      messages: "Messages to the assistant",
      step: (turn: number) => `Step ${turn}`,
      submission: "Submitted result",
      praised: "What the assessor praised",
    },
    samples: {
      none: (roleTitle: string) => `There is no sample for the role ${roleTitle} yet.`,
      showOne: "Show a sample assessment",
      show: (label: string) => `Sample: ${label}`,
      defaultLabel: "Sample",
      noticeTitle: "A sample, not your work.",
      noticeBody: "The record, submission and assessment belong to a made-up person. Changes in reviewer mode are not saved for a sample.",
    },
    feedback: {
      sentTitle: "Thank you, your answer is saved",
      sentItems: [
        "The author of Role Lab will read it.",
        "If disagreement keeps coming up in the same area, the author adjusts the assessor's rules and tests them again on sample attempts.",
        "Your assessment and skill levels do not change.",
      ],
      question: "Does the assessment match your work?",
      intro:
        "The assessment was proposed by AI and it can be wrong. If you think it missed or misread something, let us know. Your results will not change; your answer helps improve the assessor.",
      ratings: { yes: "Yes", rather_yes: "Mostly yes", rather_no: "Mostly no", no: "No" },
      whichArea: "In which area do you think the assessor got it wrong? (optional)",
      whichAreaHint:
        "Look through the reasoning for the areas above. A good reason to disagree is something in the record of your work that the assessor did not mention.",
      addSomething: "Anything to add? (optional)",
      whatMissed: "What did the assessor miss or judge wrongly? (optional)",
      placeholder: "For example: step 12 checks the data, and the assessor did not mention it.",
      privacy: "Only your answer and the scores are saved, not the record of your work.",
      sendFailed: "The answer could not be sent. Please try again.",
    },
    progress: {
      heading: "What has changed",
      first: "This is your first assessment. From your next attempt on, you will see here how your skills have moved.",
      unchanged: "Your skill levels are the same as last time.",
      up: "(improvement)",
      down: "(decline)",
      newBadge: (title: string) => `New badge: ${title}`,
    },
    card: {
      button: "Download your result card",
      failed: "The card could not be created.",
      tagline: "Role Lab · working with AI on a real-world task",
      strengths: "What you do well",
      nextSteps: "Try next time",
    },
  },

  files: {
    copied: "Copied",
    copyFailed: "Copying failed",
    downloadCancelled: "The download was cancelled.",
    fallback: "Downloading is not available here. Select the text below and copy it.",
    downloadPending: "A download is already waiting for confirmation. Finish it, then try again.",
    imagesUnavailable: "Downloading images is not available here.",
  },
};
