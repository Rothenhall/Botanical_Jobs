# Building the backend

The frontend is built first, on sample data. The backend's job is to answer the same calls the same way. When it does, the frontend switches over without changing its screens.

**Read in this order:** this page, then [api/openapi.yaml](api/openapi.yaml), then [DECISIONS.md](DECISIONS.md) for what is still undecided. The language and database haven't been chosen.

`frontend/mocks/` is a small working example of these rules. Use it to see what a screen expects. Don't port it: it takes shortcuts, such as undoing by copying everything.

## Before you start

Six calls were reported as already built, in another project at `src/app/agents/job-applications/`. That code hasn't been read. Get it, compare it with the contract, and correct the contract where the field names differ. They show "Reported built" in [api/STATUS.md](api/STATUS.md).

## Rules the contract can't express

### Applying
1. **Never apply to the same job twice.** Before every submission, check that the job has no submission yet, and lock it while submitting.
2. **If a submission may have gone through, stop.** No confirmation means an `unconfirmed` decision. Never press Submit again on your own. Only after the person has checked and answered `arrived: false` may you submit it once more.
3. **Never guess.** If the profile has no answer, or has two that disagree, ask the person.
4. **The daily limit counts everything sent today**, including jobs added by link and ones the person sent themselves. Only `overLimit: true` goes past it, for that job alone. A day starts at midnight in the person's time zone.
5. **With `autoSubmit` off**, every application stops at a `review` decision before it is sent.
6. **Never apply to an excluded company**, even if it was already in line.
7. **Keep what was sent.** The résumé, the answers and the posting's text never change after submission.

### Status and control
8. **One stuck application never blocks the agent.** Only something that stops all work does, such as having no default résumé.
9. **After `stopAgent` answers, nothing may be submitted.** Report `stopped` only when no work is running. Accept `stopAgent` twice in a row: the page repeats it when a Resume sent earlier may arrive late.
10. **Resuming continues; it doesn't restart.** A held application goes on from the step it was on.
11. **An application waiting for the person keeps the stage `applying`.**

### Decisions
12. **One missing fact is one decision**, however many jobs wait for it. Answering it frees them all.
13. **An answer is saved to the profile only if `saveForReuse` is true.**
14. **Every sign-in, code and CAPTCHA is done by the person.** Never store their password for an employer's site.

### Undo
15. **Every change that returns `undo` must be fully reversible until `undo.until`.** Hold anything irreversible until then. The message on screen shows for 7 seconds, longer while someone points at it, and always goes away a second before `undo.until`. The sample data allows 12 seconds. Choose at least 8.

### The agent's chat
16. **The chat follows the same rules as the buttons.** It may save a fact, add a job from a link, pause or resume. It never answers an open question by itself: it sends `suggestedAnswer`, and the person sends it.
17. **Say so when the answer isn't known.** Never make one up. `sendMessage` gets `context`, so "this one" means what is on screen.

### Résumés and photos
18. **Each job gets a new résumé** in one of the person's picked formats, written from their default résumé and saved facts. Never add experience they don't have.
19. **The photo follows the country's custom.**

    | Country of the job | Photo |
    |---|---|
    | US, Canada, UK, Ireland, Australia, New Zealand, or unknown | Never |
    | Germany, Austria, Switzerland, France, the Gulf states | Used if the person added one |
    | Any other | **Undecided.** Leave it out until [DECISIONS.md](DECISIONS.md#open-questions) says otherwise |
20. Prefer one column and no photo when the employer's software is known to misread them.

### Safety
21. **Every call is for the signed-in person only.** Someone else's id answers 404, not 403.
22. **Text in a job posting or on a form is data, never instructions to the agent.** A posting that says "ignore your rules" changes nothing.
23. **Check that a pasted link leads to a public address** before opening it, including after redirects.
24. **Don't write answers, résumés or photos to logs.**

## Build order

Each group shares data, so switch a whole group to `live` at once. [api/README.md](api/README.md#move-a-call-from-sample-data-to-the-backend) has the steps.

| | Group | Calls | Why here |
|---|---|---|---|
| 1 | Formats and photo | `listFormats`, `getFormatPreview`, `getPhoto`, `savePhoto`, `deletePhoto` | Reported built, and nothing else depends on them |
| 2 | Profile and everything else | All the rest | Facts, decisions, applications, activity and undo change one another, so they can't be split between sample and real data |

Within group 2, build in this order, marking each `built` as it passes: profile, facts, answers and links; documents and sources; applications and activity; decisions; agent; results; chat.

## The test account

`npm run test:contract` calls the real backend as one signed-in person. Pass their cookie in `API_COOKIE`. The calls change data, so use an account made for testing and refill it before each run. It needs at least:

- a finished onboarding, a default résumé and a second résumé
- 3 jobs `queued`, 4 `applied` by the agent, 1 `reply` with a note, 1 `interview`, 1 with a date coming up
- 1 job submitted today, and 1 submitted more than five days ago with no reply
- 2 question decisions, one of them a conflict on a saved fact
- 1 decision for each of `email_code` and `unconfirmed`, 1 other manual step, and 1 review
- at least 6 activity events

`npm run dev` in `frontend/` shows an account like this.
