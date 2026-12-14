# CalCal

Vietnamese-first nutrition tools in one small suite:

| App         | Route      | Worker          | What it does                                                |
| ----------- | ---------- | --------------- | ----------------------------------------------------------- |
| **Tính**    | `/`        | `calcal-calc`   | Calculates BMR, TDEE, calorie targets, and macros           |
| **Ăn**      | `/plan/`   | `calcal-plan`   | Turns calorie and macro targets into a Vietnamese meal plan |
| **Tra cứu** | `/lookup/` | `calcal-lookup` | Looks up foods and recipes with per-row sources             |

Lookup detail routes are `/lookup/foods/:slug`, `/lookup/recipes/:slug`, and `/lookup/sources`.
Each app is a Vite + React SPA served by its own Cloudflare Worker; all three share one D1 database (`calcal`) and the TypeScript packages under `packages/`.

Production routes:

- `https://calcal.boringcode.dev/` → `calcal-calc` (Custom Domain)
- `https://calcal.boringcode.dev/plan/*` → `calcal-plan` (Workers Route)
- `https://calcal.boringcode.dev/lookup/*` → `calcal-lookup` (Workers Route)

## Requirements

- Node.js **26.12+** (see `.node-version`)
- npm

## Local development

```bash
npm install
npm run db:migrate:local
npm run dev            # http://localhost:5173/
npm run dev:an         # http://localhost:5174/plan/
npm run dev:tra-cuu    # http://localhost:5175/lookup/
```

The three dev servers share local D1 state in `.cloudflare/state`. Local `cf dev` and `cf build` do not need Cloudflare credentials.

## Checks

```bash
npm run format:check
npm run typecheck
npm run lint
npm test
npm run build
```

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which verifies the project, ensures the `calcal` D1 database exists, applies migrations from `migrations/`, deploys each Worker, and applies its triggers (custom domain and Workers Routes). Pull requests run `.github/workflows/ci.yml`.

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
