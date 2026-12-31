# Botanical Jobs

Your agent finds jobs that fit, writes a résumé for each one, fills in the forms and sends them. This app is where a person watches it, answers what it can't, and sees what happened.

| Folder | What is in it |
|---|---|
| [frontend/](frontend) | The app, in Next.js and TypeScript |
| [docs/](docs/README.md) | The API contract, the screens, the rules and why things are the way they are |
| backend/ | Not started. Begin with [docs/BACKEND_HANDOVER.md](docs/BACKEND_HANDOVER.md) |

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. It runs on sample data, so it needs no backend.

| Command, in `frontend/` | What it does |
|---|---|
| `npm run dev` | Runs the app. Sample data answers every call that isn't live yet |
| `npm run check` | Every check: contract, types, code style, and all calls against the contract |
| `npm run test:screens` | Opens the app in a real browser and uses it, on a desktop and a phone. The first time, run `npx playwright install chromium` |
| `npm run build` | The real version. Fails if any sample data is inside |
| `npm run build:demo` | A version with sample data, for showing people |
| `npm run api:generate` | Updates the code after the contract changes |
| `npm run sample-data:remove` | Removes the sample data for good. Refuses until every call is live |
