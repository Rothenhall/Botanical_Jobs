# How the frontend is organised

```
frontend/src/
  app/          Addresses only. Each page.tsx renders one feature
    (app)/      Screens inside the app frame: layout.tsx adds the top bar and navigation
  features/     One folder for each screen: its parts, its styles, its logic
    shell/      The app frame: top bar, agent controls, navigation
    live/       Live Activity
    attention/  Needs Attention
  components/   Pieces any screen can use. They know nothing about jobs or the API
  api/          The only way to the backend
  lib/          Small helpers: addresses, dates, numbers
  styles/       Design values
```

**What may use what:** `app` → `features` → `components` → `lib` and `styles`. Features don't use one another, except that any screen may use the agent controls in `shell`. When two features need the same thing, move it to `components` or `lib`.

## Reading and changing data

| To | Use |
|---|---|
| Read | `useQuery(queries.overview())`, from `src/api/queries.ts`. Every read is listed there once, so screens share answers |
| Make a change that can be undone | `useChange({ run, done })`, from `src/api/use-change.ts`. It shows the message with Undo, and refreshes the page |
| Control the agent | `useAgentControls()`, from `features/shell` |
| Keep something half-written | `useDraft(id, start)`, from `src/lib/use-draft.ts` |
| Link to a screen | `routes`, from `src/lib/routes.ts` |

An open page asks again every few seconds. The times are at the top of `queries.ts`.

## Shared pieces

| Piece | For |
|---|---|
| `PagedList` | Any list. Works out how many rows fit, asks the backend for that many, and has pages for the rest. Handles loading, empty and failed |
| `Rows` | The moving rows inside `PagedList`, for a list that is already loaded |
| `Row` | One line of a list. `current` marks the open one |
| `Dialog` | A question in front of the page |
| `DownloadButton` | Saves a file from the backend |
| `Button`, `ButtonLink`, `OutsideLink`, `IconButton` | Everything pressable. `busy` shows a spinner |
| `Segmented` | Choosing one of a few views |
| `Pager` | Previous and next |
| `useToast` | Short messages |
| `Empty`, `Failed` | Nothing here yet, and didn't load |
| `Bone`, `BoneRow` | Loading shapes. Make them the size of the real thing, so nothing moves |
| `Cover`, `CoverStack` | The picture for an application |
| `Ring`, `RollingNumber`, `Icon` | The agent's picture, counts, and icons |

## Style

- Colours, sizes and timings come from `src/styles/tokens.css`. The same timings for springs and moving lists are in `motion.ts`.
- Screens adapt to the space they have, with `@container screen (...)`, not to the window. When the agent chat opens and the page narrows, they adjust by themselves.
- Import animated elements from `motion/react-m`, as in `m.li`. Importing `motion` instead loads more code, and shows an error.

## Adding a screen

1. Read its page in [screens/](screens/README.md) and open it in [the mock-up](design/README.md).
2. Add its reads to `queries.ts`.
3. Build it in `features/<name>/`, and render it from its `page.tsx`, in place of `NotBuiltYet`.
4. Add browser tests in `tests/screens/`: the main actions, no scrolling at every size, a failure, a new account, and accessibility.
5. Run `npm run check` and `npm run test:screens`.
6. Set **Built** on its page and in the list of screens.
