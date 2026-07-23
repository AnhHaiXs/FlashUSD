# Review Process (FlashUSD V1)

## Table of Contents
- [Purpose](#purpose)
- [Scope](#scope)
- [Assumptions](#assumptions)
- [Roles and Responsibilities](#roles-and-responsibilities)
- [PR Flow](#pr-flow)
- [Review SLA](#review-sla)
- [Priority-Based Review Checklist](#priority-based-review-checklist)
- [Test Evidence Rules](#test-evidence-rules)
- [Comment and Discussion Rules](#comment-and-discussion-rules)
- [Approval Criteria](#approval-criteria)
- [Execution Checklist](#execution-checklist)
- [Short Examples](#short-examples)

## Purpose
Chuẩn hóa quy trình review để tăng chất lượng thay đổi, giảm regression, và giữ tốc độ delivery bền vững.

## Scope
- Áp dụng cho mọi PR trong backend, frontend, SDK, infra config của V1.

## Assumptions
- Team dùng GitHub Pull Requests.
- CI bắt buộc chạy tự động cho mỗi PR.

## Roles and Responsibilities
- Author:
  - Tách PR nhỏ, mô tả rõ mục tiêu, rủi ro, test evidence.
  - Chủ động trả lời comment và cập nhật code.
- Reviewer:
  - Tập trung correctness, security, performance, maintainability.
  - Đưa feedback cụ thể, action-oriented.
- Tech Lead/Approver:
  - Quyết định cuối cho thay đổi high-risk.
  - Bảo đảm policy và standards được tuân thủ.

## PR Flow
1. Author tạo PR với template chuẩn.
2. CI chạy lint/typecheck/tests/security scan.
3. Reviewer review theo checklist ưu tiên.
4. Author xử lý feedback và push updates.
5. Reviewer re-check các thread quan trọng.
6. Approve khi đạt đủ điều kiện; merge theo policy.

## Review SLA

| PR Type | First Response SLA | Final Decision SLA |
|---|---|---|
| Small (<=300 LOC changed) | 4 business hours | 1 business day |
| Medium (301-800 LOC changed) | 8 business hours | 2 business days |
| Large (>800 LOC changed) | 1 business day | 3 business days |
| Critical hotfix | 1 hour | Same day |

## Priority-Based Review Checklist

### P0 Correctness
- Logic có đúng với functional spec V1 không.
- State transitions có vi phạm terminal-state rules không.
- Idempotency có được xử lý đầy đủ không.

### P0 Security
- Có rò rỉ secret/data nhạy cảm không.
- AuthZ kiểm tra đúng scope actor/tenant chưa.
- Webhook signature verify và replay guard đã có chưa.

### P1 Performance
- Có nguy cơ N+1 queries, lock contention, queue bottleneck không.
- Chỉ số latency/throughput có dấu hiệu vượt guardrails không.

### P1 Maintainability
- Module boundaries rõ ràng.
- Naming nhất quán.
- Tests readable và không flaky.

## Test Evidence Rules
- PR bắt buộc đính kèm:
  - unit test results.
  - integration test results (khi đụng API/DB/queue).
  - screenshot/video cho thay đổi UI.
- Với bug fix production:
  - phải có regression test trước khi merge.

## Comment and Discussion Rules
- Mỗi comment phân loại rõ:
  - `must-fix`
  - `should-fix`
  - `nit`
  - `question`
- Author phải phản hồi mọi `must-fix` trước approve.
- Thread chỉ resolve khi:
  - code đã sửa, hoặc
  - có quyết định rõ ràng được đồng thuận.

## Approval Criteria
- CI xanh hoàn toàn.
- Không còn `must-fix` unresolved.
- Có tối thiểu 1 approval từ reviewer phù hợp domain.
- Với thay đổi payment/security-critical: cần 2 approvals (bao gồm 1 senior reviewer).

## Execution Checklist
| Checklist Item | Required |
|---|---|
| PR description có mục tiêu + rủi ro + test evidence | Yes |
| Review theo ưu tiên P0/P1 | Yes |
| `must-fix` được xử lý trước approve | Yes |
| Approval count đúng theo risk level | Yes |
| Merge strategy theo policy team | Yes |

## Short Examples
- Good review comment: `must-fix: Missing idempotency check in POST /v1/payments/intents can create duplicate charges under client retries.`
- Bad review comment: `This looks weird.`
