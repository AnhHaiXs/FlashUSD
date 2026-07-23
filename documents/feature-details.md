# Feature Details (FlashUSD V1)

## Table of Contents
- [Purpose](#purpose)
- [Scope](#scope)
- [Assumptions](#assumptions)
- [Feature Catalogue](#feature-catalogue)
- [Cross-Feature Rules](#cross-feature-rules)
- [Execution Checklist](#execution-checklist)
- [Short Examples](#short-examples)

## Purpose
Mô tả chi tiết chức năng V1 ở mức có thể triển khai, test, review và vận hành.

## Scope
- Chỉ áp dụng cho phạm vi V1 đã nêu trong `system-functional-spec-v1.md`.
- Bao gồm các actor: End User, Merchant, Integrator, Admin/Operations.
- Không mở rộng ngoài V1 (không gồm KYC/AML nâng cao, multi-currency rails).

## Assumptions
- Arc là chain chính cho settlement USDC trong V1.
- Refund policy chi tiết theo loại merchant sẽ được chốt ở quyết định mở D-04.
- Alias resolution cho người nhận hoạt động theo danh sách alias được hệ thống hỗ trợ.

## Feature Catalogue

### F-01 Kết nối và tạo ví
- Business objective: Giảm friction onboarding bằng 2 cơ chế custody (user-controlled và developer-controlled).
- Actors: End User, Integrator.
- Input: wallet connection payload hoặc embedded wallet create request.
- Output: wallet profile, linked addresses, custody type, session token.
- Main flow:
  1. User chọn Connect Wallet hoặc Create Wallet.
  2. Hệ thống xác thực challenge/session.
  3. Lưu mapping user-account-walet(s).
  4. Trả hồ sơ ví và trạng thái phiên.
- Error/exception:
  - Wallet provider unavailable.
  - Signature challenge timeout.
  - Duplicate link conflict.
- Validation rules:
  - Địa chỉ ví hợp lệ theo chain format.
  - Một address không link trùng nhiều account cùng tenant.
- Status lifecycle: `initiated -> linked -> active` hoặc `initiated -> failed`.
- Events/webhooks: `wallet.linked`, `wallet.link.failed` (nội bộ hoặc tenant webhook nếu bật).
- Logging/audit:
  - Audit bắt buộc: actor, device, wallet address hash, custody type, timestamp.
  - Không log private key/secret.
- Definition of Done:
  - Pass luồng connect/create end-to-end.
  - Có test cho timeout + duplicate + invalid address.
  - Có audit record truy vấn được.

### F-02 Hồ sơ tài khoản
- Business objective: Cho phép người dùng quản trị profile hiển thị số tiền/phí minh bạch.
- Actors: End User.
- Input: update preferences (default network, amount display mode).
- Output: account profile snapshot.
- Main flow: fetch profile -> chỉnh sửa -> validate -> lưu -> phản hồi mới nhất.
- Error/exception: invalid preference value, unauthorized profile mutation.
- Validation rules: network trong allow-list, display mode thuộc enum.
- Status lifecycle: `active` (không state machine phức tạp).
- Events/webhooks: `account.profile.updated`.
- Logging/audit: ghi diff trước/sau cho field quan trọng.
- Definition of Done: update idempotent, phản hồi đọc-ghi nhất quán.

### F-03 Truy cập và bảo mật phiên
- Business objective: Kiểm soát truy cập an toàn theo thiết bị và ngữ cảnh rủi ro.
- Actors: End User, Admin.
- Input: login/logout/revoke session request.
- Output: session state + expiry metadata.
- Main flow: issue session -> refresh/expire -> optional admin revoke.
- Error/exception: invalid credential/challenge, revoked session reuse.
- Validation rules: token signature, expiry, device binding.
- Status lifecycle: `issued -> active -> expired|revoked`.
- Events/webhooks: `session.issued`, `session.revoked`.
- Logging/audit: phải có trace theo user/device/IP fingerprint.
- Definition of Done: admin revoke có hiệu lực tức thì (<60s propagation).

### F-10 Tạo yêu cầu chuyển P2P
- Business objective: Cho phép tạo transfer request nhanh, hiển thị phí trước xác nhận.
- Actors: End User.
- Input: recipient, amount, optional note, idempotency key.
- Output: transfer preview gồm estimated fee, net amount, validation result.
- Main flow:
  1. Nhập người nhận và số tiền.
  2. Validate recipient/amount/limit/balance.
  3. Tính phí và trả preview.
- Error/exception: insufficient balance, invalid recipient, over limit.
- Validation rules:
  - amount > 0, precision theo USDC decimals.
  - recipient format hợp lệ.
  - kiểm tra hạn mức theo account tier.
- Status lifecycle: `draft -> validated -> ready_for_submit`.
- Events/webhooks: `transfer.created` (nội bộ), chưa terminal.
- Logging/audit: log request hash, outcome code, latency.
- Definition of Done: preview chính xác và deterministic với cùng input.

### F-11 Thực thi chuyển P2P
- Business objective: Thực thi giao dịch và cập nhật realtime.
- Actors: End User.
- Input: transfer confirmation action.
- Output: transfer object + trạng thái `Created|Submitted|Confirmed|Failed`.
- Main flow: confirm -> submit on-chain -> update state stream -> notify sender/receiver.
- Error/exception: chain congestion, nonce conflict, revert.
- Validation rules: chỉ cho submit khi state `ready_for_submit`.
- Status lifecycle: `created -> submitted -> confirmed|failed`.
- Events/webhooks: `transfer.confirmed`, `transfer.failed`.
- Logging/audit: lưu tx hash, state transition timestamps (R-STS-03).
- Definition of Done: realtime status + terminal state bất biến (R-STS-02).

### F-12 Lịch sử và chi tiết giao dịch
- Business objective: Minh bạch giao dịch và hỗ trợ tra soát.
- Actors: End User, Merchant, Admin.
- Input: filters (time range, direction, status, amount range).
- Output: paginated transactions + detail timeline.
- Main flow: query filter -> return list -> open detail.
- Error/exception: invalid filter combinations, pagination cursor expired.
- Validation rules: time range hợp lệ, page size trong giới hạn.
- Status lifecycle: read-only projection từ state machine gốc.
- Events/webhooks: không phát thêm; tiêu thụ event store.
- Logging/audit: log query usage cho forensic.
- Definition of Done: truy vấn p95 đạt ngưỡng và có export đúng cột.

### F-13 Xác nhận nhận tiền tức thời
- Business objective: Cập nhật người nhận gần realtime.
- Actors: End User, Merchant (webhook consumer).
- Input: state transitions từ transfer/payment.
- Output: in-app notification + webhook.
- Main flow: state change -> fan-out notifications -> delivery tracking.
- Error/exception: push channel down, webhook endpoint timeout.
- Validation rules: chỉ phát event có signature hợp lệ.
- Status lifecycle: `queued -> delivered|retrying|dead_lettered`.
- Events/webhooks: `transfer.confirmed`, `payment.confirmed`, `payment.failed`.
- Logging/audit: lưu delivery attempts, response code, next retry schedule.
- Definition of Done: đạt SLO webhook first-attempt/final delivery.

### F-20 Payment link và checkout session
- Business objective: Merchant tạo link/session để thu USDC nhanh.
- Actors: Merchant, Integrator.
- Input: amount, currency=USDC, expiry, order metadata, idempotency key.
- Output: payment link URL hoặc checkout session ID.
- Main flow: validate -> create payment intent -> generate link/session.
- Error/exception: duplicate order id, invalid expiry.
- Validation rules: expiry > now, amount within merchant limit.
- Status lifecycle: `created -> active -> expired|cancelled|paid`.
- Events/webhooks: `payment.created`.
- Logging/audit: lưu merchant id, order reference hash, idempotency trace.
- Definition of Done: link mở được, session state nhất quán.

### F-21 Chấp nhận thanh toán merchant
- Business objective: Hoàn tất checkout với bảo vệ chống trùng.
- Actors: End User, Merchant.
- Input: payment session confirm request.
- Output: payment status và receipt metadata.
- Main flow: open checkout -> verify intent validity -> confirm payment -> final state.
- Error/exception: session expired, already paid, duplicate submit.
- Validation rules: bắt buộc idempotency và payment intent state guard.
- Status lifecycle: `active -> processing -> confirmed|failed|expired`.
- Events/webhooks: `payment.confirmed`, `payment.failed`.
- Logging/audit: lưu anti-duplicate decisions.
- Definition of Done: double-submit không tạo 2 thanh toán.

### F-22 Quyết toán và đối soát
- Business objective: Merchant đối soát giao dịch minh bạch theo ngày/đơn.
- Actors: Merchant, Admin.
- Input: date range, settlement status filters.
- Output: settlement reports, CSV export.
- Main flow: aggregate settled tx -> render dashboard -> export.
- Error/exception: report generation timeout, stale aggregate.
- Validation rules: report window max size, secure export authorization.
- Status lifecycle: `pending_settlement -> settled|failed_settlement`.
- Events/webhooks: `settlement.completed` (nội bộ V1 optional).
- Logging/audit: ai export gì, lúc nào, phạm vi nào.
- Definition of Done: số liệu dashboard khớp CSV (R-RPT-01).

### F-23 Hoàn tiền
- Business objective: Cho phép refund toàn phần/1 phần theo policy.
- Actors: Merchant, Admin.
- Input: original payment id, refund amount, reason, idempotency key.
- Output: refund object + lifecycle status.
- Main flow: validate transaction gốc + hạn mức -> create refund -> execute -> status updates.
- Error/exception: over-refund, original payment not eligible, policy violation.
- Validation rules:
  - refund amount <= refundable remaining.
  - payment gốc ở terminal success.
- Status lifecycle: `requested -> processing -> confirmed|failed`.
- Events/webhooks: `refund.created`, `refund.confirmed`, `refund.failed`.
- Logging/audit: bắt buộc lưu actor/reason/policy decision.
- Definition of Done: không vượt quá tổng tiền giao dịch gốc sau nhiều refund phần.

### F-30 Xác thực REST API
- Business objective: Bảo mật truy cập API cho Integrator.
- Actors: Integrator, Admin.
- Input: key create/rotate/revoke actions.
- Output: API credential metadata, key lifecycle state.
- Main flow: create key -> show one-time secret -> rotate/revoke.
- Error/exception: revoked key usage, invalid signature.
- Validation rules: role-based permission theo tenant.
- Status lifecycle: `active -> rotated|revoked|expired`.
- Events/webhooks: `api_key.created`, `api_key.revoked`.
- Logging/audit: tuân S-02; không lộ full key sau tạo.
- Definition of Done: key rotation không downtime client đã migrate đúng.

### F-31 Payment APIs
- Business objective: Cung cấp API full vòng đời payment intent.
- Actors: Integrator.
- Input: create/query/cancel/get detail requests.
- Output: typed payment intent responses.
- Main flow: authenticate -> validate -> persist -> respond machine-readable states.
- Error/exception: invalid state transition, unauthorized resource access.
- Validation rules: schema strict + idempotency (R-VAL-01/02).
- Status lifecycle: theo F-20/F-21.
- Events/webhooks: theo payment lifecycle.
- Logging/audit: correlation id bắt buộc trên mọi request.
- Definition of Done: OpenAPI contract và implementation đồng nhất.

### F-32 Batch payout API
- Business objective: Xử lý payout hàng loạt tin cậy và có báo cáo theo item.
- Actors: Integrator, Admin.
- Input: batch file hoặc direct payload, idempotency key.
- Output: batch summary + item results.
- Main flow: ingest -> schema validate -> dedupe -> process queue -> aggregate result.
- Error/exception: malformed file, duplicate item, partial failures.
- Validation rules: detect duplicate records (R-VAL-03), recipient format checks.
- Status lifecycle: `received -> validating -> processing -> completed|completed_with_errors|failed`.
- Events/webhooks: `payout.batch.completed`.
- Logging/audit: per-item error reason + retry history.
- Definition of Done: report có totals/success/fail + lỗi item-level (R-RPT-03).

### F-33 Webhook events
- Business objective: Cung cấp event-driven integration đáng tin cậy.
- Actors: Integrator, Admin.
- Input: webhook endpoint config + secret.
- Output: signed event payload + delivery logs.
- Main flow: event produced -> sign payload -> deliver -> retry/backoff -> DLQ.
- Error/exception: endpoint 5xx, signature mismatch at receiver.
- Validation rules: payload phải có event id/type/object id/timestamp/signature (R-EVT-01).
- Status lifecycle: `scheduled -> delivered|retrying|dead_lettered`.
- Events/webhooks: danh sách ở F-33 của spec.
- Logging/audit: lưu full delivery metadata, không log secret.
- Definition of Done: có event replay API (R-EVT-03), retry + DLQ (R-EVT-02).

### F-34 SDK TS/JS
- Business objective: Giảm chi phí tích hợp cho developer.
- Actors: Integrator/Developer.
- Input: api credentials, request params.
- Output: typed client methods + webhook verify utilities.
- Main flow: init SDK -> call APIs with built-in idempotency/retry -> parse typed response.
- Error/exception: network retries exhausted, signature verify fail.
- Validation rules: strict types cho request/response và headers bắt buộc.
- Status lifecycle: phiên bản SDK theo semver.
- Events/webhooks: helper verify cho event payloads.
- Logging/audit: SDK không log secret; hỗ trợ pluggable logger.
- Definition of Done: docs + examples + integration tests với sandbox.

### F-40 Dashboard vận hành
- Business objective: Quan sát health hệ thống realtime.
- Actors: Admin/Operations.
- Input: dashboard filters/time windows.
- Output: throughput, success rate, pending queue, error patterns.
- Main flow: fetch metrics -> visualize -> drill down.
- Error/exception: metrics lag, partial datasource failure.
- Validation rules: role-based access cho operational views.
- Status lifecycle: N/A (observability feature).
- Events/webhooks: alert events nội bộ.
- Logging/audit: audit truy cập dashboard nhạy cảm.
- Definition of Done: counter gần realtime (R-RPT-02).

### F-41 Điều tra giao dịch
- Business objective: Hỗ trợ điều tra nhanh khi sự cố.
- Actors: Admin/Operations.
- Input: tx id/wallet/merchant/status/time query.
- Output: timeline sự kiện + log liên quan.
- Main flow: search -> open trace -> correlate logs/events.
- Error/exception: missing correlation id cho legacy events (không chấp nhận ở V1).
- Validation rules: bắt buộc traceability đầy đủ cho transaction paths.
- Status lifecycle: N/A.
- Events/webhooks: internal incident events.
- Logging/audit: phải có immutable investigation logs.
- Definition of Done: thời gian điều tra MTTR giảm theo mục tiêu vận hành.

### F-42 Quản lý rule và hạn mức
- Business objective: Kiểm soát rủi ro theo policy mà không deploy code.
- Actors: Admin.
- Input: transfer limits, risk thresholds, region toggles.
- Output: versioned policy set.
- Main flow: create draft rule -> review -> activate -> monitor impact.
- Error/exception: conflicting rule precedence.
- Validation rules: hạn mức phải có min/max và effective time.
- Status lifecycle: `draft -> active -> superseded|disabled`.
- Events/webhooks: `policy.updated`.
- Logging/audit: lưu who/what/why cho mọi thay đổi policy.
- Definition of Done: rule change có rollback rõ ràng.

### F-43 Điều khiển sự cố
- Business objective: Cho phép giảm blast radius khi có sự cố.
- Actors: Admin/Operations.
- Input: pause/resume command theo scope.
- Output: control-plane state + maintenance notice.
- Main flow: detect incident -> scope pause -> monitor -> resume.
- Error/exception: unauthorized emergency command.
- Validation rules: dual-approval cho phạm vi global pause (khuyến nghị vận hành).
- Status lifecycle: `normal -> paused(scoped) -> resumed`.
- Events/webhooks: `incident.pause.activated`, `incident.resume.activated`.
- Logging/audit: bắt buộc lưu incident ticket reference.
- Definition of Done: pause/resume có hiệu lực, được audit, và truyền thông tới stakeholder.

## Cross-Feature Rules
- R-VAL-01/02/03 áp dụng cho toàn bộ create endpoints và batch flows.
- R-STS-01/02/03 áp dụng cho payment/transfer/refund/payout stateful resources.
- R-EVT-01/02/03 áp dụng cho toàn bộ webhook lifecycle.
- S-01..S-04 là baseline không được waive trong V1.

## Execution Checklist
| Checklist Item | Owner | Required |
|---|---|---|
| Có API contract + state machine rõ cho feature | Backend | Yes |
| Có mapping event/webhook cho mọi terminal transitions | Backend/Platform | Yes |
| Có audit log fields đúng chuẩn | Backend/Sec | Yes |
| Có test happy path + failure path + idempotency | Dev/QA | Yes |
| Có dashboard/observability hooks cho vận hành | SRE/Ops | Yes |

## Short Examples
- Good error payload:
```json
{
  "error": {
    "code": "PAYMENT_STATE_INVALID",
    "message": "Payment intent cannot be cancelled in terminal state",
    "requestId": "req_01J...",
    "timestamp": "2026-07-23T10:15:00Z"
  }
}
```

- Good webhook envelope:
```json
{
  "eventId": "evt_01J...",
  "eventType": "payment.confirmed",
  "objectId": "pay_01J...",
  "timestamp": "2026-07-23T10:15:00Z",
  "signature": "v1=..."
}
```
