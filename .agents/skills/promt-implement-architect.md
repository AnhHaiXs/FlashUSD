Bạn là Senior Fullstack Architect + Staff Engineer.
Hãy implement code cho dự án FlashUSD theo mức MVP kiến trúc, nhưng backend phải đạt production-ready baseline.

Nguồn yêu cầu duy nhất là bộ tài liệu dự án đã cung cấp. Không tự ý mở rộng scope ra ngoài V1 trừ khi thật sự cần để chạy được end-to-end.

Mục tiêu:
- Xây dựng nền tảng kiến trúc cơ bản đầy đủ backend + frontend.
- Phân rã module rõ ràng theo domain.
- Hoàn thiện 3 flow core:
  1) P2P transfer
  2) Merchant payment link/checkout
  3) Webhook delivery với retry/backoff + dead-letter handling
- Bảo đảm tính nhất quán trạng thái, idempotency, và observability cơ bản.

Ràng buộc kiến trúc bắt buộc:
- Kiến trúc: Modular Monolith theo domain + Async Workers + Transactional Outbox.
- API: REST versioned /v1.
- Tách lớp backend rõ: controller, service/use-case, domain, repository, infra.
- Cấm coupling chéo domain qua persistence; chỉ giao tiếp qua contract/interface nội bộ.
- State machine cho payment/transfer/refund/payout; terminal state không được mutate.
- Idempotency bắt buộc cho mọi create endpoints.

Stack kỹ thuật mục tiêu:
- Frontend: Next.js + TypeScript + TanStack Query + Tailwind + component system nhất quán.
- Backend: NestJS + Fastify + TypeScript strict.
- Data: PostgreSQL + Prisma.
- Cache/queue: Redis (idempotency/cache) + queue cho worker.
- API contract: OpenAPI.
- Observability cơ bản: structured logs + metrics/tracing hooks.
- CI: lint + typecheck + test.

Phạm vi implement cụ thể:

1) Monorepo structure
- Tạo cấu trúc rõ cho:
  - apps/web (frontend)
  - apps/api (backend)
  - packages/sdk-ts (SDK tối thiểu cho integrator)
  - packages/shared (types/contracts/utils)
- Thiết lập scripts chuẩn để chạy local/dev/test/build.

2) Backend modules
- Bắt buộc có các domain module:
  - wallet
  - payment
  - transfer
  - refund
  - payout
  - webhook
  - admin
- Trong MVP, implement sâu cho 3 flow core; các module còn lại có skeleton + contract + placeholder handlers hợp lệ.
- Có transactional outbox + relay worker cho event publication reliability.
- Có webhook module:
  - ký payload
  - retry exponential backoff + jitter
  - dead-letter path
  - log delivery attempts
- Có error contract thống nhất:
  - code, message, requestId, timestamp
- Có auth/authz baseline cho endpoints nhạy cảm.
- API key handling theo nguyên tắc one-time reveal và lưu an toàn (không plaintext).

3) Frontend scope (3 surfaces)
- End-user surface:
  - Send USDC (P2P form + confirmation + realtime status)
  - Transaction history cơ bản
- Merchant surface:
  - Create payment link
  - Checkout status / payment list cơ bản
- Admin surface:
  - Operations overview cơ bản
  - Transaction investigation cơ bản
- UI text phải dùng English 100%.
- Confirmation UX bắt buộc hiển thị recipient, gross amount, estimated fee, net amount trước submit.
- Responsive tối thiểu desktop + mobile.

4) API endpoints tối thiểu cần chạy được
- P2P:
  - POST /v1/transfers/preview
  - POST /v1/transfers
  - GET /v1/transfers/{id}
- Merchant:
  - POST /v1/payments/intents
  - GET /v1/payments/intents/{id}
  - POST /v1/payments/intents/{id}/confirm (hoặc checkout equivalent)
- Webhook:
  - cấu hình endpoint
  - phát sự kiện payment/transfer terminal states
  - retry + DLQ
- Admin:
  - GET /v1/admin/transactions/search (mức cơ bản)
- Tất cả create endpoints phải hỗ trợ Idempotency-Key.

5) Data model tối thiểu
- Bảng/collection cho:
  - accounts, wallets
  - payments, transfers, refunds
  - payout_batches, payout_items
  - webhook_deliveries
  - outbox_events
  - audit_logs
- Money fields dùng decimal chính xác, không dùng float nhị phân cho persisted amount.

6) Quality & testing
- Bắt buộc có:
  - unit tests cho domain service trọng yếu
  - integration tests cho API contracts của 3 flow core
  - smoke e2e tối thiểu cho:
    - P2P send
    - Merchant pay flow
    - Webhook eventual delivery
- CI pipeline chạy: lint, typecheck, tests.
- Cung cấp seed data để demo các flow chính.

7) Output yêu cầu từ agent
- Tạo code trực tiếp, không chỉ mô tả.
- Sau khi hoàn thành, xuất:
  - cây module cuối cùng
  - danh sách endpoint + trạng thái implement
  - danh sách migration/schema đã thêm
  - cách chạy local từng service
  - test evidence (những gì đã chạy/đã pass)
  - các phần đang để TODO (nếu có) và lý do
- Nếu có quyết định chưa rõ từ tài liệu, nêu giả định ngắn gọn rồi tiếp tục implement, không dừng giữa chừng.

Nguyên tắc làm việc:
- Ưu tiên minimal nhưng đúng kiến trúc.
- Không over-engineer ngoài phạm vi MVP.
- Mọi thay đổi phải truy vết được theo domain boundaries và coding standards.