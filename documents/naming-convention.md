# Naming Convention (FlashUSD V1)

## Table of Contents
- [Purpose](#purpose)
- [Scope](#scope)
- [Assumptions](#assumptions)
- [General Rules](#general-rules)
- [Code and Files Naming](#code-and-files-naming)
- [API/Event/Database Naming](#apieventdatabase-naming)
- [Infrastructure and Workflow Naming](#infrastructure-and-workflow-naming)
- [Good vs Bad Examples](#good-vs-bad-examples)
- [Execution Checklist](#execution-checklist)

## Purpose
Chuẩn hóa đặt tên để code, API, event, dữ liệu và vận hành nhất quán xuyên suốt dự án.

## Scope
- Áp dụng cho toàn bộ artefacts kỹ thuật trong V1.

## Assumptions
- Monorepo TypeScript với frontend/backend/sdk.
- API theo REST versioned `/v1`.

## General Rules
- Tên phải mô tả domain intent, không mô tả implementation detail.
- Không viết tắt khó hiểu (`cfg`, `obj`, `tmp2`).
- Một khái niệm chỉ dùng một từ chuẩn trong toàn hệ thống.

## Code and Files Naming

### File/folder
- Folders: kebab-case (`payment-intents`, `webhook-delivery`).
- TypeScript source files: kebab-case (`create-payment-intent.service.ts`).
- Test files: `.spec.ts` hoặc `.test.ts` bám tên source.

### Variable/function/class/interface/type/enum
- Variables/functions: camelCase (`calculateNetAmount`).
- Constants: UPPER_SNAKE_CASE (`MAX_RETRY_ATTEMPTS`).
- Classes: PascalCase (`PaymentIntentService`).
- Interfaces: PascalCase không prefix `I` (`WebhookSignatureVerifier`).
- Types: PascalCase (`PaymentStatus`).
- Enums: PascalCase cho enum name, UPPER_SNAKE_CASE cho enum members khi cần external protocol.

## API/Event/Database Naming

### API endpoint naming
- Resource-based plural nouns.
- Version prefix: `/v1`.
- Examples:
  - `POST /v1/payments/intents`
  - `GET /v1/payments/intents/{intentId}`
  - `POST /v1/payouts/batches`

### Event/webhook naming
- Pattern: `domain.action` (lowercase dot-separated).
- Examples:
  - `payment.created`
  - `payment.confirmed`
  - `transfer.failed`
  - `payout.batch.completed`

### Database table/column/index naming
- Tables: snake_case plural (`payment_intents`, `webhook_deliveries`).
- Columns: snake_case (`created_at`, `merchant_id`, `idempotency_key`).
- PK: `id`.
- FK: `<referenced>_id`.
- Indexes: `idx_<table>_<columns>`.
- Unique constraints: `uq_<table>_<columns>`.

## Infrastructure and Workflow Naming

### Env vars
- UPPER_SNAKE_CASE theo prefix ứng dụng.
- Ví dụ: `FLASHUSD_API_PORT`, `FLASHUSD_DB_URL`, `FLASHUSD_WEBHOOK_SIGNING_SECRET`.

### Branch naming
- Pattern: `<type>/<ticket>-<short-description>`.
- Types: `feature`, `fix`, `chore`, `refactor`, `docs`, `release`.
- Ví dụ: `feature/ful-231-payment-link-expiry`.

## Good vs Bad Examples
- Good: `createPaymentIntent`, `payment.confirmed`, `payment_intents`.
- Bad: `doPay`, `PaymentConfirmedEventName`, `tblPaymentIntent`.

## Execution Checklist
| Checklist Item | Required |
|---|---|
| Endpoint names follow resource pattern | Yes |
| Event names follow `domain.action` | Yes |
| DB objects use snake_case consistently | Yes |
| No ambiguous abbreviations in business code | Yes |
| Branch name format validated in CI hook | Recommended |
