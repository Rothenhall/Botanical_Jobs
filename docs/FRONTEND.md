# How the frontend is organised

```
frontend/src/
  app/          Addresses only. Each page.tsx renders one feature
    (app)/      Screens inside the app frame: layout.tsx adds the top bar and navigation
  features/     One folder for each screen: its parts, its styles, its logic
    shell/      The app frame: top bar, agent controls, navigation
    live/       Live Activity
    attention/  Needs Attention
    pipeline/   Pipeline, application details, results
    profile/    Profile, and résumé formats
    onboarding/ Welcome and the six steps
    chat/       The agent's side panel
  components/   Pieces any screen can use. They know nothing about jobs or the API
  api/          The only way to the backend
  lib/          Small helpers: addresses, dates, numbers
  styles/       Design values
```

**What may use what:** `app` → `features` → `components` → `lib` and `styles`. Features don't use one another, except that any screen may use the agent controls and the chat panel in `shell`. When two features need the same thing, move it to `components` or `lib`.

## Reading and changing data

| To | Use |
|---|---|
| Read | `useQuery(queries.overview())`, from `src/api/queries.ts`. Every read is listed there once, so screens share answers |
| Make a change that can be undone | `useChange({ run, done })`, from `src/api/use-change.ts`. It shows the message with Undo, and refreshes the page |
| Make a change that can't be undone | `useAct({ run })`, from `src/api/use-act.ts` |
| Save part of the profile | `useSaveProfile()`. It reads the profile first, because the call replaces all of it |
| Give the agent a file, note or link | `useAdd()`. It follows the file until it has been read |
| Control the agent | `useAgentControls()`, from `features/shell` |
| Keep something half-written | `useDraft(id, start)`, from `src/lib/use-draft.ts` |
| Fill a half-written answer from elsewhere | `offerDraft(id, part)`, from the same file |
| Open the chat with a question | `useChatPanel().ask(text)`, from `features/shell` |
| Link to a screen | `routes`, from `src/lib/routes.ts` |

An open page asks again every few seconds. The times are at the top of `queries.ts`.

## Shared pieces

| Piece | For |
|---|---|
| `PagedList` | Any list. Works out how many rows fit, asks the backend for that many, and has pages for the rest. Handles loading, empty and failed |
| `Rows` | The moving rows inside `PagedList`, for a list that is already loaded |
| `Row` | One line of a list. `current` marks the open one |
| `Dialog`, `DialogForm` | A question or a form in front of the page |
| `TextField`, `AreaField`, `SelectField` | Fields with a floating label and a place for what is wrong |
| `Options` | Large choices, with a line of detail each |
| `SkipDialog`, `AnswerDialog` | Skipping an application, and writing an answer |
| `FormatPicker` | The grid of résumé formats |
| `DownloadButton` | Saves a file from the backend |
| `Button`, `ButtonLink`, `OutsideLink`, `IconButton` | Everything pressable. `busy` shows a spinner |
| `Segmented` | Choosing one of a few views |
| `Pager` | Previous and next |
| `useToast` | Short messages |
| `Empty`, `Failed` | Nothing here yet, and didn't load |
| `Bone`, `BoneRow` | Loading shapes. Make them the size of the real thing, so nothing moves |
| `Tooltip` | Put `data-tip="…"` on anything. `data-cut` shows the whole text of something cut short |
| `CyclingHint` | Examples that take turns in an empty field |
| `Spoken` | A line the agent says, word by word. Give it `key={text}` |
| `Cover`, `CoverStack` | The picture for an application |
| `Ring`, `RollingNumber`, `Icon` | The agent's picture, counts, and icons |

## Style

- Colours, sizes and timings come from `src/styles/tokens.css`. The same timings for springs and moving lists are in `motion.ts`.
- Screens adapt to the space they have, with `@container screen (...)`, not to the window. When the agent chat opens and the page narrows, they adjust by themselves.
- Never write a timing or a colour in a component. Add it to `tokens.css` with a name.
- Import animated elements from `motion/react-m`, as in `m.li`. Importing `motion` instead loads more code, and shows an error.

## Movement

The approved design has a motion guide: open the mock-up and choose **Motion guide**. All of it is built. Use what is here before writing a new movement:

| For | Use |
|---|---|
| Something that plays once | `play(element, frames, token)`, from `src/styles/play.ts` |
| Hover and selection that grow from the cursor | `data-fill` on the element |
| Panels that slide when something opens beside them, and rise when a page opens | `data-panel` on the panel |
| One thing replacing another, from the side the person moved towards | `useSwap` |
| Swiping, and pulling down to close | `useSwipe` |
| Words that change in place | `useCrossfade` |
| A picture that leans away from the mouse | `useLean` |
| A cover that flies from a list to what opens | `takeOff` and `land`, from `src/lib/fly.ts` |
| Light over words while the agent is busy | `data-sheen` |

Everything stops for people who asked for less motion. `play` checks that by itself.

## Adding a screen

1. Read its page in [screens/](screens/README.md) and open it in [the mock-up](design/README.md).
2. Add its reads to `queries.ts`.
3. Build it in `features/<name>/`, and render it from its `page.tsx`.
4. Add browser tests in `tests/screens/`: the main actions, no scrolling at every size, a failure, a new account, and accessibility. `tests/screens/help.ts` has a check for each. Add the screen to `long-text.spec.ts` too, which tries it with long names and big numbers.
5. Run `npm run check` and `npm run test:screens`.
6. Set **Built** on its page and in the list of screens.
