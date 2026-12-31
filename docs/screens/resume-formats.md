# Résumé formats

Choose the layouts the agent may write in, and add an optional photo.

**Address:** `/profile/formats`, and step 5 of onboarding  
**Built:** yes, in `src/features/profile/formats` and `src/components/formats`

## What it shows

| Part | Call |
|---|---|
| 25 formats | `listFormats` |
| Previews, as they scroll into view | `getFormatPreview` |
| Photo | `getPhoto`. A 404 means none |
| Current picks | `getProfile` |

## What people can do

| Action | Call |
|---|---|
| Tick a format | `saveFormatPicks` |
| Add or replace the photo | `savePhoto` |
| Remove the photo | `deletePhoto` |

## States to build

- Loading, list failed, one preview failed (each with Try again)
- Filtered, nothing matches
- Larger preview
- Photo: none, saving, added, not saved
- Picks not saved

## Rules

- Nothing can be ticked until the saved picks have loaded. An early tick would replace them all.
- Ticks save by themselves, a moment after the last one, and also when the person leaves at once.

- At least one stays ticked. New accounts start with Classic and Engineering one-page.
- Filters: pages, columns, photo.
- Shrink any picture to a JPEG of at most 600 px on its longest side, and under 1 MB, before sending.
- Tell people the photo rules by country, and that some hiring software misreads photos and two columns.
- Previews are page 1 only, so don't show them wider than 476 px.
