# Quality Standards (FlashUSD V1)

## Table of Contents
- [Purpose](#purpose)
- [Scope](#scope)
- [Assumptions](#assumptions)
- [Quality Gates by Stage](#quality-gates-by-stage)
- [Test Pyramid and Coverage Targets](#test-pyramid-and-coverage-targets)
- [Reliability SLI/SLO](#reliability-slislo)
- [Security Baseline](#security-baseline)
- [Performance Baseline](#performance-baseline)
- [Definition of Done](#definition-of-done)
- [Definition of Ready](#definition-of-ready)
- [Execution Checklist](#execution-checklist)
- [Short Examples](#short-examples)

## Purpose
Đặt tiêu chuẩn chất lượng đo được để đảm bảo FlashUSD V1 vận hành ổn định, an toàn, và phát triển bền vững.

## Scope
- Áp dụng cho tất cả thay đổi code, cấu hình, schema, API contract của V1.

## Assumptions
- SLO chính thức sẽ được chốt cuối theo mục D-03 trong spec; baseline dưới đây là mục tiêu vận hành.

## Quality Gates by Stage

| Stage | Mandatory Gates | Exit Criteria |
|---|---|---|
| Local | lint, typecheck, unit tests | Developer không push khi fail |
| PR | CI full suite + security scans + reviewer checks | Không còn `must-fix`, CI pass |
| Pre-release (staging) | integration tests, e2e smoke, migration checks, rollback drill | Release candidate đạt chuẩn |
| Production release | change approval + deployment checks + canary monitoring | No critical alert regression |

## Test Pyramid and Coverage Targets

| Test Type | Target Ratio | Coverage Target |
|---|---|---|
| Unit tests | 65-75% | >= 80% statements cho domain critical modules |
| Integration tests | 20-30% | 100% cho API contracts quan trọng (payment/transfer/refund/payout/webhook) |
| E2E/smoke tests | 5-10% | 100% cho luồng core: P2P send, merchant pay, webhook receive |

- Flaky tests rate mục tiêu: < 1%.
- Không merge nếu thiếu regression test cho bug đã tái hiện được.

## Reliability SLI/SLO

| Metric | SLI Definition | SLO Target |
|---|---|---|
| API availability | % request thành công ở layer gateway/app | 99.95% monthly |
| Create payment/transfer latency | p95 response time (không tính chain confirmation) | <= 500 ms |
| On-chain confirmation median | median từ submit đến confirmed | <= 5 seconds |
| End-to-end transaction success rate | % giao dịch thành công trên tổng giao dịch hợp lệ | >= 99.5% monthly |
| Webhook first-attempt success | % event delivered ở lần gửi đầu | >= 98% |
| Webhook eventual success | % event delivered sau retry | >= 99.9% |

## Security Baseline
1. Dependency scanning trên mọi PR.
2. Secret scanning trên repo + CI artifacts.
3. SAST tối thiểu cho backend và SDK.
4. Container image scanning trước deploy production.
5. High/Critical vulnerabilities phải được xử lý hoặc waive có phê duyệt bằng văn bản.

## Performance Baseline
1. Transaction list query p95 <= 300 ms cho page size chuẩn.
2. Payout batch processing throughput được benchmark theo kích thước batch chuẩn V1.
3. Queue lag cảnh báo khi vượt ngưỡng thiết lập (ví dụ 60s).
4. Capacity test staging tối thiểu mỗi chu kỳ release lớn.

## Definition of Done
- Story/Task chỉ Done khi:
  1. Chức năng đạt acceptance criteria.
  2. Automated tests pass + coverage không giảm dưới ngưỡng.
  3. Logging/metrics/tracing đã instrument đúng chuẩn.
  4. Security checks pass hoặc có risk acceptance hợp lệ.
  5. Documentation liên quan được cập nhật.

## Definition of Ready
- Backlog item chỉ Ready khi:
  1. Có business objective rõ.
  2. Có acceptance criteria measurable.
  3. Có phạm vi kỹ thuật và dependencies được xác định.
  4. Có test strategy sơ bộ.
  5. Không mâu thuẫn với scope V1 và product principles.

## Execution Checklist
| Checklist Item | Required |
|---|---|
| Quality gates được tự động hóa trong CI/CD | Yes |
| Coverage và test pyramid targets được theo dõi liên tục | Yes |
| SLI/SLO dashboards hiển thị realtime gần đúng | Yes |
| Security baseline scans chạy định kỳ | Yes |
| DoD/DoR dùng trong planning + review ceremony | Yes |

## Short Examples
- Good DoD evidence: PR link + test report + dashboard screenshot + rollout notes.
- Bad DoD evidence: "Tested locally" without logs or reproducible proof.
