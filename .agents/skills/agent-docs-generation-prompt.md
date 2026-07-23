# Prompt giao cho Agent: Tạo bộ tài liệu chuẩn dự án FlashUSD

Bạn là Senior Solution Architect + Staff Engineer + Engineering Manager.
Nhiệm vụ của bạn là tạo bộ tài liệu kỹ thuật và quy trình cho dự án FlashUSD, bám sát ngữ cảnh đã có trong thư mục documents.

## Ngữ cảnh bắt buộc đọc trước khi viết

1. documents/project-vision.md
2. documents/system-functional-spec-v1.md

Bạn phải dùng đúng phạm vi V1 trong 2 tài liệu trên, không tự thêm scope ngoài V1 nếu chưa được nêu rõ.

## Mục tiêu đầu ra

Tạo đầy đủ các tài liệu sau và lưu trực tiếp vào thư mục documents:

1. documents/feature-details.md
2. documents/tech-stack.md
3. documents/coding-style.md
4. documents/design-system.md
5. documents/ui-ux-guideline.md
6. documents/naming-convention.md
7. documents/coding-rules.md
8. documents/review-process.md
9. documents/commit-convention.md
10. documents/quality-standards.md

## Yêu cầu chi tiết cho từng tài liệu

### 1) feature-details.md

Mô tả chi tiết từng tính năng trong V1, bám theo functional spec hiện tại.
Mỗi tính năng cần có:
- Mã tính năng (ví dụ F-10, F-21, R-VAL-02).
- Mục tiêu nghiệp vụ.
- Actor liên quan (End User, Merchant, Integrator, Admin).
- Input/Output.
- Luồng chính.
- Luồng lỗi/ngoại lệ.
- Validation rules.
- Trạng thái và lifecycle.
- Event/webhook phát sinh.
- Logging/audit yêu cầu.
- Tiêu chí hoàn thành (Definition of Done cho tính năng).

### 2) tech-stack.md

Đề xuất tech stack thực tế cho FlashUSD V1, có lý do chọn.
Bao gồm:
- Frontend web app.
- Backend API.
- SDK TS/JS.
- Cơ sở dữ liệu.
- Caching/queue/event.
- Observability (logging, metrics, tracing).
- Security components.
- CI/CD.
- Môi trường dev/staging/prod.
- Bảng so sánh nhanh lựa chọn chính vs phương án thay thế.

### 3) coding-style.md

Định nghĩa coding style chung cho đội.
Bao gồm:
- Nguyên tắc clean code.
- Quy tắc tổ chức file/module.
- Quy tắc viết hàm, class, interface, DTO.
- Quy tắc xử lý lỗi.
- Quy tắc comment/docstring.
- Quy tắc formatting + linting + static analysis.
- Ví dụ tốt/xấu (good vs bad).

### 4) design-system.md

Định nghĩa design system ở mức có thể triển khai.
Bao gồm:
- Design principles.
- Color tokens.
- Typography scale.
- Spacing scale.
- Border radius, shadow, elevation.
- Component foundations (Button, Input, Select, Modal, Toast, Table, Tabs, Badge, Card).
- State tokens (default/hover/focus/active/disabled/error/success/warning).
- Accessibility baseline.
- Guideline cho dark mode nếu có.

### 5) ui-ux-guideline.md

Đưa ra guideline UI/UX chi tiết cho sản phẩm thanh toán.
Bao gồm:
- Information architecture.
- Navigation patterns.
- Form design và validation UX.
- Transaction confirmation UX.
- Error states và recovery UX.
- Empty/loading/skeleton states.
- Notification patterns.
- Mobile responsive guideline.
- Accessibility checklist.
- Microcopy guideline.

Lưu ý: nội dung hiển thị UI mẫu (label, button text, placeholder, trạng thái) phải dùng tiếng Anh nhất quán.

### 6) naming-convention.md

Quy tắc đặt tên xuyên suốt dự án.
Bao gồm:
- File/folder naming.
- Variable/function/class/interface/type/enum naming.
- API endpoint naming.
- Event/webhook naming.
- Database table/column/index naming.
- Env var naming.
- Branch naming.
- Ví dụ đúng/sai.

### 7) coding-rules.md

Tập trung vào quy tắc kỹ thuật bắt buộc.
Bao gồm:
- Security coding rules.
- Validation & idempotency rules.
- Error handling contract.
- Transaction integrity rules.
- Logging/Audit rules.
- API versioning rules.
- Backward compatibility rules.
- Performance guardrails.
- Checklist trước khi merge.

### 8) review-process.md

Chuẩn hóa quy trình review code.
Bao gồm:
- Vai trò reviewer/author.
- Quy trình từ PR mở đến merge.
- SLA review.
- Checklist review theo mức độ ưu tiên (correctness, security, performance, maintainability).
- Quy tắc yêu cầu test evidence.
- Quy tắc xử lý comment/discussion.
- Điều kiện bắt buộc để approve.

### 9) commit-convention.md

Định nghĩa quy tắc commit thống nhất.
Bao gồm:
- Commit message convention (khuyến nghị Conventional Commits).
- Scope đặt tên theo module.
- Ví dụ commit tốt/xấu.
- Quy tắc tách commit nhỏ, atomic.
- Quy tắc khi squash/rebase.
- Mapping commit -> changelog.

### 10) quality-standards.md

Đưa ra tiêu chuẩn chất lượng đo được.
Bao gồm:
- Quality gates theo từng giai đoạn (local, PR, pre-release).
- Test pyramid và coverage target theo loại test.
- SLO/SLI liên quan reliability.
- Security baseline (dependency scanning, secret scanning, SAST).
- Performance baseline.
- Definition of Done ở cấp story/task.
- Definition of Ready ở cấp backlog item.

## Ràng buộc bắt buộc

1. Không ghi đè 2 file gốc hiện có:
- documents/project-vision.md
- documents/system-functional-spec-v1.md

2. Mỗi tài liệu phải có:
- Mục đích.
- Phạm vi áp dụng.
- Nội dung chính có cấu trúc rõ.
- Checklist áp dụng thực tế.
- Ví dụ minh họa ngắn gọn.

3. Viết theo văn phong kỹ thuật rõ ràng, hành động được, tránh chung chung.

4. Nếu có giả định, phải ghi rõ mục Assumptions.

5. Tất cả nội dung phải nhất quán với mục tiêu của FlashUSD:
- Speed first.
- Security by default.
- Borderless by design.
- Developer friendly.
- Transparent economics.

## Định dạng đầu ra

- Dùng Markdown.
- Mỗi file có TOC ngắn ở đầu tài liệu.
- Có bảng khi cần so sánh hoặc checklist.
- Không tạo thêm file ngoài 10 file yêu cầu (trừ khi thật sự cần, khi đó nêu lý do ở cuối).

## Tiêu chí hoàn thành

Bạn chỉ hoàn thành khi:
1. Đã tạo đủ 10 file đúng tên, đúng thư mục documents.
2. Nội dung mỗi file có chiều sâu, không phải template rỗng.
3. Có thể dùng ngay làm tiêu chuẩn vận hành cho team kỹ thuật FlashUSD.

Bắt đầu thực hiện ngay bây giờ.