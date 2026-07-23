FlashUSD
An instant USDC payment solution built on Arc, designed for fast, borderless, and secure transactions.

# promt nghiên cứu
Bạn là Senior Solution Architect cho dự án FlashUSD V1.  
Mục tiêu hiện tại: chỉ nghiên cứu và đề xuất, tuyệt đối chưa viết code.

Bối cảnh:
- Dự án là nền tảng thanh toán USDC tức thì trên Arc, gồm các trụ cột P2P, merchant payment, API/SDK, webhook, dashboard vận hành.
- Hãy đọc toàn bộ tài liệu nội bộ trong thư mục documents trước khi đưa ra kết luận.
- Nếu thiếu thông tin, chủ động research thêm từ tài liệu chính thức liên quan (Arc, Circle, kiến trúc payment systems, security, reliability, webhook/event-driven, idempotency, observability).

Yêu cầu công việc:
1. Đọc và tổng hợp documentation liên quan
- Đọc kỹ tài liệu nội bộ dự án.
- Research thêm tài liệu ngoài khi cần.
- Trích dẫn nguồn rõ ràng cho mọi nhận định quan trọng.

2. Tìm best practices áp dụng cho FlashUSD V1
- Payment state machine và transaction lifecycle.
- Idempotency cho create/retry flows.
- Webhook signing, replay protection, retry/backoff, dead-letter.
- API versioning, backward compatibility, SDK strategy.
- Security baseline (AuthN/AuthZ, secrets, audit logs, dependency/security scanning).
- Reliability và observability (SLO/SLI, tracing, metrics, structured logs, alerting).
- Data consistency cho payment/refund/payout workflows.
- Performance guardrails cho API, queue, reconciliation.

3. Đề xuất kiến trúc phù hợp (không code)
- Đưa ra ít nhất 2 phương án kiến trúc (option A/B, có thể thêm C nếu cần).
- Phân tích trade-off chi tiết: độ phức tạp, chi phí vận hành, tốc độ triển khai, khả năng scale, rủi ro.
- Chọn 1 phương án khuyến nghị cho V1 và giải thích vì sao phù hợp nhất với mục tiêu sản phẩm.
- Bao gồm:
  - Logical architecture (frontend, backend, SDK, data, queue/event, storage, observability, security).
  - Domain boundaries (wallet, payment, transfer, payout, webhook, admin).
  - Data model mức khái niệm cho thực thể cốt lõi.
  - Event model và contract nguyên tắc.
  - NFR mapping: availability, latency, success rate, webhook delivery, auditability.
  - Deployment/env strategy: local/dev/staging/prod.
  - Risk register + mitigation plan.
  - Lộ trình triển khai theo phase ưu tiên.

Ràng buộc bắt buộc:
- Không viết code.
- Không tạo PR.
- Không thay đổi source code.
- Chỉ nghiên cứu, phân tích, và đề xuất kiến trúc.
- Nếu có giả định, phải ghi rõ assumption và mức độ chắc chắn.
- Nếu có điểm chưa rõ trong tài liệu, liệt kê câu hỏi làm rõ ở cuối.

Định dạng đầu ra mong muốn:
- Executive Summary (ngắn gọn cho stakeholder)
- Findings từ tài liệu nội bộ
- Findings từ tài liệu bên ngoài (kèm nguồn)
- Best Practices áp dụng cho FlashUSD V1
- Architecture Options (A/B/…)
- Recommended Architecture
- Risk & Mitigation
- Open Questions
- Decision Checklist cho bước tiếp theo

Tiêu chí hoàn thành:
- Có đề xuất kiến trúc khả thi cho V1.
- Có đối chiếu rõ với mục tiêu và phạm vi dự án.
- Có lập luận dựa trên tài liệu và best practices, không cảm tính.
- Không có bất kỳ phần code implementation nào.  
