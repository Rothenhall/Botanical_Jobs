# API changelog

Every change to [openapi.yaml](openapi.yaml), newest first. Copy this shape:

```
## 0.2.0 (2027-01-15)

**Added** `callName` (`GET /path`). What it does and why it is needed. Screens: live.
**Changed** `callName`. What it was, what it is now, and why. Screens: pipeline.
**Going away** `callName`. Why, and what to use instead.
**Removed** `callName`. Marked as going away in 0.1.0.
```

## 0.2.0 (2026-12-31)

**Changed** `clearManualStep`. The request has a new required field, `arrived`. It was only possible to say that an unconfirmed application did arrive. A person who checked and found it did not arrive had no answer to give, and the job was stuck. `false` now lets the agent submit it once more. Screens: attention.

## 0.1.0 (2026-12-31)

**Added** the first contract: 57 calls covering every screen in the approved mock-up. All of them run on sample data.

Six calls were reported as already built, and keep the paths given: `listFormats`, `getFormatPreview`, `getPhoto`, `savePhoto`, `deletePhoto` and `saveProfile`, with `formats` saved as part of the profile. Their field names are unconfirmed until that code has been read.

**Proposed** `saveFormatPicks` (`PUT /formats`). Saves only the format picks, so a tick on that screen can't overwrite something the agent saved a moment earlier. Screens: formats.
