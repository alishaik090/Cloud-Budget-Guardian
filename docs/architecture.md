# Architecture

## Applications

- `client/` is a React 19 + TypeScript SPA built by Vite. React Router protects signed-in routes, TanStack Query manages API state, Axios supplies the API client, and React Hook Form/Zod validate user input. Dashboard visualizations use Recharts.
- `server/` is an Express 5 + TypeScript API. Route modules connect validators, auth middleware and controllers; Mongoose models persist owner-scoped records in MongoDB.
- `shared/` contains domain types intended to remain transport-neutral. Client request/response types currently live in `client/src/types` while contracts evolve.

## Authentication and ownership

Registration hashes passwords with bcryptjs. Login returns a signed, expiring JWT. The browser keeps the token in session storage and sends it as a bearer token; sensitive routes query records using the subject from that token. Password hashes are excluded from default user queries and omitted from API responses.

## Local sample data

When `SEED_DEMO_DATA=true`, new accounts receive sample resource, budget, alert, and recommendation records. This is a local/demo convenience only; production startup explicitly rejects that setting. The app does not connect to any cloud provider.

## Error behavior

API failures use a consistent JSON `error` object. Validation, authentication, missing resources, duplicate keys and unexpected server errors receive appropriate HTTP status codes. The API logs unexpected failures and does not return their internal details.
