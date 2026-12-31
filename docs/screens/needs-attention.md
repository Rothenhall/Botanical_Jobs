# Needs Attention

One decision at a time: the list on the left, the full problem on the right.

**Address:** `/attention`  
**Built:** not yet

## What it shows

| Part | Call |
|---|---|
| List and details | `listDecisions` |

## What people can do

| Action | Call |
|---|---|
| Answer & continue | `answerDecision` |
| I've done it, and email code | `clearManualStep` |
| Send it | `approveSubmission` |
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
- Other screens link here with `?show=questions`, `?show=steps` (manual steps and approvals) or `?decision=<id>`.
