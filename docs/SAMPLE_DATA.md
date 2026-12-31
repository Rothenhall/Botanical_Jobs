# Sample data

Until the backend exists, sample data answers the API calls. It sits between the app and the network, so screens make normal calls and can't tell the difference. It all lives in `frontend/mocks/`.

| File | What it does |
|---|---|
| `handlers.ts` | One answer for every call in the contract |
| `state.ts` | What it remembers. Changes stay in your browser across reloads |
| `reply.ts` | What the agent answers in the chat |
| `agent.ts` | Moves applications along by the clock, as the real agent would |
| `data/` | The made-up person, companies and formats |
| `assets/` | Preview pictures of the formats |
| `routes.ts`, `start.ts`, `node.ts` | Connect it to the browser and to the tests |

One line in `src/api/client.ts`, marked `@sample-data`, starts it.

## Which calls it answers

Every call whose `x-status` in the contract is `mock` or `built`. A `live` call goes to the real backend. [api/STATUS.md](api/STATUS.md) shows them all.

| Command | Sample data |
|---|---|
| `npm run dev` | On, for calls that aren't live |
| `npm run build:demo` | On, for calls that aren't live |
| `npm run build` | Never. The build fails if any is found inside |

## See every state

In the browser console, on any page:

```js
sampleData.set("listFormats", "error")   // this call fails
sampleData.set("listFormats", "slow")    // takes five seconds
sampleData.set("listFormats", "offline") // no connection
sampleData.set("listFormats", "empty")   // nothing in the list
sampleData.set("listFormats", null)      // back to normal
sampleData.newAccount()                  // nothing saved, for onboarding
sampleData.emptyAccount()                // set up, but nothing found or sent yet, for empty screens
sampleData.reset()                       // start the sample over
```

Or in the address, to share a state: `http://localhost:3000/?sample=listFormats:error,getPhoto:slow`

These stay on while the tab is open, until you set them back or reset.

## What it doesn't do

- It never opens a job posting, sends an application or writes a real résumé.
- Uploaded PDF and Word files aren't read. Text you paste is.
- Chat answers follow a few simple rules.

## Remove it

When every call is live, run this in `frontend/`:

```bash
npm run sample-data:remove
```

It deletes `mocks/`, the marked lines, the commands and the mock library. It also deletes the browser tests in `tests/screens/`, because they rely on the sample. To keep them, first point them at a test account on the real backend. It refuses while any call isn't live, and lists the ones left. Afterwards:

1. Set `API_BASE_URL` wherever `npm run test:contract` runs, including `.github/workflows/check.yml`, because there is no sample data left to test.
2. Run `npm run check` and `npm run build`.
3. In `.github/workflows/check.yml`, delete the `screens` job.
4. Delete this page and the links to it.
