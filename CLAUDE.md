# Working in this repository

Read this first, then [docs/PROGRESS.md](docs/PROGRESS.md) for what is built and what comes next, then the document for your task. [docs/README.md](docs/README.md) says which one that is.

## The one rule

`docs/api/openapi.yaml` is the contract between the frontend and the backend. **Change the contract first, then the code.** Never change an answer in code, on either side, that the contract doesn't describe.

## When an API changes

1. Edit `docs/api/openapi.yaml`. Give every call a description, `x-status` and `x-screens`.
2. Raise `info.version`, and add an entry to `docs/api/CHANGELOG.md`: what, why, and which screens.
3. In `frontend/`, run `npm run api:generate`. This rewrites the code types and `docs/api/STATUS.md`.
4. Fix what no longer compiles: the sample answer in `mocks/handlers.ts`, the test in `tests/contract.test.ts`, then the screens.
5. Update the screen's page in `docs/screens/` if what it shows or does has changed.
6. Run `npm run check`.

To delete a call the backend has already built: mark it `deprecated: true` in one version, move the screens off it, then remove it in a later version.
Details and examples: [docs/api/README.md](docs/api/README.md).

## Frontend

- [docs/FRONTEND.md](docs/FRONTEND.md) says where things go and which shared pieces to use. Follow it before adding a new one.
- Read `frontend/AGENTS.md` before writing Next.js code. This version differs from older ones.
- Screens call the backend only through `src/api/client.ts`. No `fetch` anywhere else.
- Nothing in `src/` may mention sample data, except the one line marked `@sample-data` in `src/api/client.ts`. Never put made-up data in a component.
- Every screen handles loading, empty and failed. `docs/screens/` lists the states.
- After changing a screen, run `npm run test:screens`.
- Use the names in `src/styles/tokens.css` for colours, sizes and timings. Use CSS Modules.
- The approved design is `docs/design/mockup`. Match how it looks and behaves. Don't copy its code.
- Files under `src/api/generated/`, and `docs/api/STATUS.md`, are generated. Don't edit them.

## Backend

- Start with [docs/BACKEND_HANDOVER.md](docs/BACKEND_HANDOVER.md). It has the rules the contract can't express, such as never applying twice.
- A call may become `built` only when `npm run test:contract` passes against the running backend.

## Always

- Record a choice that would be hard to undo, or that someone will question, in `docs/DECISIONS.md`.
- Never commit passwords, keys, or a real person's details. Sample people and companies are made up.
- If a document and the code disagree, say so and fix one of them in the same change.
