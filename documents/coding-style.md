# Coding Style Guide (FlashUSD V1)

## Table of Contents
- [Purpose](#purpose)
- [Scope](#scope)
- [Assumptions](#assumptions)
- [Core Principles](#core-principles)
- [Structure Rules](#structure-rules)
- [Function/Class/DTO Rules](#functionclassdto-rules)
- [Error Handling Rules](#error-handling-rules)
- [Comment and Doc Rules](#comment-and-doc-rules)
- [Formatting and Static Analysis](#formatting-and-static-analysis)
- [Good vs Bad Examples](#good-vs-bad-examples)
- [Execution Checklist](#execution-checklist)

## Purpose
Thống nhất style code để tăng tốc review, giảm lỗi production, và giữ codebase dễ mở rộng.

## Scope
- Áp dụng cho backend API, SDK TS/JS, frontend web app trong V1.

## Assumptions
- Ngôn ngữ chính là TypeScript.
- Monorepo gồm nhiều package/app modules.

## Core Principles
- Readability over cleverness.
- Explicit contracts over implicit behavior.
- Fail fast with meaningful errors.
- Security-sensitive paths must be obvious.
- Business logic không nằm trong controller/view layer.

## Structure Rules
- Theo bounded context modules: `wallet`, `payment`, `transfer`, `payout`, `webhook`, `admin`.
- Layering backend:
  - `controller` (transport)
  - `service` (use case)
  - `domain` (entities, state transitions)
  - `repository` (persistence)
  - `infra` (queue, cache, clients)
- Không import chéo vòng giữa modules.

## Function/Class/DTO Rules
- Function:
  - Tên động từ rõ nghĩa.
  - Tối đa ~40 dòng cho business function; tách hàm phụ nếu dài hơn.
  - Không quá 4 tham số trực tiếp; dùng object param.
- Class:
  - Single responsibility.
  - Constructor injection cho dependency.
- Interface/Type:
  - Dùng `interface` cho contract mở rộng.
  - Dùng `type` cho union/composition.
- DTO:
  - Input DTO phải có validation schema.
  - Output DTO không lộ fields nhạy cảm.

## Error Handling Rules
- Dùng error taxonomy chuẩn:
  - `ValidationError`
  - `AuthError`
  - `PermissionError`
  - `ConflictError`
  - `ExternalDependencyError`
  - `InternalError`
- Mọi lỗi API response đều có: `code`, `message`, `requestId`, `timestamp`.
- Không swallow exception; luôn log có ngữ cảnh.
- Terminal state mutation invalid phải trả lỗi trạng thái rõ ràng.

## Comment and Doc Rules
- Chỉ comment cho quyết định khó, rule nghiệp vụ quan trọng, hoặc workaround bắt buộc.
- Tránh comment mô tả điều hiển nhiên.
- Public methods trong SDK cần docstring có ví dụ ngắn.
- Viết ADR ngắn cho quyết định kiến trúc ảnh hưởng nhiều module.

## Formatting and Static Analysis
- Formatter: Prettier (single source of truth).
- Lint: ESLint strict + security plugin.
- Type safety: `tsconfig` strict mode bật đầy đủ.
- Static checks bắt buộc trong CI:
  - lint
  - typecheck
  - unit tests

## Good vs Bad Examples

Good:
```ts
export async function createPaymentIntent(input: CreatePaymentIntentInput): Promise<PaymentIntentDto> {
  validateCreatePaymentIntent(input);
  const idempotent = await idempotencyGuard.ensureUnique(input.idempotencyKey, input.merchantId);
  if (!idempotent) throw new ConflictError("DUPLICATE_REQUEST", "Request already processed");

  const intent = await paymentService.createIntent(input);
  return mapToPaymentIntentDto(intent);
}
```

Bad:
```ts
export async function create(data: any) {
  try {
    return await db.insert(data);
  } catch (e) {
    return null;
  }
}
```

## Execution Checklist
| Checklist Item | Required |
|---|---|
| Mỗi module tách rõ controller/service/repository | Yes |
| Không dùng `any` ở code nghiệp vụ | Yes |
| Lỗi API trả theo cấu trúc thống nhất | Yes |
| Validation ở boundary và test được | Yes |
| ESLint + Prettier + typecheck pass | Yes |
