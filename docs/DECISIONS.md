# Decisions

What was chosen and why, newest last. To change one, add a new entry that says which it replaces.

| # | Decision | Why |
|---|---|---|
| 1 | One OpenAPI file is the contract. Types, sample data, tests and the status page follow it | The frontend and backend are built at different times. Both need the same thing to build against |
| 2 | Each call's status lives in the contract as `x-status`, and that word is the switch | One place to look and one place to change, so the status page can't be wrong |
| 3 | Sample data answers at the network, using Mock Service Worker | Screens make real calls, so nothing in them changes when the backend arrives |
| 4 | Next.js and TypeScript in `frontend/` | Asked for by the product owner |
| 5 | CSS Modules with shared design values, no component library | The design is custom and already finished in plain CSS |
| 6 | TanStack Query for loading and refreshing data | Status, lists and counts refresh often, and need loading and failed states everywhere |
| 7 | The page asks for the agent's status every few seconds. No live connection yet | Simple, and good enough for one person watching. Revisit if it feels slow |
| 8 | The browser calls `/api/jobs` on the app's own address, and Next.js passes it on | No cross-site setup, and sign-in cookies just work |
| 9 | Undo uses a token on each change, and the backend waits before acting | Sending an application can't be taken back, so undo has to come first |
| 10 | Job sites such as LinkedIn, Indeed and Naukri are left out of the contract | Parked by the product owner. The mock-up still shows them in places |
| 11 | The agent never presses Submit twice after an unclear result | A duplicate application harms the person more than a missed one |
| 12 | Motion, for movement CSS can't do: springs, lists that make room, things that leave | Its spring settings match the approved design's one for one. Everything else stays in CSS |
| 13 | Lists ask the backend for exactly as many rows as fit | The page never scrolls, and no list loads more than it shows |
| 14 | Browser tests run on the demo version, on a desktop and a phone | They check what a person sees, and need no backend |
| 15 | Each application gets a drawn cover, chosen from its id | The backend has no logos. Two covers from the mock-up were left out because they looked like real companies' logos |
| 16 | "Manual steps" on Live Activity counts applications waiting for an OK too | Both are things only the person can do, and new accounts start with every application waiting for an OK |
| 17 | Needs Attention loads every open decision in one call | The counts, the time left and what comes next need the whole list, and it is short |
| 18 | The person can say an unclear submission did not arrive | Before, that job was stuck. Only the person can allow a second try, so rule 11 still holds |
| 19 | Half-written answers are kept in the browser tab, not the backend | They survive moving away and a reload, and need no extra call |
| 20 | Stop is sent again when an earlier command is still on its way | A slow Resume could arrive after Stop and switch the agent back on |
| 21 | Two chart colours differ from the mock-up | The mock-up's grey and green look the same to some people who are colour-blind. The new ones were checked together |
| 22 | An application's details are drawn by the Pipeline's layout, not by their own page | The board keeps its place behind them, and the cover can fly from the card to the panel and back |
| 23 | Everything a chat answer can hold is described in the contract, part by part | Plain text can't carry the tables, bars and cards of the approved design, and parts stay easier to check than formatted text |
| 24 | The chat only suggests an answer to an open question. It never sends one | What goes on a form is the person's word. Rule 16 in the handover says the same |
| 25 | Setup ends with the first three jobs that fit, each of which can be turned down | It is in the approved design, and nothing is sent before the person has seen what the agent would pick |
| 26 | Setup suggests pay, places and notice periods by time zone | The mock-up is written for India only. A guess is only a suggestion, so a wrong one costs nothing |
| 27 | The welcome page shows kinds of work where the mock-up shows company names | Naming employers there would sound as if they had agreed to it |
| 28 | When the page changes, a picture of the old one fades out over the new one | The approved design turns pages this way, and Next.js removes the old page at once |

## Open questions

Each has a working assumption, so nothing is blocked. The product owner decides.

| Question | Assumed for now | What it affects |
|---|---|---|
| Is the code behind the six reported calls kept, or rebuilt? | Kept. Field names are guesses | Formats, photo and `saveProfile` |
| How do people sign in? | With their Botanical account, by a cookie named `session` | Every call. No sign-in screen is planned |
| Is the photo used in countries on neither list, such as India or the Netherlands? | Left out | Résumés, and the note on the formats screen |
| Will `saveFormatPicks` be added to the backend? | Yes | The formats screen |
| Will there be sharper previews, 952 x 1348 px? | Yes, at the same address | The larger preview |
| Where do company logos come from? | Nowhere yet. The mock-up uses drawn covers | Every card |
| How does "Continue manually" reach the agent's own browser session? | It doesn't. The person opens the site themselves | CAPTCHA, sign-in and email-code steps |
