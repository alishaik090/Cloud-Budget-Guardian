# REST API

The Express API listens on port `4000` by default. The Vite development server proxies `/api` to it.
All cloud-data endpoints require `Authorization: Bearer <token>` and scope records to the signed-in user. JSON errors use `{ "error": { "message": "...", "details": [] } }`.

## Health

`GET /api/health` returns `{ "status": "ok", "service": "cloud-budget-guardian-api" }`.

## Authentication

- `POST /api/auth/register` — create an account (`name`, `email`, and strong `password`)
- `POST /api/auth/login` — authenticate with `email` and `password`
- `GET /api/auth/profile` — return the authenticated profile

## Governance

- `GET /api/resources` — list with optional `search`, `provider`, `type`, `status`, `sortBy`, `order`, `page`, and `limit`; returns `data` and `pagination`
- `POST /api/resources` — create resource; `GET|PUT|DELETE /api/resources/:id` — get, update, or delete an owned resource
- `GET /api/budgets` — list monthly budgets; `POST /api/budgets` creates one with `month` (`YYYY-MM`) and `budgetLimit`; `PUT|DELETE /api/budgets/:id` updates or removes it
- `GET /api/alerts?resolved=true|false` — list alerts; `PATCH /api/alerts/:id` with `{ "resolved": true }` resolves an alert (false reopens it)
- `GET /api/recommendations` — list savings recommendations; idle compute recommendations are refreshed automatically
- `GET /api/dashboard` — summary metrics, spend charts, latest alerts/activity, and recommendations

All IDs are checked and record queries are scoped to the JWT subject. Resource fields include `resourceName`, `provider`, `type`, `region`, `monthlyCost`, `cpuUsage`, `memoryUsage`, `lastActive`, cost/usage history, and activity. The API derives resource status rather than trusting a client-supplied status.

The idle detector marks a resource idle when CPU is below 10%, memory below 20%, and last active more than seven days ago. Budget current spend is the sum of the owner's monthly estimated resource costs. Budget warnings are generated at 80% utilization and critical alerts at 100%; remaining budget is never negative.
