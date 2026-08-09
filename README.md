# AnyPay

A payment-link app that hides blockchain complexity. Request $25. Get $25.

**Stack:** React SPA + Cloudflare Worker + D1 + Privy + Relay

**Docker is not required.**

## Prerequisites

- Node 22 (see `.nvmrc`)
- Cloudflare account
- Privy account (Phase 1+)
- Relay account (Phase 2+)

## Setup

```bash
nvm use
npm install
```

## Environment

Copy `.env.example` to `.env` and fill in `VITE_PRIVY_APP_ID`.

Set Worker secrets:

```bash
wrangler secret put PRIVY_APP_ID
wrangler secret put PRIVY_APP_SECRET
wrangler secret put RELAY_API_KEY
```

## Development

```bash
npm run dev
```

Opens Vite dev server with Worker. D1 is accessed remotely against `anypay-dev`.

## Database

Create the D1 databases:

```bash
wrangler d1 create anypay-dev
wrangler d1 create anypay-production
```

Update `wrangler.jsonc` with the database IDs, then:

```bash
npm run db:migrate:dev
```

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite + Worker dev server |
| `npm run build` | Build React SPA |
| `npm run typecheck` | TypeScript check |
| `npm test` | Run Vitest tests |
| `npm run deploy` | Deploy to Cloudflare |
| `npm run db:migrate:dev` | Run migrations on dev D1 |
| `npm run db:migrate:prod` | Run migrations on prod D1 |

## Architecture

```
React SPA → Cloudflare Worker → D1 / Privy / Relay
```

See PRD for full specification.
