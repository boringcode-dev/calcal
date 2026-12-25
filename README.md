# CalCal

Vietnamese-first nutrition tools in one small app:

| App         | Route      | What it does                                                |
| ----------- | ---------- | ----------------------------------------------------------- |
| **Tính**    | `/`        | Calculates BMR, TDEE, calorie targets, and macros           |
| **Ăn**      | `/plan/`   | Turns calorie and macro targets into a Vietnamese meal plan |
| **Tra cứu** | `/lookup/` | Looks up foods and recipes with per-row sources             |

Lookup detail routes are `/lookup/foods/:slug`, `/lookup/recipes/:slug`, and `/lookup/sources`.
The three sections are one Vite + React SPA served by a single Cloudflare Worker (`calcal`) with one D1 database (`calcal`) and the shared TypeScript packages under `packages/`.

Production route:

- `https://calcal.boringcode.dev/*` → `calcal` (Custom Domain)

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

Pushing to `main` runs `.github/workflows/deploy.yml`, which verifies the project, ensures the `calcal` D1 database exists, applies migrations from `migrations/`, deploys the single Worker and its custom domain, and removes the legacy split workers/routes (`calcal-calc`, `calcal-plan`, `calcal-lookup`). Pull requests run `.github/workflows/ci.yml`.

Preview deployments:

- Pull requests on this repository run `.github/workflows/preview-cloudflare.yml`, which uploads a Worker version and comments its preview URL on the PR. Fork PRs are skipped because they do not receive repository secrets.
- Non-`main` branch pushes run `.github/workflows/preview-branch-cloudflare.yml`, which type-checks, tests, uploads a stable per-branch preview alias, and writes the URL to the Actions run summary. A branch with an open PR defers to the PR preview.
- Preview versions share the production `calcal` D1 database and do not replace the production custom domain.

Required GitHub repository secrets:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

Required Cloudflare API token permissions:

- **Account** - Account Settings: Read, Workers Scripts: Edit, D1: Edit
- **Zone** (`boringcode.dev`) - Zone: Read, Workers Routes: Edit

The token is also what local remote operations (`cf deploy`, remote D1 migrations, and `cf d1 list`) use via `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` environment variables. If the repository secrets are absent, the deploy workflow skips deployment cleanly.

Manual deployment:

```bash
CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... npm run deploy
```
