# CalCal

Vietnamese-first nutrition tools in one small app:

| App         | Route      | What it does                                                |
| ----------- | ---------- | ----------------------------------------------------------- |
| **Tính**    | `/`        | Calculates BMR, TDEE, calorie targets, and macros           |
| **Ăn**      | `/plan/`   | Turns calorie and macro targets into a Vietnamese meal plan |
| **Tra cứu** | `/lookup/` | Looks up foods and recipes with per-row sources             |

Lookup detail routes are `/lookup/foods/:slug`, `/lookup/recipes/:slug`, and `/lookup/sources`.
The three sections are one Vite + React SPA served by a single Cloudflare Worker (`calcal-calc`) with one D1 database (`calcal`) and the shared TypeScript packages under `packages/`.

Production route:

- `https://calcal.boringcode.dev/*` → `calcal-calc` (Custom Domain)

## Requirements

- Node.js **26.12+** (see `.node-version`)
- npm

## Local development

```bash
npm install
npm run db:migrate:local
npm run dev            # http://localhost:5173/ (also /plan/ and /lookup/)
```

Local D1 state lives in `.cloudflare/state`. Local `cf dev` and `cf build` do not need Cloudflare credentials.

## Checks

```bash
npm run format:check
npm run typecheck
npm run lint
npm test
npm run build
```

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which verifies the project, ensures the `calcal` D1 database exists, applies migrations from `migrations/`, deploys the single Worker and its custom domain, and removes the legacy split workers/routes (`calcal-plan`, `calcal-lookup`). Pull requests run `.github/workflows/ci.yml`.

Required GitHub repository secrets:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

Required Cloudflare API token permissions:

- **Account** — Account Settings: Read, Workers Scripts: Edit, D1: Edit
- **Zone** (`boringcode.dev`) — Zone: Read, Workers Routes: Edit

The token is also what local remote operations (`cf deploy`, remote D1 migrations, and `cf d1 list`) use via `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` environment variables. If the repository secrets are absent, the deploy workflow skips deployment cleanly.

Manual deployment:

```bash
CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... npm run deploy
```
