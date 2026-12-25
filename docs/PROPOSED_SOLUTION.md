# CalCal - PROPOSED SOLUTION

> Status: **Approved direction - 3 apps** · Date: 2026-12-14 · Owner: Eddie
> This document is the complete, self-contained design for the CalCal suite. The implementation starts from scratch and follows this document.

---

## 1. What CalCal is

CalCal is a suite of **three small, Vietnamese-first nutrition web apps** under one brand. Each app does exactly one job, serves one search intent, and follows one engagement cadence:

| App                | One job                                                     | URL       | Cadence    | Search intent (VI)                                   |
| ------------------ | ----------------------------------------------------------- | --------- | ---------- | ---------------------------------------------------- |
| **CalCal Tính**    | Calculate calories, TDEE and macros in ~30 seconds          | `/`       | one-shot   | "tính TDEE", "tính calo", "BMR"                      |
| **CalCal Ăn**      | Turn calorie/macro targets into a Vietnamese meal plan      | `/plan`   | weekly     | "thực đơn giảm cân", "lên thực đơn theo calo"        |
| **CalCal Tra cứu** | Look up the nutrition of any food or recipe, with citations | `/lookup` | occasional | "phở bò bao nhiêu calo", "bảng thành phần thực phẩm" |

_(App names are working names; the brand is CalCal.)_

One brand, one codebase (monorepo), one API stack, one database. Three independently deployable apps, three search surfaces, three release trains. Every number shown anywhere in the suite traces to a cited formula or a cited food-data source.

## 2. Why three apps (market evidence)

The decision to split is driven by research, not taste. Full citations in **§16**.

1. **The calculator is a proven standalone product.** A single-purpose TDEE site (tdeecalculator.net) draws roughly 1.8-2.7M visits/month (third-party estimates), ~63% organic, with 32.5% bounce and 2.87 pages/visit - "compute and leave" traffic. Full trackers treat calculators as acquisition funnels: Lose It!'s web traffic grew 242% YoY from calorie/protein "tool" searches; a product-led SEO case study reports a free TDEE calculator converting **18% of its 15k monthly visitors into meal-planning signups**.
2. **The "everything app" is a liability in this category.** MyFitnessPal's lowest ratings (~3.04★) come from paywall creep, ads and bloat complaints - not missing features. Cronometer wins by scope discipline and explicitly ships no meal planner. Bundled trackers also carry the wrong retention model: MFP logging adherence collapses from 5.4 days/week (weeks 1-4) to 0 by week 12 in a 2026 review.
3. **The meal planner is a separate, fast-growing category.** AI-based meal planning is the largest segment of AI-personalized nutrition (~41.5% share; $1.5B in 2025 → $10.2B by 2033, 27.2% CAGR), with Asia-Pacific the fastest region. Planner pricing is validated at $5-13/month. The category leader (Eat This Much) makes macro targets the engine - and its #1 user complaint is non-Western food content ("Something is missing from its repertoire - Asian recipes"). That weakness is exactly where a Vietnamese planner attacks.
4. **Vietnam has bundles everywhere and two niches open.** Vietnamese players (Eatsy, Caloer, the Meal, FoodPilot…) are all undifferentiated mobile tracker bundles; only one Vietnamese site (mealplan.vn) runs a standalone TDEE calculator, and **no Vietnamese web meal planner exists** - and none leads with per-row-cited food data. The Ministry of Health + National Institute of Nutrition launched the official "Dinh dưỡng Việt" app (Apr 2026) with the national food composition table, legitimizing the category and the NIN-data approach while leaving "fast, free, web-first, one job" open.
5. **Unbundling works - with one known failure mode.** Google split Docs/Sheets out of Drive (2014) and it became the industry-default shape. Facebook split out Messenger (2014): a week-one backlash (1.5★), then 200M → 1B MAU in 20 months with replies ~20% faster. The lesson: the split fails only if the handoff forces users to re-enter anything - this design eliminates that with URL-parameter handoff (§6.4). The honest counterpoint (unbundling as a mega-company move) is answered by framing this as _shipping the right products from the start_, not post-hoc unbundling. Super-app bundling (WeChat/Grab) requires payment + identity rails - CalCal has none by design, so bundling would give none of the advantages, only the costs.
6. **The split is free on Cloudflare.** Workers free-tier quotas are **per-account** (100k requests/day; D1: 5GB storage, 5M rows read/day), so N Workers share one pool: three apps cost the same quota as one.

**Conclusion:** three focused apps, one shared foundation (§6), one brand. Each app wins its own intent; the suite wins the journey between them.

## 3. Goals / Non-goals / Anti-goals

**Goals (v1)**

- Three focused web apps as specified in §5: calculator, meal planner, food & recipe reference.
- Vietnamese-first UI with a complete English toggle; metric units only (kg, cm, g).
- Every number traceable to a cited formula or a cited per-row food-data source, visible in the UI.
- Cross-app handoff without accounts, via URL query parameters.
- Cloudflare free tier, `cf` CLI, no accounts, no analytics, no secrets.
- Strict TypeScript, production-ready code, tests for all domain logic and API boundaries.

**Non-goals (v1)**

- No user accounts, no daily food logging, no social features, no payments, no native mobile apps, no admin UI.
- No medical or clinical claims - the UI states the numbers are estimates.

**Anti-goals** (failure even if it "works")

- A template / "AI-made" look: gradient blobs, emoji, stock fitness photos, "Empower your journey" copy.
- A marketing landing page pretending to be a tool. These are tools.
- Numbers that cannot be traced to a cited formula or data source.
- Feature bloat: any app trying to be the "everything app" (§2.2).

## 4. Constraints

- **Cloudflare free tier:** Workers 100k requests/day per account (shared pool across all Workers), 10ms CPU; D1 free: 5GB storage, 5M rows read/day, 100k rows written/day.
- **Stack (fixed):** React 19 + TypeScript (strict, no `any`) + Vite + Tailwind CSS v4 + shadcn/ui on Radix primitives; Hono on Cloudflare Workers; D1 (SQLite); Vitest; npm workspaces monorepo (Turborepo optional for task caching). **`cf` CLI only - no wrangler.** Node ≥ 26.12 (cf engine requirement).
- **CSP:** `font-src 'self'` - all fonts bundled via `@fontsource`, no runtime Google Fonts.
- **No accounts** → all cross-app state travels in URL query parameters; per-app preferences (language, profile) persist in `localStorage`.
- **Data authority:** every seeded food/recipe row must carry its source code and source URL; the UI links every row to its source.

## 5. The three apps

### 5.1 CalCal Tính - the calculator

**Job:** answer "how many calories should I eat?" in ~30 seconds.

**Screens (single flow):**

1. **Cơ thể (body)** - gender, age, weight (kg), height (cm), activity level (5 levels), optional body-fat %.
2. **Mục tiêu (goal)** - lose / maintain / gain; pace (0.25-1 kg/week) and duration; live projected weight-change path.
3. **Kết quả (results)** - BMR (Mifflin-St Jeor primary; Harris-Benedict revised for comparison; Katch-McArdle auto-used when body-fat % is given), TDEE, and daily calorie targets for lose/maintain/gain, shown on an energy rail.
4. **Macro** - protein (g/kg by goal), fat (% of energy with a g/kg floor), carbs (remainder), using Atwater 4/4/9; the split adapts when body-fat % or a goal is present.
5. **Tài liệu (references)** - every formula with its citation, activity-factor table, the ~7,700 kcal/kg energy-balance constant with its dynamic-model caveat, and the medical disclaimer.

**The one primary CTA: "Lên thực đơn"** - deep-links to CalCal Ăn carrying the computed targets (§6.4).

**SEO targets:** `tính TDEE`, `tính calo cần nạp`, `tính BMR`, `chia macro` (vi) + English equivalents.

### 5.2 CalCal Ăn - the meal planner

**Job:** turn calorie/macro targets into a Vietnamese meal plan the user can edit and reuse.

**Landing:** targets pre-filled from the calculator URL (`?kcal=&protein=&carbs=&fat=&goal=&pace=`), or an inline "đặt mục tiêu" form when visited directly.

**Meal plan builder:**

- **Structure:** 1-6 main meals + 0-6 snacks; per-meal calorie ratios, editable, must total 100%.
- **Group coverage:** each meal has four group switches - protein, carb, fat, vegetable; the planner covers every selected group.
- **Food assignment:** every row is an editable food select with per-serving quantities (step 0.5 servings); pure oils excluded from automatic suggestions but addable manually.
- **Món tương tự:** three foods with the closest per-100 g macro profile, one-click swap.
- **Sao chép sang:** copy one meal onto another.
- **Gợi ý bữa kế:** fill the next meal with different foods hitting the same macro target.
- **Gợi ý công thức:** curated Vietnamese recipes ranked against the selected meal's macro target; applying one replaces the meal's rows with the recipe and its serving multiplier (adjustable, removable).
- **Progress:** macro bar, per-meal progress bars, day-total bar, group summary.

**Growth path (post-v1, in this app only):** saved plans, weekly plans, grocery lists - the features the $5-13/month market has validated.

**SEO targets:** `thực đơn giảm cân`, `thực đơn theo calo`, `menu ăn kiêng`.

### 5.3 CalCal Tra cứu - the food & recipe reference

**Job:** look up the nutrition of any food or recipe, with citations.

**Screens:**

- **Food browser** - searchable (VI + EN names), category filter (protein / carb / fat / mixed), paged results.
- **Food page** - kcal and macros per 100 g and per default serving, source code + link for that exact row, "Thêm vào thực đơn" deep-link to CalCal Ăn.
- **Recipe page** - ingredient list with gram weights, steps, and per-serving nutrition **computed from the ingredients at read time** (totals can never drift from ingredients).
- **Sources view** - every source family and source ID used by the bank.

**SEO targets:** the long tail - `phở bò bao nhiêu calo`, `cơm trắng 100g`, `bảng thành phần thực phẩm Việt Nam`… every food and recipe is its own landing page.

**Growth path:** the seed bank (§8) starts at ≥40 foods and ≥10 recipes and grows; the app is designed so each new row is a new page with no UI work.

## 6. Architecture

### 6.1 System overview

```mermaid
flowchart TB
    subgraph U["User - one browser, no accounts"]
        direction LR
        T["CalCal Tính<br/>tính calo / TDEE / macro"]
        A["CalCal Ăn<br/>thực đơn theo mục tiêu"]
        C["CalCal Tra cứu<br/>thực phẩm & món ăn"]
    end

    subgraph CF["Cloudflare - one account, one zone, free tier"]
        subgraph W1["Worker 1 - route /"]
            S1["SPA Tính + /api/v1"]
        end
        subgraph W2["Worker 2 - route /plan/*"]
            S2["SPA Ăn + /api/v1"]
        end
        subgraph W3["Worker 3 - route /lookup/*"]
            S3["SPA Tra cứu + /api/v1"]
        end
        D1[("D1 - one SQLite database<br/>foods · recipes · recipe_ingredients")]
    end

    T -->|"Lên thực đơn: ?kcal=&protein=&carbs=&fat=&goal="| A
    C -->|"Thêm vào thực đơn: ?food=slug"| A
    A <-->|"links to food & recipe pages"| C
    S1 --> D1
    S2 --> D1
    S3 --> D1
```

- Each app is **its own Worker**: it serves its own static assets and mounts the same shared Hono API router (§7), bound to **the same D1 database**. No CORS, no service bindings, no extra infrastructure.
- Free-tier quotas are per-account (§2.6), so three Workers cost the same as one.

### 6.2 Monorepo

```
calcal/
  apps/
    tinh/          # CalCal Tính - Worker 1: SPA + API mount
    an/            # CalCal Ăn - Worker 2: SPA + API mount
    tra-cuu/       # CalCal Tra cứu - Worker 3: SPA + API mount
  packages/
    calc/          # pure domain functions (BMR/TDEE/macros/plan) + unit tests
    api/           # Hono routes, D1 queries, typed fetch client
    ui/            # design system: shadcn components, layout, footer, references UI
    i18n/          # vi/en typed dictionaries, useLang
    config/        # shared tsconfig, ESLint, Prettier, Tailwind preset
  migrations/      # D1 schema + seed data (0001_init, 0002_seed_foods, 0003_seed_recipes)
  package.json     # npm workspaces root
```

- **Dependency rule:** `apps/*` may import from `packages/*`; `packages/*` may not import from `apps/*`; `calc` has zero dependencies beyond TypeScript.
- Shared packages ship in source mode (`workspace:*`), so one change updates all three apps atomically - this is what prevents calc-logic drift.
- No micro-frontends: a runtime-composition tool for teams with independent release cadences, unnecessary at this scale.

### 6.3 User journeys

```mermaid
flowchart LR
    G1["Google: tính TDEE"] --> T["CalCal Tính"]
    G2["Google: thực đơn giảm cân"] --> A["CalCal Ăn"]
    G3["Google: phở bao nhiêu calo"] --> C["CalCal Tra cứu"]

    T -->|"results → Lên thực đơn (URL params)"| A
    A -->|"đổi món → open food page"| C
    C -->|"Thêm vào thực đơn (food slug)"| A
```

Three entry points, three intents, one connected journey. Any app works alone; the handoff makes them a suite.

### 6.4 Cross-app handoff (no auth)

```mermaid
sequenceDiagram
    participant U as User
    participant T as CalCal Tính
    participant A as CalCal Ăn
    participant C as CalCal Tra cứu

    U->>T: nhập hồ sơ + mục tiêu
    T->>T: BMR/TDEE/macro (pure client-side functions)
    T-->>U: kết quả + nút "Lên thực đơn"
    U->>A: /plan?kcal=1800&protein=140&carbs=180&fat=60&goal=cut&pace=0.5
    A->>A: parse targets, pre-fill, generate plan
    A-->>U: thực đơn theo đúng targets
    U->>C: mở trang món ăn từ thực đơn
    C-->>U: dinh dưỡng món ăn + nguồn trích dẫn
    U->>A: /plan?food=pho-bo&meal=1 (thêm món vào bữa)
```

- Handoff is **stateless**: all state lives in URL query parameters; the receiving app validates and pre-fills them. Users never re-enter a number (the Messenger lesson, §2.5).
- Deep links are stable, shareable, and printable - a saved plan is just a URL.
- Each app also shows the sibling links (header: Tính · Ăn · Tra cứu) so navigation never depends on a handoff.

### 6.5 Deployment & routing

- **One domain, three Workers by path:** `/` → Worker 1, `/plan/*` → Worker 2, `/lookup/*` → Worker 3 (Workers routes on one zone), so a fresh domain keeps one authority pool. **Fallback:** subdomains (`calc.` / `plan.` / `lookup.`) if path routing fights the `cf` tooling - verify Workers route-by-path support in the `cf` docs at implementation time and fall back if needed.
- **Local dev:** each app runs `cf dev` with a shared D1 persist path so all three see the same simulated database.
- **Deploy:** `cf deploy` per app, independent release trains. Deployment happens only after the owner has verified locally.

## 7. API design

All routes under `/api/v1`, mounted identically by all three Workers (each app's Worker serves only the routes its UI needs, but the router is one shared package).

| Route                | Query/params                                                   | Response                                                                                                      | Cache-Control          |
| -------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `GET /meta`          | -                                                              | activity factors, formula metadata + citations, macro ranges, energy constants, meal ratios, defaults, limits | `public, max-age=3600` |
| `GET /foods`         | `category` (protein\|carb\|fat\|mixed), `q` (≤80 chars, VI+EN) | `{ foods: Food[] }`                                                                                           | `public, max-age=300`  |
| `GET /foods/:slug`   | slug                                                           | `Food`                                                                                                        | `public, max-age=300`  |
| `GET /recipes`       | `kind` (breakfast\|main\|snack), `q`                           | `{ recipes: Recipe[] }` with per-serving nutrition computed from ingredients                                  | `public, max-age=300`  |
| `GET /recipes/:slug` | slug                                                           | `Recipe` with ingredients, steps, computed nutrition                                                          | `public, max-age=300`  |

- Errors use an RFC 7807-style body: `{ type, title, status, detail }`.
- All calculations (BMR/TDEE/macros/plan) run **client-side** in `packages/calc`; the API serves data and constants only. Domain logic stays framework-independent; the Worker stays thin.

## 8. Data model (D1)

```mermaid
erDiagram
    RECIPES ||--|{ RECIPE_INGREDIENTS : "has"
    FOODS {
        int id PK
        text slug UK
        text name_vi
        text name_en
        text category
        real kcal
        real protein
        real carbs
        real fat
        real serving_g
        text serving_label_vi
        text serving_label_en
        text source_code
        text source_url
    }
    RECIPES {
        int id PK
        text slug UK
        text name_vi
        text name_en
        text meal_kind
        text steps_vi
        text steps_en
    }
    RECIPE_INGREDIENTS {
        int recipe_id FK
        text name_vi
        text name_en
        real grams
        real kcal_per_100g
        real protein_per_100g
        real carbs_per_100g
        real fat_per_100g
        text source_code
    }
```

```sql
CREATE TABLE foods (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name_vi TEXT NOT NULL,
  name_en TEXT,
  category TEXT NOT NULL,          -- protein | carb | fat | mixed
  kcal REAL NOT NULL,              -- per 100 g edible portion
  protein REAL NOT NULL,
  carbs REAL NOT NULL,
  fat REAL NOT NULL,
  serving_g REAL,
  serving_label_vi TEXT,
  serving_label_en TEXT,
  source_code TEXT NOT NULL,       -- e.g. 'NIN-2017-xxx' | 'USDA-SR-xxx'
  source_url TEXT NOT NULL
);

CREATE TABLE recipes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name_vi TEXT NOT NULL,
  name_en TEXT,
  meal_kind TEXT NOT NULL,         -- breakfast | main | snack
  steps_vi TEXT NOT NULL,          -- CalCal-authored steps
  steps_en TEXT NOT NULL
);

CREATE TABLE recipe_ingredients (
  recipe_id INTEGER NOT NULL REFERENCES recipes(id),
  name_vi TEXT NOT NULL,
  name_en TEXT,
  grams REAL NOT NULL,
  kcal_per_100g REAL NOT NULL,
  protein_per_100g REAL NOT NULL,
  carbs_per_100g REAL NOT NULL,
  fat_per_100g REAL NOT NULL,
  source_code TEXT NOT NULL
);
```

- **Recipe ingredients are self-contained** (per-100 g values inline): condiments, herbs and aromatics are not part of the everyday food bank, so recipes must not depend on the `foods` table.
- **Per-serving nutrition is computed at API read time** from `grams × per-100g` - totals can never drift from ingredients.
- **Seeds:** ≥40 curated Vietnamese staple foods across protein/carb/fat/mixed (rice, noodles, meats, seafood, eggs, tofu, vegetables, fruits, nuts, seeds, oils, dairy) and ≥10 Vietnamese recipes (phở bò, bún chả, cơm tấm sườn, canh chua, cháo gà…). Recipe steps are CalCal-authored templates - no third-party recipe API is called at runtime.
- **Data sources, per row:** the **National Institute of Nutrition (Việt Nam) food composition table** (Bảng thành phần thực phẩm Việt Nam, 2017) and **USDA FoodData Central SR Legacy 2018**. Each row's `source_code` + `source_url` names its exact citation; the UI links every row to it. NIN rows are raw where the source says `tươi`; USDA rows are cooked or raw as named in the citation.
- **Meta constants** (activity factors, macro ranges, meal ratios, defaults, limits) live as typed constants in `packages/api`, served by `GET /meta` - the UI never hard-codes them.

## 9. Calculation engine (domain layer)

Pure, typed, unit-tested functions in `packages/calc` (Vitest, TDD). All constants injected from `GET /meta`.

| Concept             | Rule                                                                                                         | Citation                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| BMR (primary)       | Mifflin-St Jeor: ♂ `10W + 6.25H − 5age + 5` · ♀ `10W + 6.25H − 5age − 161` (W kg, H cm)                      | Mifflin MD et al. _Am J Clin Nutr._ 1990;51(2):241-247                          |
| BMR (comparison)    | Harris-Benedict revised: ♂ `88.362 + 13.397W + 4.799H − 5.677age` · ♀ `447.593 + 9.247W + 3.098H − 4.330age` | Roza AM, Shizgal HM. _Am J Clin Nutr._ 1984;40(1):168-182                       |
| BMR (with body fat) | Katch-McArdle: `370 + 21.6·LBM`, LBM = `W·(1 − fat%/100)`                                                    | McArdle WD, Katch FI, Katch VL. _Exercise Physiology_                           |
| TDEE                | `BMR × activity factor` (1.2 / 1.375 / 1.55 / 1.725 / 1.9)                                                   | FAO/WHO/UNU. _Human energy requirements._ 2004                                  |
| Energy balance      | ~7,700 kcal ≈ 1 kg body fat; caveat: dynamic models refine this                                              | Wishnofsky M. _Am J Clin Nutr._ 1958;6(5):542-546 · Hall KD. _Int J Obes._ 2008 |
| Protein             | 1.6-2.2 g/kg/day (upper range on a cut, lower on maintenance/gain)                                           | Jäger R et al. ISSN position stand. _J Int Soc Sports Nutr._ 2017;14:20         |
| Fat                 | 20-35% of energy, floor ~0.5-0.6 g/kg                                                                        | IOM. _Dietary Reference Intakes._ 2005                                          |
| Carbs               | remainder of calories; Atwater factors 4/4/9 kcal/g                                                          | Atwater factors, USDA                                                           |

**Meal-plan algorithm (pure functions):**

1. Split the daily budget across meals by the user's ratios (equal shares by default).
2. Compute per-meal macro targets.
3. For each meal, cover the selected groups (protein/carb/fat/vegetable) by greedy food assignment that closes the macro gap.
4. **Swap:** rank all foods by per-100 g macro distance to the current row; offer the three closest.
5. **Next-meal fill:** same target, different foods - exclude foods already used in the plan.
6. **Recipe suggestion:** rank recipes by distance between the recipe's per-serving macros and the meal target, preferring recipes tagged for that meal kind; applying a recipe replaces the meal's rows with the recipe and a serving multiplier.

## 10. Design system & UX

- **Kind:** a tool, not a marketing page. The page _is_ the product.
- **Aesthetic:** nutrition-label inspired - paper white surfaces, ink text, hairline rules, one red accent for section indices and the energy rail, condensed display numerals that read like a data table. Fonts bundled via `@fontsource`: **Barlow Condensed** (headings, numerals) + **Be Vietnam Pro** (body copy, full Vietnamese support).
- **Typography & spacing:** forms ≤ 640 px wide, the meal step ≤ 960 px; nothing below 11 px for labels or 12 px for body/help text; ≥ 7:1 contrast on all small labels.
- **Interaction:** exactly one primary action per screen; Enter advances; inline validation focuses the first invalid field; no disabled primary buttons waiting on hidden validation; native `<dialog>` for destructive actions (never `window.confirm`).
- **Copy (Vietnamese-first, then English):** verbs + objects ("Lên thực đơn", "Thêm vào bữa"), no slogans, no emoji. Every button is an action.
- **Auditability:** a references view in each app (formulas in Tính, food sources in Ăn and Tra cứu) lists every formula and source ID used on that page; every food row links to its exact source.
- **i18n:** small typed dictionaries in `packages/i18n` (`vi.ts`, `en.ts`, vi default), a `useLang` hook, language persisted in `localStorage`.
- **Accessibility:** skip links, semantic landmarks, `aria-pressed` on toggles, focus-visible styles, WCAG AA.

## 11. Testing strategy

| Layer         | Tool                                                  | Coverage                                                                                                       |
| ------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Domain (calc) | Vitest                                                | every formula, edge cases (min/max profile values, 0 body fat, ratio totals ≠ 100%), plan algorithm invariants |
| API           | Vitest + `@cloudflare/vitest-plugin` with D1 fixtures | every route: 200s, 400 validation, 404s, RFC 7807 shape, cache headers                                         |
| Search        | Vitest                                                | VI/EN search, diacritics-insensitive matching                                                                  |
| UI journeys   | playwright-cli                                        | golden path per app + both handoffs (Tính→Ăn, Tra cứu→Ăn), VI and EN, mobile viewport                          |
| Types         | `tsc --noEmit` strict                                 | zero `any`                                                                                                     |

Acceptance gates per phase in §12. **TDD** for the calc package and API routes: failing test → fix → green.

## 12. Rollout plan

Each phase ends with a gate; no phase starts before the previous gate passes.

- **Phase 0 - Scaffold.** Monorepo (npm workspaces), shared config package, three empty app shells, CI-ready scripts. _Gate:_ root `build`, `typecheck`, `lint`, `vitest` run green.
- **Phase 1 - Core.** `packages/calc` (TDD, all §9 formulas + plan algorithm), `packages/api` (routes + typed client), D1 migrations + seeds (≥40 foods, ≥10 recipes, every row cited). _Gate:_ calc + API test suites green; `cf dev` serves seeded data.
- **Phase 2 - Tra cứu.** Food browser, food pages, recipe pages, sources view, "Thêm vào thực đơn" deep link (target app can 404 temporarily). _Gate:_ browser flow on `cf dev`, VI + EN, mobile.
- **Phase 3 - Tính.** The five screens of §5.1; results verified against hand-computed cases; "Lên thực đơn" emits the handoff URL. _Gate:_ formula outputs match hand-computed reference values in tests.
- **Phase 4 - Ăn + handoff.** Meal plan builder with all §5.2 features; consumes both handoff URLs; header cross-links in all three apps. _Gate:_ end-to-end journey in a real browser - search → calculate → plan → look up a food → add it to the plan - in VI and EN, desktop and mobile.
- **Phase 5 - Polish.** SEO meta + OG cards + sitemap, a11y audit, performance budgets, footer citations complete. _Gate:_ playwright journeys + lighthouse audit clean.

Deployment (`cf auth login` + `cf deploy` per app) happens **only after the owner has verified locally** - ask first.

## 13. Risks & mitigations

1. **Handoff friction** (the Messenger week-one failure): URL-param prefill, visible "edit targets" affordance, back-links, and a dedicated end-to-end handoff test before ship.
2. **Shared-code drift:** one-purpose packages + package-level tests; `apps/*` must never fork calc logic.
3. **One quota pool:** three Workers share the account's 100k requests/day - fine at this scale; monitor; paid tier is the future, not the blocker.
4. **Fresh-domain SEO:** authority, not content, is the bottleneck for new domains; the split's SEO win is intent-matched pages. Build the long-tail surface (§5.3) and expect a slow ramp.
5. **Brand dilution:** one visual system (shared `ui` package), one footer identity, sibling links in every header - three products of one brand.
6. **Data authority:** per-row citations are enforced in the seed review (every row's source checked against the cited table before merge) - this is the suite's defensibility.

## 14. Success metrics

- **Handoff conversion:** calculator → planner rate; benchmark 18% (the calculator-funnel case study, §2.1).
- **Three intent-matched surfaces:** "tính TDEE" pages for Tính, "thực đơn giảm cân" for Ăn, food long-tail for Tra cứu.
- **Independent cadence:** a planner release never touches the calculator.
- **Auditability:** 100% of displayed numbers traceable to a citation (manual audit before launch).
- **Speed:** calculator answer ≤ 30 seconds of user time; planner usable on first load with prefilled targets.

## 15. Open questions for the owner

- Final app names and brand treatment (working names: Tính / Ăn / Tra cứu).
- Final domain (path routing vs subdomains, §6.5).
- Whether Phase 2 (Tra cứu) or Phase 3 (Tính) ships first - the doc's order builds data → reference → calculator → planner, but the calculator could ship first as the acquisition surface.

## 16. Evidence appendix (citations grouped)

**Calculators & trackers.** [Similarweb - tdeecalculator.net](https://www.similarweb.com/website/tdeecalculator.net/) · [hypestat compare](https://hypestat.com/compare/eatthismuch.com/tdeecalculator.net) · [Lose It! tool-SEO growth](https://instantdomainsearch.com/nl/domein-directory/loseit.com) · [Contentstream - product-led SEO](https://contentstream.org/glossary/product-led-seo) · [Calclet - calculator lead-gen](https://www.calclet.com/blog/how-fitness-coaches-use-online-calculators-to-generate-leads) · [unstar - calorie app 1-star ranking](https://unstar.app/es-ES/blog/calorie-tracking-apps-ranked-1-star-reviews-2026) · [FruitPunch - MFP review](https://fruitpunch.ai/review/myfitnesspal) · [JMIR - logging adherence](https://mhealth.jmir.org/2026/1/e64139/PDF) · [PMC - scoping review](https://pmc.ncbi.nlm.nih.gov/articles/PMC13085986/)

**Meal planners.** [MWM - Eat This Much reviews](https://mwm.ai/it/apps/eat-this-much-meal-planner/981637806) · [Eat This Much - App Store](https://apps.apple.com/in/app/eat-this-much-meal-planner/id981637806) · [GVR - AI personalized nutrition](https://www.grandviewresearch.com/industry-analysis/ai-personalized-nutrition-market-report)

**Vietnam.** [MOH - Dinh dưỡng Việt launch](https://adminmoh.moh.gov.vn/web/guest/chuyen-doi-so-y-te/-/asset_publisher/bGrskQ5MmTm7/content/ra-mat-ung-dung-dinh-duong-viet-buoc-ot-pha-chuyen-oi-so-vi-suc-khoe-toan-dan) · [Suckhoedoisong overview](https://suckhoedoisong.vn/co-gi-o-ung-dung-dinh-duong-viet-nam-169260407094051865.htm) · [Eatsy - App Store](https://apps.apple.com/ni/app/eatsy-gi%E1%BA%A3m-c%C3%A2n-healthy/id1537221492) · [Caloer - SensorTower](https://app.sensortower.com/overview/com.iwritin.caloer?country=VN) · [the Meal - App Store](https://apps.apple.com/vn/app/the-meal-calo-dinh-d%C6%B0%E1%BB%A1ng/id6747251065) · [Tính Calo - AppFollow](https://apps.appfollow.io/ios/tinh-calo-va-ho-tro-eat-clean/1533430697?country=vn) · [mealplan.vn TDEE tool](https://mealplan.vn/tinh-tdee-calo-can-nap-moi-ngay-cong-cu-mien-phi)

**Market size.** [Research and Markets - diet & nutrition apps](https://www.researchandmarkets.com/reports/5986852/diet-nutrition-apps-market-report) · [GII - market report mirror](https://www.gii.tw/report/tbrc1980896-diet-nutrition-apps-global-market-report.html)

**Unbundling & strategy.** [ZDNet - Google splits Docs/Sheets](https://www.zdnet.com/article/google-untangles-docs-and-sheets-from-drive/) · [The Verge - Google split](https://www.theverge.com/2014/6/25/5842494/google-finally-has-a-true-office-competitor-for-mobile?showComments=1) · [TechCrunch - Messenger 1B](https://techcrunch.com/2016/07/20/one-billion-messengers/) · [ComScore - Messenger unbundling](https://www.comscore.com/chi/Insights/Blog/Facebook-Messenger-Climbs-Mobile-App-Rankings-After-Unbundling-from-the-Big-Blue-App) · [TNW - unbundling caveat](https://thenextweb.com/news/large-tech-companies-hopping-app-unbundling-trend#1) · [Lenny's Podcast - Ivan Zhao](https://podcasts.highsignal.app/claims/6eb94060-1841-4b26-b3ba-9347659f8db6) · [Super-app review](https://www.tandfonline.com/doi/full/10.1080/23311975.2026.2698117) · [NASSCOM - super-apps in Asia](https://community.nasscom.in/communities/application/why-super-apps-are-dominating-asia-and-what-west-can-learn)

**Infrastructure.** [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/) · [Cloudflare D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) · [Turborepo docs](https://turborepo.dev/docs) · [Feature-Sliced - monorepo guide](https://feature-sliced.design/blog/frontend-monorepo-explained)

**Flags.** Traffic and revenue figures for tdeecalculator.net are third-party estimates; app pricing varies by region and promotion; the "weekly vs one-shot cadence" contrast is design inference from the planners' own UX, not a cited statistic.
