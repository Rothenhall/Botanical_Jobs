# Application details

Everything about one application, including exactly what was sent.

**Address:** `/pipeline/[id]`, a panel beside the board  
**Built:** yes, in `src/features/pipeline/details.tsx`

## What it shows

| Part | Call |
|---|---|
| Panel | `getApplication` |
| Prepare tab | `getPreparation` |
| The résumé that was sent | `getApplicationResume` |

## What people can do

| Action | Call |
|---|---|
| Record a reply, interview, offer or rejection, with a date and note | `updateApplication` |
| Write a follow-up | `getFollowUpDraft` |
| Skip | `skipApplication` |
| I applied myself | `markApplicationSubmitted` |
| Write an answer for an interview | `addAnswer`, `updateAnswer` |

## States to build

- In progress, waiting for you, held by a stop
- Sent with proof, sent by you
- Reply, interview, offer, rejected, skipped, posting closed
- Not found

## Rules

- It is drawn by the Pipeline's layout, so the board stays as it was behind it, and Back closes it.
- Beside the board on wide screens, over it on narrow ones. On a phone, pulling the top edge down closes it.
- **Practise with the agent** opens the chat and asks for help with this company.

- Label the person's own submissions **Submitted by you**.
- Show why the agent picked the job, and what might not fit.
