# Coding Rules (FlashUSD V1)

## Table of Contents
- [Purpose](#purpose)
- [Scope](#scope)
- [Assumptions](#assumptions)
- [Security Rules](#security-rules)
- [Validation and Idempotency Rules](#validation-and-idempotency-rules)
- [Error Handling Contract](#error-handling-contract)
- [Transaction Integrity Rules](#transaction-integrity-rules)
- [Logging and Audit Rules](#logging-and-audit-rules)
- [API Versioning Rules](#api-versioning-rules)
- [Backward Compatibility Rules](#backward-compatibility-rules)
- [Performance Guardrails](#performance-guardrails)
- [Pre-Merge Checklist](#pre-merge-checklist)
- [Short Examples](#short-examples)

## Purpose
Đưa ra bộ quy tắc kỹ thuật bắt buộc để bảo vệ các tính chất cốt lõi: Speed first, Security by default, Borderless by design, Developer friendly, Transparent economics.

## Scope
- Áp dụng cho backend APIs, SDKs, dashboard services, async workers trong V1.

## Assumptions
- Mọi thao tác tạo payment/transfer/refund/payout đều có khả năng retry từ client/network.

## Security Rules
1. Mọi endpoint nhạy cảm phải có AuthN + AuthZ theo role/tenant.
2. API keys chỉ hiển thị đầy đủ duy nhất một lần khi tạo.
3. Secrets không được hardcode trong source hoặc test fixtures.
4. Webhook payload bắt buộc signature verification và replay-window check.
5. SQL phải qua parameterized queries/ORM guards, cấm string-concatenated SQL ở runtime.

## Validation and Idempotency Rules
1. Validate ở boundary với schema strict (required fields, enum, ranges).
2. Tất cả create endpoints bắt buộc `Idempotency-Key` (R-VAL-02).
3. Batch payout bắt buộc detect duplicates (R-VAL-03).
4. Trạng thái terminal không được mutate trực tiếp (R-STS-02).

## Error Handling Contract
- Error response JSON chuẩn:
```json
{
  "error": {
    "code": "STRING_CODE",
    "message": "Human readable message",
    "requestId": "req_...",
    "timestamp": "2026-07-23T10:15:00Z"
  }
}
```
- Quy tắc mapping:
  - 400: validation lỗi payload.
  - 401/403: auth/authz.
  - 404: resource không tồn tại trong scope actor.
  - 409: idempotency/conflict/state transition invalid.
  - 429: rate limit.
  - 5xx: internal/external dependency failures.

## Transaction Integrity Rules
1. State transitions phải được enforce bằng state machine.
2. Mọi transition lưu timestamp và actor/system source.
3. Money fields dùng decimal chính xác, cấm float binary cho persisted amounts.
4. Refund tổng cộng không vượt quá amount giao dịch gốc.
5. Async workers phải idempotent theo object ID + action.

## Logging and Audit Rules
1. Structured logs bắt buộc có `requestId`, `traceId`, `actorId`, `objectId` khi có.
2. Không log secrets, full API keys, private data nhạy cảm.
3. Audit log bắt buộc cho: key lifecycle, refund, policy changes, pause/resume controls.
4. Audit records immutable và truy vấn được cho điều tra (F-41).

## API Versioning Rules
1. URL versioning bắt buộc: `/v1/...`.
2. Breaking changes không được đưa vào `v1` mà không release chiến lược phiên bản mới.
3. Deprecation policy: thông báo trước + migration guide + sunset date rõ.

## Backward Compatibility Rules
1. Không xóa fields response đang public; chỉ additive changes.
2. Event payload cũ phải parse được ở consumer cũ trong thời gian hỗ trợ.
3. SDK APIs cũ chỉ deprecate, không remove trong minor versions.

## Performance Guardrails
1. p95 create payment/transfer API <= 500ms (không tính chain confirmation).
2. Webhook retry backoff exponential với jitter.
3. Queue lag monitoring phải có alert threshold.
4. N+1 queries bị cấm trên transaction list/detail endpoints.

## Pre-Merge Checklist
| Item | Required |
|---|---|
| Security-sensitive code path đã có tests và review bởi reviewer phù hợp | Yes |
| Validation + idempotency behavior có automated tests | Yes |
| Error contract không bị phá vỡ | Yes |
| Observability fields (`requestId`, `traceId`) đầy đủ | Yes |
| Migration/database changes có rollback plan | Yes |

## Short Examples
- Good idempotent create:
```ts
const existing = await idempotencyRepository.findByKey(key, merchantId);
if (existing) return existing.response;
```

- Bad non-idempotent create:
```ts
await paymentRepo.insert(input); // Missing idempotency check
```
