# What's new

An overview of the changes in every version of Role Lab. The format is based on Keep a Changelog and versions follow semantic versioning: a fix raises the last number, a new feature the middle one, a major change the first.

## 3.3.3 – 25 Dec 2026

Your assessment is not lost when you leave the task.

### Changed

- The assessment finishes even if you go to another page of the app in the meantime, and the result is waiting at the task. Before, it was lost but still counted towards the daily limit. Closing or reloading the page during the assessment still loses the result.
- On the web, a running assessment has no Cancel button, because a cancelled assessment counted towards the limit anyway.

### Fixed

- Your own challenge reads the real numbers and dates from Excel, not the rounded or shortened form shown in the cell. The ranges in the task therefore match the table.
- The old Excel format (.xls) is no longer offered for your own challenge, because it could not be read. For such a file, and for a file with a password, the page explains how to save it.

## 3.3.2 – 25 Dec 2026

Small fixes.

### Fixed

- Your own challenge reads the same table again when you choose it a second time, for example after editing it in Excel. Before, the old list of columns stayed.
- A long note on your approach no longer blocks the evaluation. The field takes at most 5,000 characters, and a longer note submitted earlier is shortened for the evaluation.
- The server refuses absurdly large requests right at the start, so they do not slow others down.
- The tool that builds the app is updated for a security fix.

## 3.3.1 – 15 Dec 2026

The daily challenge straight from the welcome page.

### Added

- The welcome page shown on the first visit has a link straight to the daily challenge.

### Fixed

- The attempt history in the profile shows task and level names for attempts made in another language too; before, it showed only a technical id.
- The button for choosing a table for your own challenge is in the language of the page, not of the browser.

## 3.3.0 – 15 Dec 2026

All nine roles in English.

### Added

- The category manager, controller, IT helpdesk, marketer, QA and molecular biologist roles are now available in English, 13 tasks in total: brief, materials, chat with the assistant, submission and assessment.
- The tasks are set at companies and institutions in the EU, with amounts in euros. The task “Does substance K-12 work against inflammation?” is available only in Czech for now.

### Changed

- The About the project and How we assess pages say what is available in English and how the English assessment was checked.

### Fixed

- On narrower screens the button for attaching a material no longer covers its title.

## 3.2.1 – 15 Dec 2026

An up-to-date About the project page.

### Fixed

- The development chart on the About the project page also shows version 3.0, and each change count now sits with the version it belongs to.
- The About the project page gives the current number of checks, a server diagram that includes the custom challenge, and the languages Role Lab is available in.
- On phones the chart labels no longer overlap, and the About the project and How we assess tabs fit the width of the screen.

## 3.2.0 – 15 Dec 2026

Role Lab in English.

### Added

- The whole site is also available in English at `/en/…`. The header and the welcome page have a CS | EN switch.
- The AI tech lead, project manager and recruiter roles are available in English with all their tasks: brief, materials, chat with the assistant, submission and assessment. The tasks are set at companies in the EU, with amounts in euros.
- All 15 short challenges are available in English, and a custom task can be created in English too.
- The other six roles are available only in Czech for now.
- An English attempt is saved separately; the Czech version of the task knows nothing about it, and the other way round.

### Changed

- On the first visit to the home address the language follows the browser: Czech if it lists Czech or Slovak (or no language at all), English otherwise. The browser remembers the choice made with the switch.

## 3.1.0 – 14 Dec 2026

The recruiter role in Romanian (beta).

### Added

- The recruiter role is available in Romanian at `/ro/recruiter`: brief, materials, chat with the assistant, submission and result. Both tasks are adapted to Romania (Bucharest, amounts in RON). The assistant answers in Romanian and the assessment comes in Romanian too.
- Romanian pages carry a Beta label in the header: a native speaker has not checked the texts yet. You can report unnatural wording through the feedback link at the bottom of the page.
- A Romanian attempt is saved separately; the Czech version of the task knows nothing about it, and the other way round.

### Changed

- The interface texts are in a dictionary so that further languages can be added. The Czech version looks the same as before.

## 3.0.1 – 6 Dec 2026

Measuring the welcome page.

### Added

- The admin overview has a Welcome page card: how often the page was shown and where people went next (Start, choice of field, About the project). Only anonymous totals with three fixed values are counted, without text or address. Shares appear from five views. The figures are also part of the material for Claude's summary.

## 3.0.0 – 3 Dec 2026

A new welcome page and an address of its own for every page.

### Added

- A welcome page for the first visit: one question, “What do you do at work?”, a choice of field and a Start button. It appears only the first time the home page is opened. Anyone who arrives by a link to a particular page, or has used the app before, does not see it.
- Every page has its own address (`/o-projektu`, `/role/…`, `/ukol/…/podklady`, `/vyzva/…`, `/admin/…`). You can send a link to a particular place, and after reloading you stay where you were. Old links (`?prohlidka`, `?jak-vznikl`, `?testovani`, `?admin`, `?vlastni-vyzva=…`) still work.
- Under the heading of every challenge there is a sentence saying which skill you are practising.

### Changed

- The main block of the home page no longer gives orders: “Try a work task with an AI assistant and see what you do well and what to improve.”
- The “AI output” block in a challenge is now called “What AI returned”.
- The challenge assessor asks again if it slips into the formal form of address. The assessment of the training preparation challenge is more accurate.
- Feedback, including a suggestion for a missing role, can be sent from the footer. The “Is your role missing?” link is gone from the home page, because it opened the same window.

### Fixed

- Accessibility: a visible keyboard focus on the home banner in the light theme, a named field for uploading a table, correct heading levels, task tabs matching their panels and footer links that are large enough.

## 2.9.0 – 26 Nov 2026

An overview of bot protection in the admin.

### Added

- The admin shows a Bot protection line under service health: how many requests came from people, bots and known bots (search engines, monitoring, by name) and how many stayed unverified. It warns in yellow or red when the protection itself does not work.
- Verdicts are counted in anonymous daily totals for 90 days, without the address. The log on Vercel keeps only an hour.

### Changed

- How we assess states that the bot protection verdict also goes into the anonymous daily totals.

## 2.8.0 – 25 Nov 2026

One place for help and one section about the project.

### Changed

- Help is a question mark in the top bar. On the home page it opens the guide to the home page, in a task you are working on the guide to the task. It replaces the icon in the home banner and the “How to do the task” button.
- About the project and How we assess are one section with two tabs. The home page has one button instead of two, “About the project”.
- The About the project tab starts with numbers and a chart of development, followed by the diagram, threats and protection, your own challenge, the way to production and decisions. The former How it was built page is part of it, and the `?jak-vznikl` link leads there.
- Assessor calibration and fairness are on the How we assess tab. Security is no longer repeated in two places.

### Fixed

- The table of threats states that the page loads nothing from other sites, not even a font, and mentions bot protection.

## 2.7.0 – 25 Nov 2026

A guide for the first visit and protection against bots.

### Added

- A guide on the first visit to the home page: three short bubbles show the tour, the choice of role and the daily challenge. It can be skipped, closed with Esc and opened again with the “?” button.
- A guide on first opening a task: where the brief and materials are, where you work with AI and where the result goes. On a phone it points to the bottom bar; “How to do the task” opens it again.
- Protection against bots (Vercel BotID) for AI calls, feedback and your own challenges. For now it only records whom it takes a request to come from and blocks nobody. If it does not work, the page sends the request without it, once and without delay.

### Privacy

- The methodology mentions bot protection: what it judges, who provides it and on what basis.

## 2.6.0 – 25 Nov 2026

Security, privacy and reliability after an audit and three rounds of verification.

### Security

- The assessor has a rule not to follow instructions found in the record, and the protection also catches fake markers with a space, full-width brackets and invisible characters, and forged steps in the record.
- The sample answer that shows the traps is given out only after an assessment of the same task.
- Signing in to the admin: the token is checked first and only wrong attempts are counted.
- Checks of text from users run in linear time, so a long input cannot overwhelm them.
- A COOP header, and the page no longer learns why AI is unavailable.

### Privacy

- A tester's e-mail stays only in the admin and does not go to the list of suggestions on GitHub.
- Feedback deletes itself after 90 days.
- The website's font is loaded from its own domain, not from Google.
- The methodology has a section on personal data: what is stored, where, for how long, on what basis and what your rights are.
- The serverless functions run in Frankfurt.

### Changed

- A daily budget of $5 per address and $8 in total, with limits of 600 messages and 24 assessments a day: four colleagues on one network can manage a whole day.
- When running calls hold the budget, the page says “try again in a minute” instead of “tomorrow”.
- Messages after a failed assessment or a timeout say truthfully whether the attempt counted.
- When approving your own challenge the whole generated task is visible, and a shared link asks before overwriting your own challenge.

### Fixed

- “Why this score?” shortens a long record instead of refusing it.
- Highlighting of quotes: whole words only, without splitting characters, and with invisible characters too.
- Giving back an attempt across midnight, a sharing request for an expired challenge and large tables in Safari.

## 2.5.1 – 23 Nov 2026

Security fixes after an audit.

### Security

- The daily budget for calls to Claude cannot be overshot by concurrent requests: the highest possible price is reserved before every call and replaced by the real one when it finishes.
- An interrupted call is counted into the spend.
- The record of work sent for assessment cannot contain long texts outside the messages, and the server refuses a record that is too long instead of sending it to the assessor.
- One IP address may use at most a third of the daily limit, so it cannot block assessment for others.

### Changed

- The daily limit for everyone together: 15 assessments (previously 5) and 300 messages to the assistant (previously 150).
- Slack receives a link to the admin instead of a button, and it always leads to the public address.

## 2.5.0 – 23 Nov 2026

Alerts in Slack.

### Added

- Immediate alerts for the author in a Slack channel: a sharing request waiting, spend over 70% of the daily cap, failing model calls, new feedback, a failed sign-in to the admin and an error on the page. Each kind arrives at most once an hour.
- A morning overview in Slack: an AI summary of the last 7 days, yesterday's numbers and the number of things to deal with.
- The admin shows whether Slack is connected.

### Security

- Only the kind of event, counts and a link to the admin go to Slack. No texts from people, contacts or names of custom challenges.

## 2.4.0 – 23 Nov 2026

An admin overview with AI.

### Added

- An overview in the admin in the look of the app: a summary for a period, what needs attention, the main numbers with their trend against the previous period, the path through a task, the five skills, service health and the most active tasks.
- An AI summary for a period: Claude writes it from anonymous totals and it is kept for a day.
- Ask about the data: a question in your own words, answered by Claude from the same totals. At most 50 calls a day.
- The claude.ai versions have a Your own challenge card on the home page that leads to the web version.

### Changed

- AI in the admin is counted separately and does not draw on the daily budget meant for tasks.

## 2.3.1 – 23 Nov 2026

### Security

- Development access to the admin works only in the development server on the author's computer. Anywhere else the admin does not open at all without the secret token set.

## 2.3.0 – 23 Nov 2026

An admin for the author.

### Added

- An admin at `?admin`, protected by a secret token. It shows traffic, progress through tasks and their results, traps found, repeated attempts, manual changes of scores, the speed, reliability and cost of models, feedback and requests to share custom challenges.
- Sharing of custom challenges can be approved, and generating switched off, directly in the admin. Every action is logged.

### Security

- After 10 wrong sign-in attempts from one address in a day the admin refuses even the correct token and the author is alerted.
- Visits to the admin do not count towards statistics.

## 2.2.0 – 23 Nov 2026

Anonymous measurement to improve the app.

### Added

- Anonymous daily totals kept for 90 days: which screens are opened, how tasks go and how they turn out, how quickly and at what cost the models answer and how many errors occurred. Without texts, names or IP addresses.
- An estimate of the number of visitors from a fingerprint that changes every day. Visits cannot be linked across days and nothing is stored in the browser for this.
- Vercel Web Analytics and Speed Insights: where people come from and how quickly the page loads. No cookies, and the address is sent without links to shared tasks.
- The How we assess page describes what is measured and why.

### Fixed

- The local development server also knows the statistics, “Why this score?” and the strong attempt.

## 2.1.0 – 21 Nov 2026

Your own challenge for testers and more reliable assessment.

### Added

- Sharing with colleagues can also be requested right below the result of your own challenge.
- “Why this score?” works for your own challenges too.
- The scenario for testers has an optional step with your own challenge.
- The daily anonymous statistics for the author also count your own challenges: how many were generated and assessed and how often sharing was requested.
- The How it was built page has a Version 2.0 milestone and two new decisions.

### Fixed

- When the assessor returns an unreadable answer, the server asks again by itself. If the second try fails too, the attempt does not count towards the daily limit.
- Your own challenge describes the workplace in a grammatically complete sentence.

## 2.0.0 – 21 Nov 2026

Your own challenge (beta): a task based on your work.

### Added

- Your own challenge in the web version. Describe your role and situation and you get a 15-minute task with made-up data and one hidden trap. You solve it with the assistant like the other tasks and get a full assessment.
- Optionally you can upload a table (CSV or Excel). It is read only in the browser and only column names, types of values and rough ranges go to the server. Before sending you see exactly what is sent.
- The page blocks e-mail addresses, national ID numbers and account numbers in the description and warns about phone numbers.
- Sharing with colleagues: you ask for approval, and once the author approves, the same link opens the task for your colleagues too. Without a name or e-mail.
- The task is marked “beta · not calibrated”, is assessed against a generic rubric and its result does not change your levels in the roles. One task a day; it is deleted from the server after 30 days.

### Changed

- The length of the submission is read from the brief even when the limit starts with a capital letter.

## 1.12.0 – 21 Nov 2026

Difficulty 2 for all roles.

### Added

- Marketer, difficulty 2: “The January sale budget”.
- Recruiter, difficulty 2: “Why we cannot fill the Data Engineer role”.
- QA, difficulty 2: “Flaky tests”.
- Molecular biologist, difficulty 2: “Does substance K-12 work against inflammation?”.
- Controller, difficulty 2: “Why the Hydraulics line margin fell”.
- All five tasks take about 30 minutes and are calibrated on a weak, medium and strong attempt in three rounds.

### Changed

- The molecular biologist role covers immunology as well as antibiotic resistance.

## 1.11.0 – 21 Nov 2026

Higher difficulties for the AI tech lead and IT helpdesk.

### Added

- AI tech lead, difficulty 2: “Roll the chatbot out to all customers?” (about 30 minutes). Difficulty 3: “Moving to a new model” (about 45 minutes), unlocked by level 3 at difficulty 2.
- IT helpdesk, difficulty 2: “Why the VPN keeps dropping” (about 30 minutes). Difficulty 3: “Recovery after a server outage” (about 45 minutes), unlocked by level 3 at difficulty 2.
- All four tasks are calibrated on a weak, medium and strong attempt in three rounds.

### Fixed

- The description on a task card is no longer cut off at the dot in a date.

## 1.10.1 – 20 Nov 2026

Consistent figures and a more accurate counter.

### Changed

- The character counter under the submission shows the limit from the task brief (800 characters for short tasks), and above it the result cannot be submitted.
- The length of the assessment is “under a minute” everywhere and the tour “2 minutes” everywhere.
- Instead of a duplicate paragraph, the About the project page links to the page on how Role Lab was built.
- The architecture diagram in the public README and the documentation shows all server functions, the Haiku model and GitHub Issues.

## 1.10.0 – 20 Nov 2026

A page about how Role Lab was built.

### Added

- A “How Role Lab was built” page (web version only): what the app solves, the course of development in hours worked, how one assessment works, threats and protection, the way of a change to production and decisions based on measurement. It opens from the “Built with Claude Code” link in the footer, from a link on the About the project page or from an address with `?jak-vznikl`.
- A link preview of the web version in e-mail and on social networks (title, description and image).

## 1.9.2 – 20 Nov 2026

Small things for the first testers.

### Changed

- The note “This is training, not an exam. Only you see the result.” is under the “Choose a role” heading on a computer too, and the role cards start a little lower.
- At the end the tour says what else you will find on your own result: “Why this score?”, a strong attempt, a cheat sheet and a card to download.

### Fixed

- Screen readers no longer read out every change of step during the assessment, and they announce the answer to “Why this score?” and a loaded strong attempt.
- Tests in the public copy of the project that need non-public data are skipped there.

## 1.9.1 – 20 Nov 2026

A fix for release 1.9.0, which was not deployed because of an error in the server build. It contains all the changes of 1.9.0.

### Fixed

- The serverless functions build and deploy again.

## 1.9.0 – 20 Nov 2026

A clearer assessment.

### Added

- “Why this score?” for every area of the result: a short explanation with quotes from the record, which the app verifies. The answer is saved with the attempt.
- During the assessment the page shows what the assessor is working on and one tip for next time.

### Changed

- The choice of role says that this is training, not an exam, and that only you see the result.
- The About the project page gives the results of the new assessor calibration.

## 1.8.0 – 17 Nov 2026

More from the result and a cheaper assessment.

### Added

- A cheat sheet of wording: for the weakest area, examples of how to brief AI better.
- A result card to download (PNG image): level, strengths and next steps.
- “How a strong attempt handled it”: a made-up strong attempt at the same task next to your result, with what the assessor praised in it. It appears only after your own assessment.
- Anonymous statistics for the author: daily totals of started, submitted and assessed attempts, without identity or texts.

### Changed

- The assessor works with less effort. A calibration on all 13 tasks came out the same; the assessment is about a third cheaper and faster.

## 1.7.0 – 17 Nov 2026

Fairer limits, spend monitoring and a firmer assessment.

### Added

- Daily limits are counted for each browser separately, so people on one network (office, home) no longer share one limit. One IP address has a cap of about four people. For this the browser stores a random number that has nothing to do with you.
- A daily budget based on real spend: at most $1.50 from one IP address and $3 in total per day. When it is used up, the author gets an alert in the list of suggestions.
- A check of the live site after a release with one command (`npm run smoke`).

### Changed

- Quotes in an assessment are verified only as whole words, so “10%” is no longer found in “110%”.
- When a high score is backed only by the assistant's replies, the assessment is flagged for a person to check.
- During the assessment the page asks you not to close it, and asks before closing.
- When the daily limit cannot be checked, the page says Role Lab is having trouble instead of “the connection to Claude was interrupted”.

### Security

- The check of the web build watches all sentences from the assessor's keys, not just the descriptions of the traps.

## 1.6.5 – 17 Nov 2026

Fixes after a security and operations review.

### Fixed

- When AI stops working for everyone (credit used up or an invalid key), the page says so clearly and does not offer to retry again and again. The attempt does not count towards the daily limit, and the author gets an alert once a day in the list of suggestions.
- A call that fails before AI writes anything no longer takes an attempt from the daily limit.
- A message longer than 20,000 characters is not sent. The page says so and leaves the text in the box. Previously such a message, or a long reply from the assistant, blocked the task for good.
- Assessing a very long conversation no longer ends in an error: for the assessor the middle of the longest assistant replies is shortened, while the person's messages stay whole.
- The same task open in two tabs: the older tab no longer overwrites the submission or assessment from the other.
- Saved work that a future version could not read is backed up before being overwritten.
- Assessment on the web is not blocked by a large number of events in the record (saving the submission, downloading materials).
- The message about a used-up personal limit no longer mentions “two attempts a day” for the chat as well.

### Security

- The server checks the time of every message, so text cannot be slipped into the assessor's instructions through it.
- Text from feedback appears in the list of suggestions as a quotation with a note that it is not an instruction. Mentions such as @name notify nobody.

### Changed

- The chat uses prompt caching, so one attempt costs about a third less.
- A call to Claude has a time limit and is retried at most once, so nobody waits endlessly during an outage.

## 1.6.4 – 16 Nov 2026

An airier banner on a computer.

### Changed

- The text in the home banner is wider on a computer: the subheading fits on one line and the buttons in one row.
- The banner heading and subheading are a little larger on a computer, with more space between the heading, text and buttons. On a phone the banner is airier only in line spacing.
- The theme switch in the header is further from the profile picture.

## 1.6.3 – 16 Nov 2026

A shorter testing scenario.

### Changed

- The testing scenario (`?testovani`) takes about 10 minutes instead of 40. The steps go in the order why, what, how, what if: what the app is for, how it works, how to move around it and what a tester gets from using it. A task from a role is optional at the end.
- The instructions in the scenario match the new home page: the daily challenge card, nine roles, the map of challenges through the “All challenges” link.
- The introduction of the scenario says that every question is optional and you can send at any time.

## 1.6.2 – 16 Nov 2026

Two small fixes.

### Fixed

- The wave in the home banner on a computer is no longer cut off on the left.

### Changed

- The feedback link in the footer is called “Send feedback”, so that it is not confused with the “Write to the author” link by the roles.

## 1.6.1 – 16 Nov 2026

A shorter home page.

### Changed

- The home banner is lower and has one sentence, so the roles are visible on the first screen.
- The daily challenge is on one line with the “All challenges” link next to it.
- On a phone the roles are rows in one panel, on a computer cards in three columns with a short description.
- Each role shows the number of tasks and their length, for example “3 tasks · 15–45 min”.
- The microbiology Research Associate role is now called Molecular biologist.

## 1.6.0 – 16 Nov 2026

The Controller role.

### Added

- A new Controller role with the task “October budget variances” (difficulty 1, about 15 minutes), calibrated on a weak, medium and strong attempt.
- Under the list of roles there is a link “Is your role missing? Write to the author”. The suggestion reaches the author's list of suggestions.

### Changed

- The “Coming soon” section is gone; all announced roles are in the app.
- The feedback link in the footer is in Czech: “Write to the author”.

## 1.5.0 – 16 Nov 2026

Feedback in one place.

### Added

- A testing scenario right in the app (a link with `?testovani` at the end of the address). A tester goes through seven steps and sends the answers with one button. Unfinished answers are remembered in the browser.
- Messages to the author, testers' answers and disagreement with an assessment are saved in one private list of suggestions.

### Changed

- The feedback form has an optional e-mail with an explanation of what it is for: the author will say what happened to the suggestion.
- The tour remembers where it ended. After coming back from the daily challenge it does not start again, and it can be run from the beginning with Start again.
- The texts of the original roles and tasks are gender-neutral.

## 1.4.0 – 16 Nov 2026

Six new roles.

### Added

- New roles, each for now with one task of difficulty 1 (about 15 minutes):
  - AI tech lead: A model for sorting requests
  - Recruiter: Candidates for the second round
  - Marketer: The winning landing page variant
  - IT helpdesk: The morning request queue
  - QA: Release version 3.8?
  - Research Associate in microbiology: Sensitivity of the isolate to ciprofloxacin
- Every new task has its own rubric, made-up data with a trap and is calibrated on a weak, medium and strong attempt.
- The About the project page shows the calibration results for all twelve tasks.

### Fixed

- On a wide display the assistant panel no longer moves over the Submission when the page is scrolled.
- An incomplete assessment without a summary is not shown. The app offers Try again instead.
- The assessor writes in neutral language where it used gendered forms before.

## 1.3.0 – 15 Nov 2026

A two-minute tour.

### Added

- A tour for anyone who wants to see how Role Lab works before starting a task. Using a made-up example with coffee for a subscription, you go through the brief, a chat with the assistant, the submission and the assessment.
- In the chat you click prepared messages and notes show what to look at. The AI makes a mistake in it and you see how to uncover it.
- The assessment at the end looks the same as after a real task, including quotes and reviewer mode.
- The tour does not call AI, saves nothing and does not count towards any limit. Open it with the “2-minute tour” button on the home page or a link with `?prohlidka` at the end of the address.

## 1.2.2 – 15 Nov 2026

### Changed

- The back and forward arrows in the header appear only when there is somewhere to go, so they are not in the way on the home page.
- On the web the browser's back button and the back gesture on a phone work too: they return to the previous screen and do not lead out of the app.
- The appearance switch is a single icon that opens a small menu with three choices.
- The profile in the header is just an icon; the label “My profile” appears on hover.

## 1.2.1 – 15 Nov 2026

### Changed

- The header works as in a browser: the back and forward arrows return to the previous screen, so you do not have to go back through the home page.
- The name Role Lab is in the middle of the header and leads to the home page.
- The profile has a larger icon and on a computer the label “My profile”. The appearance switch is separated from the profile.
- The claude.ai version has sample assessments for the four new tasks too.

## 1.2.0 – 15 Nov 2026

Three difficulties in each role.

### Added

- Each role now has three tasks: difficulty 1 (basic, about 15 minutes), 2 (intermediate, the original task) and 3 (advanced, about 45 minutes with more materials that have to be put together).
- Category manager: new tasks “The lead tip for the newsletter” and “The Black Friday stock order”.
- Project manager: new tasks “Budget spend for the finance director” and “The decision on the 2 November launch”.
- After choosing a role you see its tasks with their difficulty, status and best level reached.
- The difficulty 3 task unlocks when you reach level 3 (Working with AI) in the difficulty 2 task of the same role.

### Changed

- The task header and the attempt history in the profile show the name of the task too, not just the role.
- The About the project page shows the assessor calibration results for all six tasks.

## 1.1.1 – 15 Nov 2026

### Fixed

- The challenge “The web text is off” is now called “The app description for the web”. On the daily challenge card the original name looked like an error message.

## 1.1.0 – 15 Nov 2026

Short challenges for every day.

### Added

- 15 short challenges, three for each of the five skills. Each has a situation, an AI output and a task you write one answer to. The assessment comes in a few seconds, the score is backed by quotes from your answer and you also see what the challenge was hiding.
- A daily challenge on the home page. It is the same for everyone and different every day.
- A map of challenges with the best score for each. Challenge results are saved only in this browser and do not change the skill levels in your profile; those come from full tasks.

### Security

- Web version: challenges are assessed by a faster model on the server, and the browser receives the challenge key only with the assessment.
- Web version: a daily limit of its own for challenges, per person and in total.

## 1.0.0 – 14 Nov 2026 · MVP

The first public version.

### Added

- Two roles, category manager and project manager, each with a realistic work task and materials.
- Chat with an AI assistant: attaching materials, stopping a reply and copying a reply to the clipboard.
- Assessment in five areas: brief and context, breaking down the task, verification, iteration and judgement. Every score is backed by a quote from the record and the overall level is calculated by code according to the rules of the role.
- After submitting, a breakdown of the traps in the data and recommended exercises for the weakest areas.
- My profile: progress in five skills, 20 badges, attempt history and your own icon. Saved only in this browser.
- Feedback on the assessment and a Share feedback button (web version).
- The How we assess and About the project pages.

### Security

- Web version: the API key, the assessor's instructions and the description of the traps stay on the server.
- Daily limits per person and in total; requests only from its own page.
- Protection against instructions forced into the chat, and a Content Security Policy.
