# API changelog

Every change to [openapi.yaml](openapi.yaml), newest first. Copy this shape:

```
## 0.2.0 (2027-01-15)

**Added** `callName` (`GET /path`). What it does and why it is needed. Screens: live.
**Changed** `callName`. What it was, what it is now, and why. Screens: pipeline.
**Going away** `callName`. Why, and what to use instead.
**Removed** `callName`. Marked as going away in 0.1.0.
```

## 0.5.0 (2026-12-31)

**Changed** `ChatMessage`. It has six new required fields: `comparison`, `facts`, `quote`, `decisions`, `screen` and `suggestions`. The approved mock-up answers with small tables, bars, saved answers, open decisions and follow-up questions, and plain text could not carry them. All of them may be empty or `null`. Screens: chat.
**Changed** `sendMessage`. The agent may also pause or resume when asked to. A failed call saves neither message. Screens: chat.

## 0.4.0 (2026-12-31)

**Added** `findFirstMatches` (`POST /onboarding/matches`). The last page of onboarding shows the first three jobs that fit before the agent starts, as in the approved mock-up. Screens: onboarding.
**Changed** `completeOnboarding`. It takes an optional `skip`, the ids of first matches the person turned down. Calling it without a body works as before. Screens: onboarding.
**Changed** `Fact`. It has a new required field, `unsure`, so the screens can ask the person to check what the agent may have read wrongly. `updateFact` clears it. Screens: onboarding, profile.
**Changed** `uploadDocument`. The first résumé also fills in `profile.name` when it is empty. The response is the same. Screens: onboarding.

## 0.3.0 (2026-12-31)

**Changed** `listApplications`. `stage` can now be repeated to ask for several stages at once. The Pipeline shows its four stages as one list, without the jobs still in line or already finished, and could only ask for one stage or for everything. Asking for one stage works as before. Screens: live, pipeline.

## 0.2.0 (2026-12-31)

**Changed** `clearManualStep`. The request has a new required field, `arrived`. It was only possible to say that an unconfirmed application did arrive. A person who checked and found it did not arrive had no answer to give, and the job was stuck. `false` now lets the agent submit it once more. Screens: attention.

## 0.1.0 (2026-12-31)

**Added** the first contract: 57 calls covering every screen in the approved mock-up. All of them run on sample data.

Six calls were reported as already built, and keep the paths given: `listFormats`, `getFormatPreview`, `getPhoto`, `savePhoto`, `deletePhoto` and `saveProfile`, with `formats` saved as part of the profile. Their field names are unconfirmed until that code has been read.

**Proposed** `saveFormatPicks` (`PUT /formats`). Saves only the format picks, so a tick on that screen can't overwrite something the agent saved a moment earlier. Screens: formats.
