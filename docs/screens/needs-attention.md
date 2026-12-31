# Needs Attention

One decision at a time: the list on the left, the full problem on the right.

**Address:** `/attention`  
**Built:** yes, in `src/features/attention`

## What it shows

| Part | Call |
|---|---|
| List and details | `listDecisions` with `pageSize=100`. One call, because the counts, the time left and "next" need all of them |
| The file for a failed upload, and the résumé to check | `getApplicationResume` |

## What people can do

| Action | Call |
|---|---|
| Answer & continue | `answerDecision` |
| I've done it, email code, and whether an unclear submission arrived | `clearManualStep` |
| Submit it, or submit and stop asking | `approveSubmission` |
| Later | `postponeDecision` |
| Skip | `skipDecision` |
| I applied myself | `markApplicationSubmitted` |

## States to build

- Question: with a draft, with quick replies, with two values that disagree, with a word limit
- Manual step: CAPTCHA, sign-in, email code, failed upload, not confirmed
- Ready to submit
- Closing today or tomorrow
- All caught up
- Loading, failed, already settled (`decision_closed`)

## Rules

- Say how many jobs an answer frees.
- Opening the employer's site doesn't close the decision.
- Keys: J and K move, 1 to 3 pick a quick reply.
- Keep a half-written answer when the person moves away.
- A settled decision leaves at once and the next one takes its place. Undo brings it back, with the answer still written.
- A manual step happens on the employer's own site, in a new tab. The agent's own browser can't be reached from here.
- Narrow screens show no list: the filter stays on top, and the arrows move.
- **Ask the agent** opens the chat. Its answer can be put in the box, and the person still sends it.
- On a touch screen, swiping moves between decisions.
- Other screens link here with `?show=questions`, `?show=steps` (manual steps and approvals) or `?decision=<id>`.
