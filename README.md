# FlashUSD

FlashUSD V1 MVP implementation in a TypeScript monorepo:

- Backend: NestJS + Fastify (modular monolith by domain)
- Frontend: Next.js App Router + TanStack Query + Tailwind
- Data contracts: Prisma schema for PostgreSQL + in-memory runtime adapter for local MVP
- Reliability pattern: Transactional outbox + async webhook worker with retry/backoff + dead-letter state

## Monorepo

- `apps/web`: End-user, Merchant, Admin web surfaces
- `apps/api`: REST `/v1` backend modules and workers
- `packages/shared`: Shared contracts and types
- `packages/sdk-ts`: Minimal integrator SDK

## Local Development

1. Install dependencies:
	 - `pnpm install`
2. Start API:
	 - `pnpm dev:api`
3. Start Web:
	 - `pnpm dev:web`

Default API URL: `http://localhost:4000`
Default Web URL: `http://localhost:3000`

## Auth Tokens (MVP baseline)

Set in environment variables (see `.env.example`):

- User: `FLASHUSD_AUTH_USER_TOKEN`
- Merchant: `FLASHUSD_AUTH_MERCHANT_TOKEN`
- Admin: `FLASHUSD_AUTH_ADMIN_TOKEN`

## Quality Commands

- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm --filter @flashusd/api test:integration`
- `pnpm --filter @flashusd/api test:e2e`
- `pnpm build`

## Prisma

Schema location:

- `apps/api/prisma/schema.prisma`

Optional local DB flow:

- `pnpm --filter @flashusd/api prisma:generate`
- `pnpm --filter @flashusd/api prisma:migrate`
- `pnpm --filter @flashusd/api seed`

## Core Endpoints

- P2P:
	- `POST /v1/transfers/preview`
	- `POST /v1/transfers`
	- `GET /v1/transfers/{id}`
- Merchant:
	- `POST /v1/payments/intents`
	- `GET /v1/payments/intents/{id}`
	- `POST /v1/payments/intents/{id}/confirm`
- Webhook:
	- `POST /v1/webhooks/endpoints`
	- `GET /v1/webhooks/deliveries`
	- `GET /v1/webhooks/events/{eventId}`
- Admin:
	- `GET /v1/admin/transactions/search`
	- `GET /v1/admin/overview`