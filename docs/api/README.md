# Changing the API

`openapi.yaml` is the only place the API is described by hand. The rest follows from it:

| What | Where it comes from |
|---|---|
| Types the screens and sample data use | Generated into `frontend/src/api/generated/` |
| Which calls are real | Generated into [STATUS.md](STATUS.md) |
| Sample answers | `frontend/mocks/handlers.ts`, checked against the types |
| Tests for sample data and backend | `frontend/tests/contract.test.ts`, checked against every field |

## Add a call

1. Describe it in `openapi.yaml` with `x-status: mock`.
2. Raise the middle number of `info.version` (0.1.0 to 0.2.0) and add a changelog entry.
3. Run `npm run api:generate`. The code stops compiling until steps 4 and 5 are done. That is intended.
4. Add its sample answer in `mocks/handlers.ts`.
5. Add its test in `tests/contract.test.ts`.
6. Use it in the screen. Run `npm run check`.

## Change a call

| Change | Safe for a live call? | How |
|---|---|---|
| Add an optional field to a request, or a new field to an answer | Yes | Raise the middle number |
| Fix wording only | Yes | Raise the last number |
| Rename or remove a field, change its type, or make a request field required | **No** | Add the new field beside the old one, move the screens, then delete the old one in a later version |
| Add a value to a list, such as a new stage | **Only after the screens can show it** | Teach the screens first |

If the call is still `mock`, nothing real depends on it, so change it in one step.

## Delete a call

1. Mark it `deprecated: true`. STATUS.md then shows **Going away**. Add a changelog entry.
2. Move every screen in its `x-screens` off it.
3. In a later version, delete it from the contract, its sample answer and its test. Add a changelog entry.

A call that is still `mock` can skip step 1.

## Move a call from sample data to the backend

1. Build it. Test just that call against the running backend:

   ```bash
   API_BASE_URL=http://localhost:8000 API_ONLY=listFormats npm run test:contract
   ```

   On Windows, set the variables first. In PowerShell: `$env:API_BASE_URL="http://localhost:8000"; $env:API_ONLY="listFormats"; npm run test:contract`
2. Change its `x-status` to `built`, and run `npm run api:generate`.
3. When its whole group in [BACKEND_HANDOVER.md](../BACKEND_HANDOVER.md#build-order) is built, change them all to `live` together. Calls that share data must switch together, or a screen would save to one place and read from another.
4. Set `BACKEND_URL` in `frontend/.env.local`, run the app and use the screens.

If something is wrong, set the group back to `built`. The sample data answers again. A change of status needs no new version.

## What the checks stop

| Mistake | Caught by |
|---|---|
| Contract is not valid, or a call has no description | `npm run api:lint` |
| Contract changed, but the version or changelog did not | `npm run api:check` |
| A built or live call removed without a warning | `npm run api:check` |
| Generated files not updated | `npm run api:check` |
| No sample answer or no test for a call, or a wrong field in code | `npm run types` |
| An answer with a missing, extra or wrong field | `npm run test:contract` |
| Sample data inside the real version | `npm run build` |

GitHub runs all of these on every pull request. They can't tell whether a description is true, or whether a screen's page is up to date. That part is up to whoever makes the change.
