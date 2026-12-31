# Documentation

| I want to | Read |
|---|---|
| Know what is built and what comes next | [PROGRESS.md](PROGRESS.md) |
| See or change what a call sends and returns | [api/openapi.yaml](api/openapi.yaml), the contract |
| Know how to add, change or delete a call | [api/README.md](api/README.md) |
| See which calls are real and which use sample data | [api/STATUS.md](api/STATUS.md) |
| See what changed in the API, and why | [api/CHANGELOG.md](api/CHANGELOG.md) |
| Build the backend | [BACKEND_HANDOVER.md](BACKEND_HANDOVER.md) |
| Know how the frontend is organised | [FRONTEND.md](FRONTEND.md) |
| Build or change a screen | [screens/](screens/README.md) and [design/](design/README.md) |
| Work with the sample data, or remove it | [SAMPLE_DATA.md](SAMPLE_DATA.md) |
| Know why something is the way it is, or what is undecided | [DECISIONS.md](DECISIONS.md) |

To browse the contract as a web page, run this in `frontend/`, then open the file it names:

```bash
npx redocly build-docs ../docs/api/openapi.yaml
```
