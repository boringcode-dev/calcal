# CalCal Suite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the three CalCal apps (Tính, Ăn, Tra cứu) as one npm-workspaces monorepo per `docs/PROPOSED_SOLUTION.md`.

**Architecture:** Three Vite + React 19 SPAs, each served by its own Cloudflare Worker that also mounts one shared Hono API router bound to the same D1 database. Pure domain logic lives in `packages/calc`; all UI strings in `packages/i18n`; design system in `packages/ui`; data/queries/meta/client in `packages/api`. Handoff between apps is URL-query-only.

**Tech Stack:** Node 26.12.1, npm workspaces, React 19.3, Vite 8.4, TypeScript 6.0 (strict, no `any`), Tailwind CSS 4.3, shadcn-style components on Radix, Hono 5, D1/SQLite, Vitest 5 + `@cloudflare/vitest-plugin`, ESLint 10 + Prettier 3, `cf` CLI 1.0 only.

**Spec:** `docs/PROPOSED_SOLUTION.md`

## Global Constraints

- Node `>=26.12`; pin `.node-version` to `26.12.1`; `"type": "module"` everywhere.
- No `any`, no implicit `any`; `strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`.
- `cf` CLI only — never add or invoke wrangler.
- Fonts bundled through `@fontsource` (Barlow Condensed + Be Vietnam Pro); CSP `font-src 'self'`.
- Vietnamese-first; every user-facing string exists in both `vi` and `en` dictionaries; vi is default; language persists in `localStorage`.
- Metric units only (kg, cm, g).
- Every seeded food/recipe row carries `source_code` + `source_url`; the UI links each row to its source.
- No accounts, analytics, cookies, or secrets. Preferences only in `localStorage`.
- All calculations client-side in `packages/calc`; API serves data/constants only.
- CSP: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`.
- Copy rules: verbs + objects, no slogans/emoji; one primary action per screen; native `<dialog>` for destructive actions.

## Review Focus

1. Handoff params are hostile or absent (`?kcal=abc&protein=-1&goal=xyz`) → planner shows the target form with defaults, never NaN.
2. Search variants (`pho bo`, `PHỞ BÒ`, `Phở Bò`) → same results (diacritic- and case-insensitive).
3. Meal-ratio totals ≠ 100%, 0 mains, 0 snacks → explicit validation; no divide-by-zero.
4. Very low calorie targets where the fat floor exceeds the budget → macros never negative; UI states the floor.
5. Unknown `?food=` slug or unknown food/recipe slug → ignored by planner, RFC 7807 404 from API.

## Locked Decisions

- **Monorepo layout** exactly as §6.2, plus `scripts/` only for one-off seed generation (not committed as runtime code) and `migrations/` at root.
- **Schema extensions required by the spec's UI:** `foods.food_group` (`protein|carb|fat|vegetable`) for meal group coverage; `recipes.servings` for per-serving math; `recipes.source_code` + `recipes.source_url` for the per-row citation rule.
- **Categories stay `protein|carb|fat|mixed`** exactly as §8; `food_group` is the planner's coverage dimension.
- **API path per app:** each worker mounts the shared router under its own base: `/api/v1` (Tính), `/plan/api/v1` (Ăn), `/lookup/api/v1` (Tra cứu). The client always fetches `${import.meta.env.BASE_URL}api/v1/*`, so one router serves all.
- **App bases:** Vite `base` = `/`, `/plan/`, `/lookup/`; Cloudflare static assets get matching `basePath`; workers are named `calcal-calc`, `calcal-plan`, `calcal-lookup`.
- **Cross-app URLs:** `packages/ui/src/lib/urls.ts` reads optional `VITE_TINH_URL`, `VITE_AN_URL`, `VITE_TRA_CUU_URL`, falling back to `/`, `/plan/`, `/lookup/`. Committed `.env.development` files point at localhost ports (5173/5174/5175) so browser journeys work locally; production builds use path defaults unless env is supplied at deploy time.
- **Local dev:** each app runs `cf dev`; all three Vite configs set `persistState: { path: "../../.cloudflare/state" }` so they share one D1. Ports 5173/5174/5175, `strictPort: true`.
- **Routing:** tiny typed history router in `packages/ui` (no router dependency). Tra cứu routes: `/`, `/foods/:slug`, `/recipes/:slug`, `/sources`.
- **NSD sources:** NIN rows are fetched from the official NIN portal API (`https://viendinhduong.vn/api/fe/foodNatunal/getPageFoodData`) and cited as `NIN-2017-<code>` with the NIN lookup-tool URL. USDA rows are fetched from FDC and cited as `USDA-SR-<fdcId>` with `https://fdc.nal.usda.gov/fdc-app.html#/food-details/<fdcId>/nutrients`. A seed-generation script lives in `/tmp`, not the repo; committed SQL contains the final values.

---

## Phase 0 — Scaffold

### Task 1: Workspace root + config package

**Files:**

- Create: `package.json`, `tsconfig.base.json`, `eslint.config.js`, `prettier.config.js`, `vitest.config.ts`, `.node-version`, `.gitignore`
- Create: `packages/config/package.json`, `packages/config/tsconfig.base.json`, `packages/config/eslint.config.js`, `packages/config/prettier.config.js`

**Interfaces:**

- Produces: root scripts `build`, `typecheck`, `lint`, `test`, `format`, `format:check`; workspaces `apps/*`, `packages/*`.

- [ ] Back up and remove the old single-app implementation (no reuse): `src/`, `test/`, `public/`, `index.html`, old root configs, old `migrations/`, old `node_modules`, `.cloudflare`. Keep `docs/`, `.gitignore` (rewritten), `.superpowers/`, `.playwright-cli/`.
- [ ] Write root `package.json` (private, engines `>=26.12`, workspaces, scripts).
- [ ] Write shared `tsconfig.base.json` with strict flags and `moduleResolution: "bundler"`.
- [ ] Write root ESLint 10 flat config re-exporting `packages/config/eslint.config.js`; type-aware linting with `projectService`.
- [ ] Write Prettier config (tabs, double quotes, semicolons) and root `vitest.config.ts` with `projects: ["packages/*"]`.
- [ ] Run `npm install` with Node 26.12.1; verify `npx tsc --version` (6.0.x) and `npx vitest --version` (5.x).
- [ ] Verify: `npm run lint` exits 0 on the empty tree.

### Task 2: i18n + ui + app shells

**Files:**

- Create: `packages/i18n/*`, `packages/ui/*`
- Create: `packages/calc/package.json`, `packages/calc/tsconfig.json`, `packages/calc/src/index.ts` (types only)
- Create: `packages/api/package.json`, `packages/api/tsconfig.json`, `packages/api/src/index.ts` (types only)
- Create: `apps/tinh/*`, `apps/an/*`, `apps/tra-cuu/*` shells

**Interfaces:**

- `packages/i18n`: `type Lang = "vi" | "en"`; `LangProvider`, `useLang(): { lang, setLang, t: Dict }`; `vi: Dict`, `en: Dict` with `en` typed as `typeof vi`.
- `packages/ui`: `cn`, shadcn-style `Button`, `Input`, `Label`, `Select`, `Slider`, `Switch`, `Tabs`, `Dialog`; `AppShell`, `Header`, `Footer`, `LangToggle`; `Link`, `useRoute`, `navigate`; `APP_URLS`.
- `packages/ui/src/styles.css`: Tailwind v4 import, `@source` for apps/packages, design tokens (`--color-paper`, `--color-ink`, `--color-accent`, `--font-display`, `--font-body`), base styles.
- App shells render header (`Tính · Ăn · Tra cứu`), title, footer with citations placeholder link, and the language toggle.
- Each app: `cloudflare.config.ts` (worker name, compatibility date, entrypoint, assets config, D1 binding), `vite.config.ts` (react, tailwind, cloudflare, base, port, `persistState`), `index.html` (VI title/description/OG/CSP meta), `src/main.tsx`, `src/App.tsx`, `src/worker.ts` (Hono app; API mount lands in Task 8).

- [ ] Write i18n dictionaries with the navigation/labels used by the shells; type-check that `en` satisfies `typeof vi`.
- [ ] Write UI components and tokens; no gradients, no emoji; paper/ink/one red accent; condensed display numerals.
- [ ] Scaffold the three apps with correct bases/ports/persist path/D1 id `11111111-1111-4111-8111-111111111111`.
- [ ] Run `cf dev` in each app; confirm each shell renders at its base URL.
- [ ] **Phase 0 gate:** root `build`, `typecheck`, `lint`, `vitest run` all exit 0.

---

## Phase 1 — Core (calc + API + data)

### Task 3: calc — BMR (TDD)

**Files:** `packages/calc/src/types.ts`, `bmr.ts`, `test/bmr.test.ts`

**Interfaces:**

```ts
export type Sex = "male" | "female";
export interface Profile { sex: Sex; age: number; weightKg: number; heightCm: number; activity: ActivityLevel; bodyFatPct: number | null; }
bmrMifflin(i: { sex: Sex; weightKg: number; heightCm: number; age: number }): number
bmrHarrisBenedictRevised(i: { sex: Sex; weightKg: number; heightCm: number; age: number }): number
bmrKatchMcArdle(i: { weightKg: number; bodyFatPct: number }): number
computeBmr(p: Profile): { mifflin: number; harrisBenedict: number; katchMcArdle: number | null; primary: number; primaryMethod: "mifflin" | "katch-mcardle" }
```

- [ ] Failing tests: hand-computed male 30y/180cm/80kg → Mifflin 1780, HB 1853.632; female 25y/165cm/55kg → Mifflin 1320.25, HB 1421.572; Katch at 20% BF → 1752.4; body-fat present selects Katch as primary; null body fat selects Mifflin.
- [ ] Implement; run tests to green.

### Task 4: calc — energy, targets, macros, projection (TDD)

**Files:** `packages/calc/src/energy.ts`, `macros.ts`, `test/energy.test.ts`

**Interfaces:**

```ts
tdee(bmr: number, factor: number): number
targetKcal(tdeeKcal: number, goal: Goal, paceKgPerWeek: number, kcalPerKgFat: number): number
computeMacros(i: { kcal: number; weightKg: number; goal: Goal; proteinGPerKg: Record<Goal, number>; fatEnergyPct: Record<Goal, number>; fatFloorGPerKg: number; atwater: { protein: number; carbs: number; fat: number } }): MacroTargets
projectWeight(i: { startKg: number; paceKgPerWeek: number; weeks: number; goal: Goal }): { week: number; kg: number }[]
```

- [ ] Failing tests: TDEE factor math; 0.5 kg/wk cut = −550 kcal/day at 7700; macro totals reconcile at 4/4/9; fat floor applies when % of energy is below `0.5 g/kg`; carbs never negative on a 1200 kcal female cut; projection endpoints.
- [ ] Implement; green.

### Task 5: calc — plan algorithm (TDD)

**Files:** `packages/calc/src/plan.ts`, `test/plan.test.ts`

**Interfaces:**

```ts
splitBudget(daily: MacroTargets, ratios: number[]): MacroTargets[]
planMeal(i: { target: MacroTargets; groups: FoodGroup[]; foods: Food[]; excludeSlugs?: string[] }): PlanRow[]
mealNutrition(rows: PlanRow[], foods: Food[]): Nutrition
similarFoods(food: Food, foods: Food[], limit?: number): Food[]
fillNextMeal(i: { target: MacroTargets; groups: FoodGroup[]; foods: Food[]; excludeSlugs: string[] }): PlanRow[]
suggestRecipes(i: { target: MacroTargets; recipes: Recipe[]; mealKind: MealKind; limit?: number }): Recipe[]
```

- [ ] Failing tests: ratios sum to 1 validated (throw `RangeError` otherwise); planMeal covers each selected group when candidates exist, quantities are 0.5 steps, pure oils (fat ≥ 90 g/100 g) never auto-suggested; exclusions respected; no candidate leaves group uncovered without throwing; similarFoods ranks by normalized macro distance and excludes self; suggestRecipes prefers matching `mealKind` and is deterministic.
- [ ] Implement; green.

### Task 6: API — types, meta constants

**Files:** `packages/api/src/types.ts`, `meta.ts`, `test/meta.test.ts`

- [ ] Write shared wire types (Food, Recipe, RecipeIngredient, Nutrition, Meta) with camelCase.
- [ ] Write `META` constant: activity factors (5), formulas + citations, macro ranges per goal, Atwater/7700 constants, meal-plan limits/defaults, profile limits/defaults, source families.
- [ ] Test that every formula has a non-empty citation + `https://` URL and every numeric range is ordered.

### Task 7: API — D1 queries, router, errors, client (TDD)

**Files:** `packages/api/src/db.ts`, `router.ts`, `errors.ts`, `normalize.ts`, `client.ts`, `worker-entry.ts`, `cloudflare.config.ts`, `vitest.config.ts`, `test/*.test.ts`

**Interfaces:**

```ts
createApiRouter(): Hono<{ Bindings: { DB: D1Database } }>
createApiClient(baseUrl: string): { meta(); foods(q?); food(slug); recipes(q?); recipe(slug) }
```

- [ ] Failing route tests with D1 fixtures: `/meta` 200 + cache 3600; `/foods` filters category, folded search, 80-char cap, cache 300; `/foods/:slug` 200/404; `/recipes` kind filter + computed `perServing`; `/recipes/:slug` 200/404; invalid category/kind → 400 RFC 7807 `{type,title,status,detail}`; exact cache headers.
- [ ] Implement `foldVi` (NFD, strip marks, đ→d, lowercase) and search over `name_vi`/`name_en`.
- [ ] Implement D1 row mapping; recipe nutrition computed at read time (`grams × per-100g / servings`).
- [ ] Implement typed client with URL-safe encoding and `ProblemDetails` error type.
- [ ] Worker entry + cloudflare config for the API test runtime; apply migrations in test setup via `readD1Migrations` + `applyD1Migrations`.
- [ ] Green.

### Task 8: Migrations + seeds

**Files:** `migrations/0001_init.sql`, `0002_seed_foods.sql`, `0003_seed_recipes.sql`

- [ ] Schema: `foods` with `food_group`, `recipes` with `servings`, `source_code`, `source_url`, `recipe_ingredients` per §8.
- [ ] Generate ≥40 foods across protein/carb/fat/vegetable/mixed with NIN API and USDA FDC values; every row has a code + URL. Include Vietnamese staples, meats, seafood, eggs, tofu, dairy, rice/noodles, fruits, nuts, oils, vegetables.
- [ ] Author ≥10 Vietnamese recipes (phở bò, bún chả, cơm tấm sườn, canh chua, cháo gà, bún bò Huế, bánh mì trứng, gỏi cuốn, canh rau muống, sinh tố chuối) with gram weights, per-100g ingredient values, ingredient source codes, servings, steps VI+EN.
- [ ] Apply to local D1 (`cf d1 migrations apply <id> --local --dir migrations --persist-to .cloudflare/state`); verify row counts and no null citations.
- [ ] Mount `createApiRouter()` in all three workers; run `cf dev`; `curl` `/api/v1/meta`, `/foods`, `/recipes` on each base.
- [ ] **Phase 1 gate:** calc + API suites green; `cf dev` serves seeded data shared by all three apps.

---

## Phase 2 — Tra cứu

### Task 9: Tra cứu app

**Files:** `apps/tra-cuu/src/**`

- [ ] Browse screen: search (debounced), category tabs, paged grid/list; every row shows kcal + macro line + source link.
- [ ] Food page: per-100 g and per-serving table, citation link, "Thêm vào thực đơn" → `${APP_URLS.an}?food=<slug>`.
- [ ] Recipe page: ingredients with grams, steps, per-serving nutrition computed from API, source codes.
- [ ] Sources view: source families + every code used, with links.
- [ ] Document title/meta per route; loading/empty/error states; VI + EN; mobile layout.
- [ ] **Phase 2 gate:** browser flow on `cf dev` at 5175, VI + EN, desktop + mobile; deep link to Ăn carries the slug.

---

## Phase 3 — Tính

### Task 10: Tính app

**Files:** `apps/tinh/src/**`

- [ ] 4-step flow (Cơ thể → Mục tiêu → Kết quả → Macro) with progress, Enter advance, inline validation focusing first invalid field.
- [ ] Results: BMR methods, TDEE, energy rail with lose/maintain/gain targets, macro cards + Atwater reconciliation; body-fat switches BMR to Katch; references section with every formula citation and the 7,700 caveat + disclaimer.
- [ ] Goal step: pace slider 0.25–1 kg/wk, duration, SVG projected weight path.
- [ ] Persist profile in `localStorage` (`calcal.tinh.profile`).
- [ ] Primary CTA "Lên thực đơn" emits `${APP_URLS.an}?kcal=&protein=&carbs=&fat=&goal=&pace=`.
- [ ] Formula outputs covered by tests (Task 3/4) and verified in-browser against the same reference case.
- [ ] **Phase 3 gate:** handoff URL opens Ăn with correct values (target may 404 until Phase 4), VI + EN.

---

## Phase 4 — Ăn + handoff

### Task 11: Ăn app

**Files:** `apps/an/src/**`

- [ ] Targets: parse handoff params with validation (finite, positive, goal enum, pace range); invalid/absent → inline target form prefilled from meta defaults; `?food=slug` queued and applied to the first main meal.
- [ ] Meal builder: 1–6 mains + 0–6 snacks, editable ratios with 100% validation, per-meal group switches, editable food select + 0.5-serving steppers, add/remove rows.
- [ ] Actions: similar-foods swap (3), copy meal to another, fill next meal with different foods, recipe suggestions ranked to the meal target with apply/remove + multiplier.
- [ ] Progress: meal macro bars, day-total bar, group summary; sources panel listing every food/recipe source used.
- [ ] Prefill flow auto-generates a plan on first load when valid targets are present; "Sửa mục tiêu" affordance.
- [ ] Header sibling links in all three apps; `?food=` from Tra cứu works.
- [ ] **Phase 4 gate:** full browser journey — search → calculate → plan → look up food → add to plan — VI and EN, desktop and mobile.

---

## Phase 5 — Polish

### Task 12: SEO, a11y, performance

- [ ] Per-app title/description/OG; dynamic titles for food/recipe pages; `sitemap.xml` from D1 on Tra cứu; `robots.txt`.
- [ ] OG image (generate 1200×630 PNG from an HTML card via browser; no stock photos).
- [ ] A11y audit: skip links, landmarks, labels, `aria-pressed`, focus-visible, contrast ≥ 7:1 on small labels, native dialogs.
- [ ] Performance budget: no runtime font fetch, code-split lookup routes if needed, check Lighthouse via chrome-devtools.
- [ ] Footer citations complete in all apps; disclaimer present.
- [ ] **Phase 5 gate:** playwright journeys pass; Lighthouse audit clean (no serious/Critical a11y issues; performance ≥ 90 on desktop).

---

## Verification Commands

```bash
node --version                 # v26.12.1
npx tsc --version              # 6.0.x
npx vitest run                 # all package suites
npm run typecheck              # every workspace, incl. cf workers types
npm run lint
npm run build                  # all three apps
cf dev                         # per app; shared .cloudflare/state
```

Deployment is out of scope until the owner verifies locally; `cf deploy` is never run without explicit approval.

## Self-Review Notes

- Every §9 formula maps to Tasks 3–4; plan algorithm maps to Task 5; API table maps to Task 7; data rules map to Task 8; app screens map to Tasks 9–11; rollout gates map to phase gates. §5.2 growth path is explicitly post-v1 and not built.
- The three schema extensions are the minimum needed for group coverage, per-serving math, and the per-row citation rule.
- Review Focus items are pinned to tests in Tasks 5 (ratios, floor), 7 (search folding, 404), and 11 (handoff validation, unknown food slug).
