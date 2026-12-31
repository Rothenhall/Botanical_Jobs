# Onboarding

Six short steps from a résumé to a working agent.

**Address:** `/welcome`  
**Built:** not yet

## What it shows

| Part | Call |
|---|---|
| Has it been done? | `getProfile`, `onboardedAt` |

## What people can do

| Action | Call |
|---|---|
| 1 Résumé | `uploadDocument`, then `getSource` until it is read |
| 2 Your details | `listFacts`, `updateFact`, `addFact`, `deleteFact` |
| 3 Common questions | `addFact` |
| 4 What to look for | `saveProfile` |
| 5 Résumé formats | The same as the Résumé formats page |
| 6 Your rules | `saveProfile`, then `completeOnboarding` |

## States to build

- Welcome
- Reading the résumé, couldn't read it
- Every step empty and filled in
- Loading, failed

## Rules

- Send anyone without `onboardedAt` here first.
- Leaving halfway keeps what was saved.
- Start with **Show me each one first** (`autoSubmit: false`).
- The mock-up lets Continue skip everything. The real app needs a résumé before the last step.
