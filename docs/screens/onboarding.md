# Onboarding

Six short steps from a résumé to a working agent.

**Address:** `/welcome`  
**Built:** yes, in `src/features/onboarding`

## What it shows

| Part | Call |
|---|---|
| Has it been done? | `getProfile`, `onboardedAt` |
| A résumé added earlier | `listDocuments`, `listFacts` |
| The first three jobs that fit | `findFirstMatches`, on the last page |

## What people can do

| Action | Call |
|---|---|
| 1 Résumé | `uploadDocument`, then `getSource` until it is read |
| 2 Your details | `saveProfile` for the name, and `updateFact`, `deleteFact` |
| 3 Common questions | `addFact`, `updateFact` |
| 4 What to look for | `saveProfile` |
| 5 Résumé formats | The same as the Résumé formats page |
| 6 Your rules | `saveProfile` |
| Ready to go | `completeOnboarding`, with the jobs turned down in `skip` |

## States to build

- Welcome
- Reading the résumé, couldn't read it
- Every step empty and filled in
- The first jobs: looking, found, nothing fits, couldn't look
- Loading, failed

## Rules

- Send anyone without `onboardedAt` here first, from any page. Someone who is set up can't open it again.
- The step is in the address, `?step=3`. A step can't be reached before a résumé has been read.
- The agent says one line on each step, and the steps on its side show what was chosen.
- Facts marked `unsure` show **Check this**.
- Suggested pay, places and notice periods follow the person's time zone. They can always write something else.
- The welcome page lists kinds of work, not companies: naming employers would sound as if they had agreed to it.
- Leaving halfway keeps what was saved.
- Start with **Show me each one first** (`autoSubmit: false`).
- The mock-up lets Continue skip everything. The real app needs a résumé before the last step.
