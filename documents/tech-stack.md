# Tech Stack Proposal (FlashUSD V1)

## Table of Contents
- [Purpose](#purpose)
- [Scope](#scope)
- [Assumptions](#assumptions)
- [Recommended Stack](#recommended-stack)
- [Environment Strategy](#environment-strategy)
- [Primary vs Alternatives](#primary-vs-alternatives)
- [Execution Checklist](#execution-checklist)
- [Short Examples](#short-examples)

## Purpose
Đề xuất stack kỹ thuật thực thi được cho FlashUSD V1 với trọng tâm tốc độ, an toàn, tích hợp dễ.

## Scope
- Áp dụng cho sản phẩm V1: P2P USDC, merchant payment, API/SDK, webhook, dashboard vận hành.
- Không bao gồm stack cho Phase 2 (KYC/AML engine nâng cao).

## Assumptions
- Đội ngũ ưu tiên TypeScript end-to-end để tăng tốc delivery.
- Mục tiêu triển khai cloud-native multi-env.
- Khối lượng V1 ở mức startup scale nhưng cần mở rộng nhanh.

## Recommended Stack

| Layer | Primary Choice | Why This Choice |
|---|---|---|
| Frontend Web App | Next.js (App Router) + TypeScript + TanStack Query + Tailwind CSS + shadcn/ui | SSR/ISR linh hoạt, DX tốt, UI build nhanh, typed full-stack |
| Backend API | NestJS (TypeScript) + Fastify adapter | Module hóa rõ, guard/interceptor tốt cho security + observability, hiệu năng cao hơn Express |
| SDK TS/JS | TypeScript + tsup + zod + typedoc | Build ESM/CJS, type-safe runtime validation, phát hành dễ dùng |
| Database | PostgreSQL 16 + Prisma ORM | ACID tốt cho payment state, schema migration rõ, query ổn định |
| Cache | Redis (managed) | Idempotency keys, short-lived session/cache, rate limit counters |
| Queue/Event | Redis Streams hoặc RabbitMQ (ưu tiên RabbitMQ nếu throughput cao) | Xử lý webhook retry, batch payout workers, tách async workloads |
| Object Storage | S3-compatible storage | Lưu báo cáo CSV export, artifacts tạm |
| Observability | OpenTelemetry + Prometheus + Grafana + Loki | Logs/metrics/traces thống nhất, điều tra nhanh |
| Security | Vault/KMS + WAF + secret scanning + dependency scanning | Security by default, quản trị secret đúng chuẩn |
| CI/CD | GitHub Actions + reusable workflows + environment protection | Tự động hóa build/test/scan/deploy, governance rõ |

### Frontend web app
- Framework: Next.js + TypeScript.
- UI state: React Hook Form + Zod cho form/payment validations.
- Data fetching: TanStack Query cho retry/cache tinh gọn.
- Auth session: HTTP-only secure cookie + rotating session token.

### Backend API
- API style: REST JSON, versioned `/v1`.
- AuthN/AuthZ: API key HMAC cho integrator, session/JWT cho dashboard users, RBAC cho admin/merchant.
- Idempotency: Redis + DB unique constraints.
- Stateful workflows: rõ ràng state machine cho transfer/payment/refund/payout.

### SDK TS/JS
- Public packages:
  - `@flashusd/sdk-core`
  - `@flashusd/sdk-webhook`
  - `@flashusd/sdk-node`
- Capabilities: request signing, idempotency headers, retry with backoff, webhook signature verification.

### Data layer
- PostgreSQL tables cốt lõi: accounts, wallets, payments, transfers, refunds, payout_batches, payout_items, webhook_deliveries, audit_logs.
- Migration: Prisma migrations có review bắt buộc.

### Caching/queue/event
- Redis:
  - idempotency key store (TTL).
  - rate-limit buckets.
  - short-lived payment session cache.
- RabbitMQ (hoặc Redis Streams):
  - webhook delivery queue.
  - payout batch processing queue.
  - dead-letter queue cho retry exhausted.

### Observability
- Logging: structured JSON logs với `requestId`, `traceId`, `actorId`, `objectId`.
- Metrics: API latency p50/p95/p99, success rate, queue lag, webhook delivery ratios.
- Tracing: OpenTelemetry spans xuyên API -> DB -> queue workers.

### Security components
- Secret management: HashiCorp Vault hoặc cloud KMS.
- API keys: chỉ hiển thị 1 lần lúc tạo, lưu hash/encrypted at rest.
- Webhook: HMAC-SHA256 signature + replay-window checks.
- Supply-chain: dependency pinning + SBOM + CVE scanning trong CI.

### CI/CD
- Pipeline stages:
  1. Lint + typecheck.
  2. Unit/integration tests.
  3. Security scans (SAST, dependency, secrets).
  4. Build artifacts + container image.
  5. Deploy staging, then production with manual approval.

## Environment Strategy

| Environment | Purpose | Data Policy | Deploy Trigger |
|---|---|---|---|
| Local | Feature development | Mock/test data only | Developer push |
| Dev | Team integration | Synthetic data | Merge to develop |
| Staging | Pre-prod validation | Production-like masked data | Release candidate |
| Production | Live traffic | Real customer data | Approved release |

- Runtime consistency: cùng major versions của Node/Postgres/Redis giữa staging và prod.
- Feature flags: rollout có kiểm soát cho merchant/integrator groups.

## Primary vs Alternatives

| Domain | Primary | Alternative | Trade-off Summary |
|---|---|---|---|
| Backend framework | NestJS + Fastify | Express + custom architecture | NestJS cấu trúc tốt hơn cho team scale; Express linh hoạt hơn nhưng governance khó |
| ORM | Prisma | TypeORM/Drizzle | Prisma migration DX tốt, typed client mạnh; Drizzle nhẹ hơn nhưng ecosystem nhỏ hơn |
| Queue | RabbitMQ | Kafka/Redis Streams | RabbitMQ phù hợp command/task retries; Kafka mạnh event streaming lớn nhưng vận hành nặng hơn cho V1 |
| Frontend UI | Tailwind + shadcn/ui | MUI/Chakra | Tailwind + shadcn tùy biến cao, bundle gọn; MUI nhanh nhưng dễ đồng dạng UI |
| CI/CD | GitHub Actions | GitLab CI/Azure DevOps | GH Actions phù hợp repo-hosting hiện đại; lựa chọn khác tốt nếu enterprise policy yêu cầu |

## Execution Checklist
| Checklist Item | Required |
|---|---|
| Kiến trúc API có idempotency + state machine rõ | Yes |
| Có queue + DLQ cho webhook và batch payout | Yes |
| Có metrics/traces/logging theo SLO mục tiêu | Yes |
| Có secrets/KMS + scanning pipeline | Yes |
| Có chiến lược môi trường local/dev/staging/prod | Yes |

## Short Examples
- API versioning example: `/v1/payments/intents`
- SDK usage example:
```ts
const client = new FlashUsdClient({ apiKey, apiSecret });
await client.payments.createIntent({ amount: "100.00", currency: "USDC" }, { idempotencyKey });
```
