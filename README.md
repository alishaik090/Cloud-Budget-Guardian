# Cloud Budget Guardian

Cloud Budget Guardian is a full-stack cloud cost governance dashboard for monitoring resource spend, budgets, alerts, and optimization opportunities. Cloud usage is simulated until provider billing integrations are added.

## Requirements

- Node.js 20.19 or newer
- npm
- MongoDB 6 or newer (local or hosted)

## Development

Install dependencies:

```sh
npm install --prefix client
npm install --prefix server
```

Set up the API environment, then run each application in a separate terminal:

```powershell
Copy-Item server\.env.example server\.env
npm --prefix server run dev
npm --prefix client run dev
```

Set `MONGODB_URI` to your MongoDB connection string and replace `JWT_SECRET` with a random value of at least 32 characters. `SEED_DEMO_DATA=true` creates sample resources, a budget, alerts, and recommendations for newly registered users. Turn it off when you do not want demo records. Startup fails clearly when required configuration is missing, and demo seeding is blocked in production.

Vite proxies `/api` requests to `http://localhost:4000`. The API health check is available at `/api/health`. Never commit `.env` files.

## Project layout

- `client/` — React, Vite, TypeScript and Tailwind application
- `server/` — Express, TypeScript and MongoDB API
- `shared/` — shared API/domain contracts
- `docs/` — API and module documentation
- `tests/` — cross-module test support; focused tests live beside their modules

## Features

- JWT registration/login, protected pages and profile settings
- Responsive overview with cost trends, provider mix, budget usage, alerts, activity and savings opportunities
- Resource CRUD, search, filters, sorting, pagination, history and usage/health views
- Monthly budgets with 80% warning and 100% critical alert thresholds
- Alert resolution and idle-resource optimization recommendations
- Light/dark display preference and sample cloud infrastructure data

Resources are marked idle when CPU usage is below 10%, memory usage is below 20%, and last activity was more than seven days ago. Savings are estimated from the monthly cost of idle resources.

## API

The REST API routes and authentication requirements are listed in [`docs/api.md`](docs/api.md). Architecture and business rules are described in [`docs/architecture.md`](docs/architecture.md) and [`docs/business-rules.md`](docs/business-rules.md).

## Verification

```sh
npm --prefix client test -- --run
npm --prefix server test
npm --prefix client run build
npm --prefix server run build
```

## Limitations

AWS, Azure, and Google Cloud accounts are not connected. Data is seeded sample data and is not live billing, monitoring, or financial advice. Email/chat notifications, forecasting, and multi-tenant administration are not implemented.
