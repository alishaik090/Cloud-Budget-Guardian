# Cloud Budget Guardian

A full-stack **cloud cost governance dashboard** built with the MERN stack. It helps teams track cloud resource spend, set monthly budgets, get alerted before overspending, and find savings from idle resources.

> Cloud usage is **simulated** (seeded sample data). No AWS / Azure / Google Cloud account is connected.

Built as the technical assessment for the **Software Developer Intern** role at Frigga Cloud.

---

## 1. The problem it solves

Cloud bills grow quietly: idle VMs keep running, budgets get exceeded unnoticed, and nobody owns the clean-up. Cloud Budget Guardian gives one place to:

- see what resources cost and how they are being used,
- set a monthly budget and get warned at **80%** and **100%** usage,
- detect **idle resources** and see how much money stopping them would save.

## 2. Features

| Area | What it does |
|---|---|
| Authentication | Register / login with bcrypt-hashed passwords and expiring JWTs, protected routes, profile settings |
| Dashboard | Cost trend, provider mix, budget usage, latest alerts, activity feed, savings opportunities |
| Resources | Full CRUD, search, filters (provider/type/status), sorting, pagination, per-resource history and usage view |
| Budgets | Monthly budgets with automatic Warning (≥80%) and Critical (≥100%) alerts |
| Alerts | List, resolve and reopen alerts |
| Recommendations | Idle-resource recommendations with estimated savings and priority |
| UX | Responsive layout, light/dark mode, loading / error / empty states |

**Idle rule:** a resource is *Idle* when CPU < 10% **and** memory < 20% **and** last activity > 7 days ago. Status is derived on the server and never trusted from the client.

## 3. Technologies

- **MongoDB** + **Mongoose 9**
- **Express 5**, Node.js 20.19+, TypeScript
- **React 19**, Vite 6, TypeScript, Tailwind CSS
- TanStack Query, React Router, React Hook Form + Zod, Axios, Recharts
- Security / tooling: Helmet, CORS, bcryptjs, jsonwebtoken, express-rate-limit, express-validator, Morgan
- Testing: Vitest, Supertest, React Testing Library

## 4. Architecture

```mermaid
flowchart LR
  B("React SPA<br/>Vite + TanStack Query") -->|"/api with JWT bearer"| A("Express API")
  A --> M("Auth and validation middleware")
  M --> C("Controllers")
  C --> S("Services<br/>business rules, alerts, recommendations")
  C --> D("MongoDB via Mongoose")
  S --> D
```

```
client/   React app: pages, components, services (API), context (auth), routes
server/   Express API: routes -> validations -> controllers -> services -> models
shared/   Shared domain types
docs/     api.md, architecture.md, business-rules.md
```

- Every cloud-data record has a `createdBy` field; **all queries are scoped to the user in the JWT**.
- Errors use a consistent JSON shape with an `error` object containing a `message` and, for validation errors, `details`.
- Startup fails fast if `JWT_SECRET` or `MONGODB_URI` is missing; demo seeding is blocked in production.

More detail: `docs/architecture.md`, `docs/api.md`, and `docs/business-rules.md`.

## 5. Setup and installation

**Requirements:** Node.js 20.19+, npm, MongoDB 6+ (local or Atlas).

```sh
git clone https://github.com/alishaik090/Cloud-Budget-Guardian.git
cd Cloud-Budget-Guardian

npm install --prefix server
npm install --prefix client

cp server/.env.example server/.env      # Windows: Copy-Item server\.env.example server\.env
```

Edit `server/.env`:

| Variable | Notes |
|---|---|
| `MONGODB_URI` | e.g. `mongodb://127.0.0.1:27017/cloud-budget-guardian` |
| `JWT_SECRET` | random string, **at least 32 characters** |
| `SEED_DEMO_DATA` | `true` gives new accounts sample resources, a budget, alerts and recommendations |

## 6. Run the application

Use two terminals:

```sh
npm --prefix server run dev     # API on http://localhost:4000  (health: /api/health)
npm --prefix client run dev     # App on http://localhost:5173
```

Open http://localhost:5173, register an account, and the dashboard is pre-filled with sample data.

**Tests and production builds**

```sh
npm --prefix server test
npm --prefix client test -- --run
npm --prefix server run build
npm --prefix client run build
```

Or run everything from the repo root: `npm test` and `npm run build`. Current result: 27 tests passing (20 server, 7 client) and both builds succeed.

## 7. Screenshots and demo
<img width="1600" height="588" alt="image" src="https://github.com/user-attachments/assets/11402c38-a273-4abf-afe4-aba5aafef977" />
<img width="1600" height="598" alt="image" src="https://github.com/user-attachments/assets/c19c433a-8252-4753-887b-da6093e1b877" />
<img width="1600" height="588" alt="image" src="https://github.com/user-attachments/assets/9beacdb3-d48c-4a8a-ac3d-0495e93c83e9" />
<img width="1600" height="583" alt="image" src="https://github.com/user-attachments/assets/8f82fa2e-635a-46ee-ab74-b3684d4f6801" />


## 8. AI development experience

This project was developed with AI assistance, and I want to be clear about who did what. There were three stages, each with a different tool:

| Stage | Tool | What happened | My role |
|---|---|---|---|
| 1. **Original build** | **Code0** | Planned and generated the whole application (client, API, models, business rules, tests, docs) | Gave it the spec, approved its plan, and reviewed the output |
| 2. **Independent review** | **Claude (Anthropic)** | Audited the finished build: ran tests and builds, read the server code, mapped it to the assessment, and listed bugs and gaps. Wrote no application code | Commissioned the review, read the findings, and decided which bugs to fix |
| 3. **Bug fixes** | **VS Code AI agent** | Applied the fixes from the review (section 10); the result was re-checked by a second review | Wrote the fix prompts and reviewed the agent's changes before committing |

I own the project: I directed each stage, reviewed what the tools produced, and I am learning the full codebase so I can explain and extend every part of it.

### Stage 1: Code0 (original build, primary tool as required)

**Code0 generated the large majority of this codebase.** I gave it the product specification (a cloud cost governance platform), and it produced an implementation plan before building the application in phases.

The plan split the work into six phases: project scaffolding, API and data layer, client foundation and auth, feature screens, hardening and docs, and milestone commits.

### Stage 2: Claude (independent review)

Claude (Anthropic) reviewed the finished Code0 build. It ran both test suites and both production builds, read the server code, mapped the project against the assessment requirements, and produced the bug list in section 10. It did **not** write any application code. After the fixes, it reviewed the updated project again and confirmed the results.

### Stage 3: VS Code AI agent (bug fixes)

The VS Code AI agent applied the four fixes listed in section 10, using targeted prompts based on the review findings. The changes touched the root package manifest, server package manifest and lockfile, idle alert and recommendation services, mock data, auth routes, budget controller, and related tests.

## 9. Code0 tasks (3–5 specific activities)

**1. Planning and scaffolding**
- *How Code0 helped:* turned the spec into a phased plan and set up `client/`, `server/`, `shared/`, `docs/`, scripts, API proxy and environment handling.
- *What I verified:* both app packages install independently, both test suites pass, and both production builds succeed.
- *Outcome:* a working monorepo-style layout with documented setup.

**2. API, data layer and authentication**
- *How Code0 helped:* Mongoose models (users, resources, budgets, alerts, recommendations), express-validator rules, central error handler, bcrypt + JWT auth, owner-scoped queries, resource CRUD with search / filter / sort / pagination.
- *What I verified:* tests cover unauthenticated requests, invalid input, malformed IDs, and owner-scoped resource lookups.
- *Outcome:* a secured REST API documented in `docs/api.md`.

**3. Business rules (idle detection, budgets, alerts, savings)**
- *How Code0 helped:* implemented the idle rule, budget utilisation, 80% / 100% thresholds, alert upserts and savings totals in `server/src/services/`.
- *What I verified:* unit tests for the rules pass, and the threshold logic matches the documented 80% and 100% boundaries.
- *Outcome:* alerts and recommendations are generated automatically from resource data.

**4. React dashboard and screens**
- *How Code0 helped:* auth flow, protected routes, dashboard charts, resource list/form/detail pages, budgets, alerts and recommendations pages, light/dark theme, loading and error states.
- *What I verified:* the client production build succeeds; the API routes are covered by automated tests.
- *Outcome:* a responsive, usable UI.

**5. Tests and documentation**
- *How Code0 helped:* wrote the original 25 automated tests (18 server, 7 client) and the `docs/` pages.
- *What I verified:* ran all tests and both production builds. The tests are mostly validation, authentication, and unit-level tests; they are not database-backed.
- *Outcome:* passing test suites and written API / architecture / business-rule docs. (Two more tests were added later by the VS Code agent; see section 10.)

## 10. Review findings and fixes

After Code0 finished the original build, Claude's independent review (Stage 2) found the bugs below. The **VS Code AI agent** (Stage 3) fixed all four, and a second review confirmed them.

| # | Bug found in the Code0 build | Fix (VS Code AI agent) | Files changed | Test added |
|---|---|---|---|---|
| 1 | Root install failed because of the npm `workspaces` setting | Removed `workspaces`; root `test` and `build` scripts now use client and server npm prefixes | `package.json` | Prefix installs and both test suites pass |
| 2 | Idle alert and recommendation wording implied the rule applied only to virtual machines | Renamed the titles to **"Idle resource detected"** and **"Stop idle resource"** consistently | `alerts.service.ts`, `recommendations.service.ts`, `mock-data.ts`, `models.test.ts` | Existing seed-data test updated |
| 3 | Login and registration had no rate limit | Added `express-rate-limit`: 10 requests per 15 minutes per IP across both routes | `auth.routes.ts`, `server/package.json`, `server/package-lock.json` | `auth.routes.test.ts` verifies the 11th request returns 429 |
| 4 | Budget spend ignored the budget's month | Uses a resource's `costHistory` entry for the budget month, falling back to `monthlyCost` only for the **current** month | `budgets.controller.ts` | `budgets.controller.test.ts` verifies November spend of 40 and December spend of 80 |

**Re-verification after the fixes:** server 20/20 tests pass (was 18), client 7/7 pass, both production builds succeed, and root `npm test` runs both suites. The old idle alert and recommendation titles no longer appear in the source.

## 11. Known limitations

Remaining after the fixes in section 10:

- **Past and future budget months depend on `costHistory`.** Budgets are now month-aware, but only seed data carries cost history. A resource created through the UI has no history, so a budget for a past month shows 0 spend for it, and future months also show 0.
- **"Stopped" status cannot be set through the API.** Status is derived (Active / Idle); only seed data can be Stopped.
- **`GET /api/resources` refreshes idle status and alerts** (database writes on a read request). A scheduled job would be cleaner.
- **Tests are not database-backed.** Controller tests mock the models, so real MongoDB behaviour is not covered; there is no end-to-end test.
- **The `admin` role exists but is not enforced** anywhere yet.
- **Login rate limit is in-memory.** It is per server process, is shared by login and register, and would need a shared store (and `trust proxy`) behind a load balancer.
- No live cloud integration, email/chat notifications, forecasting or multi-tenant administration.
- Data is sample data and not financial advice.

## 12. Project structure

```
Cloud-Budget-Guardian/
├── client/            React + Vite + TypeScript + Tailwind
│   └── src/ (components, context, layout, pages, routes, services, types)
├── server/            Express + TypeScript + Mongoose
│   └── src/ (config, controllers, fixtures, middleware, models, routes,
│            services, utils, validations)
├── shared/            Shared types
├── docs/              API, architecture, business rules
└── tests/             Reserved for cross-module tests
```
