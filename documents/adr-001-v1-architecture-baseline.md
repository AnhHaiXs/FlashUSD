# ADR-001: Kiến Trúc Nền Tảng FlashUSD V1

- Trạng thái: Approved
- Ngày: 2026-07-23
- Chủ sở hữu: Senior Solution Architect
- Phạm vi quyết định: Kiến trúc nền tảng FlashUSD V1 (P2P, merchant payment, API/SDK, webhook, dashboard vận hành)
- Đối tượng đọc: Product, Engineering, Security, Operations, Leadership

## 1. Quyết Định Điều Hành

FlashUSD V1 chính thức áp dụng Phương Án A: Modular Monolith theo domain + Asynchronous Workers + Transactional Outbox.

Quyết định này được chốt để đạt đồng thời 3 mục tiêu V1:
- Ra mắt nhanh và giảm độ phức tạp delivery
- Đảm bảo an toàn giao dịch ở mức payment-grade
- Vận hành ổn định với khả năng quan sát và điều tra đầy đủ

## 2. Bối Cảnh và Động Lực Kinh Doanh

FlashUSD V1 phải cung cấp:
- Trải nghiệm thanh toán USDC tức thì trên Arc cho người dùng và merchant
- Bề mặt tích hợp cho đối tác gồm REST API, webhook, SDK
- Năng lực vận hành gồm giám sát, điều tra sự cố, audit, và kiểm soát rủi ro

Ràng buộc chính:
- V1 chưa bao gồm KYC/AML nâng cao (được tách sang phase sau)
- Tốc độ delivery là ưu tiên chiến lược
- Hệ thống vẫn phải đáp ứng tiêu chuẩn cao về reliability và security do bản chất payment

Nguyên tắc sản phẩm định hướng kiến trúc:
- Speed first
- Security by default
- Borderless by design
- Developer friendly
- Transparent economics

## 3. Tuyên Bố Quyết Định

Phương Án A là kiến trúc chính thức duy nhất cho FlashUSD V1.

Không mở rộng phạm vi V1 sang topology phân tán phức tạp hơn trong giai đoạn này.

## 4. Lý Do Chọn Phương Án A

1. Nhanh nhất để đưa V1 vào sản xuất với rủi ro delivery thấp.
2. Dễ bảo toàn tính nhất quán trạng thái cho payment/transfer/refund/payout.
3. Giảm tải vận hành cho team giai đoạn đầu nhưng vẫn đáp ứng mục tiêu SLO.
4. Khớp đầy đủ các kiểm soát bắt buộc đã có trong tài liệu nội bộ:
- Idempotency cho create/retry flows
- Terminal state bất biến
- Webhook có ký số, chống replay, retry/DLQ
- Structured logs và audit trails đầy đủ
5. Vẫn giữ được khả năng mở rộng về sau thông qua domain boundaries rõ ràng và event contract chuẩn hóa ngay từ V1.

## 5. Baseline Kiến Trúc Được Phê Duyệt

### 5.1 Thành phần logic

- Frontend surfaces:
  - End-user payment experience
  - Merchant dashboard
  - Admin/operations console
- API layer:
  - REST v1
  - AuthN/AuthZ
  - Validation và idempotency guards
- Backend domain modules:
  - wallet
  - payment
  - transfer
  - refund
  - payout
  - webhook
  - admin
- Data layer:
  - PostgreSQL là nguồn sự thật cho transactional state
  - Read projection cho dashboard/reporting queries
- Async execution:
  - Queue-backed workers cho webhook delivery, payout processing, reconciliation, notifications
- Event publication reliability:
  - Transactional outbox + relay worker
- Platform controls:
  - Centralized logging, metrics, traces, alerting, immutable audit logs

### 5.2 Baseline phi chức năng (NFR)

- API availability mục tiêu: 99.95% theo tháng
- p95 create payment/transfer: <= 500 ms (không tính chain confirmation)
- Tỷ lệ giao dịch hợp lệ thành công end-to-end: >= 99.5% theo tháng
- Webhook eventual delivery: >= 99.9%
- Correlation bắt buộc trong telemetry: requestId, traceId, actorId, objectId

### 5.3 Baseline bảo mật

- Phân quyền theo role và tenant cho endpoint nhạy cảm
- API key lifecycle theo nguyên tắc one-time full reveal, lưu trữ an toàn at-rest
- Webhook signature verification + replay window check + duplicate handling
- Audit log bất biến cho key lifecycle, refund, policy changes, incident controls
- CI security gates bắt buộc: dependency scan, secret scan, SAST, image scan (nếu có)

## 6. Hệ Quả và Cam Kết Thực Thi

### 6.1 Giá trị đạt được

- Tăng tốc ra mắt V1 và giảm ma sát phối hợp release
- Tăng độ tin cậy nhất quán trạng thái giao dịch
- Giảm toil vận hành trong giai đoạn scale ban đầu
- Nâng khả năng điều tra sự cố và kiểm soát rủi ro

### 6.2 Rủi ro đã chấp nhận

- Khả năng scale độc lập từng domain chưa tối ưu như kiến trúc phân tán
- Nguy cơ coupling codebase nếu không giữ kỷ luật domain boundaries
- Cần tái đánh giá kiến trúc khi tải thực tế tăng mạnh

### 6.3 Guardrails bắt buộc

- Cấm truy cập chéo persistence giữa các domain ngoài interface được phê duyệt
- Mọi thay đổi phá vỡ boundary phải có ADR bổ sung
- Event/outbox contract được version hóa ngay từ V1
- Theo dõi queue lag và capacity theo SLO với ngưỡng cảnh báo rõ ràng

## 7. Các Quyết Định Còn Mở (Phải đóng trước Production Launch)

| ID | Quyết định còn mở | Owner | Hạn chốt | Mức ảnh hưởng nếu trễ | Tiêu chí đóng |
|---|---|---|---|---|---|
| D-01 | Tỷ trọng custody theo phân khúc (user-controlled vs developer-controlled) | Product + Wallet Lead | 2026-08-05 | Medium | Segment matrix được duyệt, onboarding flow chốt |
| D-02 | Chính sách refund theo merchant tier (partial/full limits, cutoff windows) | Product + Risk + Finance | 2026-08-07 | High | Policy document ký duyệt và mapping vào rule schema |
| D-03 | Mục tiêu tải (TPS peak, webhook events/min, payout batch profile) | Engineering + SRE | 2026-08-09 | High | Load model và performance budget được duyệt |
| D-04 | Yêu cầu data residency và tenant isolation theo khu vực | Security + Legal | 2026-08-12 | High | Compliance statement và architecture constraints được duyệt |
| D-05 | Chuẩn event contract (event envelope, versioning, compatibility) | Platform + Integrations | 2026-08-10 | Medium | Event standard được đóng băng với versioning rules |
| D-06 | Mục tiêu RTO/RPO và DR tier cho production V1 | SRE + Leadership | 2026-08-14 | High | DR objectives phê duyệt và có kế hoạch drill |
| D-07 | Phạm vi Arc-first cho V1 GA (không mở rộng scope ngoài phạm vi đã chốt) | Product + Architecture | 2026-08-06 | Medium | Scope statement được duyệt và phản ánh vào roadmap |

## 8. Governance Thực Thi (Không phải code)

- Mọi thay đổi kiến trúc V1 bắt buộc tham chiếu ADR này
- Bất kỳ ngoại lệ nào phải có:
  - Risk statement rõ ràng
  - Phê duyệt Architecture + Security + Operations
  - Rollback hoặc mitigation plan
- Quyết định nền tảng mới phải tạo ADR liên kết tới bản này

## 9. Approval Checklist

Các bên cần xác nhận đầy đủ trước khi coi là hoàn tất governance:

- Product xác nhận phù hợp phạm vi V1
- Engineering xác nhận khả thi kỹ thuật và timeline
- Security xác nhận đạt baseline kiểm soát
- Operations/SRE xác nhận mô hình observability và incident response
- Leadership xác nhận cost/risk posture

Kết quả phê duyệt:
- Decision: Approved
- Ngày hiệu lực: 2026-07-23

## 10. Cơ Sở Tham Chiếu

Bản ADR này dựa trên:
- Tài liệu nội bộ FlashUSD V1: functional specification, feature details, coding rules, quality standards, tech stack, project vision
- Tài liệu chính thức liên quan: Arc docs, Circle docs, idempotency/webhook reliability patterns, SLO alerting practices, API security guidance

---

### Tóm tắt cho Stakeholders

FlashUSD V1 chốt Phương Án A để đạt cân bằng tốt nhất giữa tốc độ ra mắt, an toàn giao dịch và năng lực vận hành. Đây là lựa chọn phù hợp nhất cho mục tiêu V1 hiện tại và đủ nền tảng để mở rộng có kiểm soát ở các giai đoạn sau.