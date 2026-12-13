# nouvidades

## Project

- Goal ([README.md](./README.md)): Implementation of `https://tabnews.com.br` using AI.
- Stack: Next.js (App Router) with React in JavaScript.
- Tooling: ESLint (`eslint.config.mjs`) and Prettier (`.prettierrc`).

## Guidelines

- Keep implementations as simple as possible with minimal code, following modern Next.js App Router conventions.
- Avoid unused config files and unnecessary abstractions.
- Default git branch is `main` (`origin/main`).

## Testing

- Every route must have an e2e test in `tests/` (mirroring the route path) that starts the real server (`next start`) and requests it with real HTTP calls.
- E2e tests must run against the real database — no mocks. The Postgres container must be up (see README) and `DATABASE_URL` is read from the environment or `.env.development`.
- Tests must start and stop their own server on a free port, leaving no processes behind.

## Verification

- Run `npm run lint` to check ESLint rules.
- Run `npm run format:check` (or `npm run format` to write changes) to verify Prettier formatting.
- Run `npm run build` after code changes to verify the production build passes.
- Run `npm test` to build and run the e2e tests (requires the Postgres container running).
