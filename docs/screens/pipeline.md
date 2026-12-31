# Pipeline

Every application, by stage.

**Address:** `/pipeline`  
**Built:** not yet

## What it shows

| Part | Call |
|---|---|
| Each column and its count | `listApplications` with `stage`, once per column |
| Finished list | `listApplications` with `stage=finished` |
| Heard back? | `listApplications` with `checkIn=true` |

## What people can do

| Action | Call |
|---|---|
| Drag a card, or say what came back | `updateApplication` |
| Not yet, or I followed up | `checkInApplication` |
| Follow up | `getFollowUpDraft` |
| Add a job | `addApplication` |

## States to build

- Board, list, and list only on phones
- Search and filters, with no results
- Empty board
- Adding a job: bad link, already tracked (link to it), over the daily limit (ask, then `overLimit`)
- Loading, failed

## Rules

- Four columns: Applying, Applied, Reply / Assessment, Interview. Queued jobs are on Live Activity.
- Each column scrolls on its own.
- The agent moves cards to Applying and Applied. The person moves the rest, because no email is connected.
- Live Activity links here with `?show=applying` or `?show=today`.
