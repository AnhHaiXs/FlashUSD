# FlashUSD Functional Specification (V1)

## 1. Mục đích và phạm vi

Tài liệu này phân rã vision của FlashUSD thành các chức năng hệ thống cụ thể cho giai đoạn V1.

Phạm vi V1 gồm đủ 3 trụ cột:
- Chuyển USDC P2P cho người dùng cá nhân.
- Thanh toán merchant và đối soát.
- Nền tảng API/SDK thanh toán cho đối tác fintech.

Vai trò người dùng trong V1:
- End User.
- Merchant.
- Developer/Integrator.
- Admin/Operations.

Giả định đã chốt cho V1:
- Định hướng triển khai global-first.
- Mô hình ví hỗn hợp (user-controlled và developer-controlled).
- Bề mặt tích hợp gồm REST API, webhook events, SDK TS/JS, dashboard quản trị, và batch payout API.
- Luồng KYC/AML nâng cao chưa đưa vào V1, chuyển sang phase sau.

## 2. Phân rã chức năng hệ thống

### 2.1 Miền Ví và Định danh

F-01. Kết nối và tạo ví
- End User có thể kết nối ví sẵn có hoặc tạo hồ sơ ví mới.
- Hệ thống hỗ trợ cả hai cơ chế custody:
  - User-controlled wallet session flow.
  - Developer-controlled wallet cho embedded experience.

F-02. Hồ sơ tài khoản
- Người dùng xem được thông tin tài khoản, địa chỉ ví đã liên kết, mạng mặc định.
- Người dùng thiết lập cách hiển thị số tiền/phí theo tùy chọn.

F-03. Truy cập và bảo mật phiên
- Hệ thống hỗ trợ đăng nhập, đăng xuất, hết hạn phiên, thu hồi phiên theo thiết bị.
- Admin có thể buộc vô hiệu phiên khi phát hiện rủi ro.

### 2.2 Miền Thanh toán lõi

F-10. Tạo yêu cầu chuyển P2P
- Sender nhập người nhận (địa chỉ ví hoặc alias được hỗ trợ), số tiền, ghi chú tùy chọn.
- Hệ thống kiểm tra định dạng người nhận, số dư, phí ước tính, hạn mức.
- Hệ thống trả về màn hình xác nhận trước khi gửi.

F-11. Thực thi chuyển P2P
- Sender xác nhận giao dịch.
- Hệ thống gửi giao dịch lên Arc.
- Hệ thống trả trạng thái theo thời gian thực:
  - Created.
  - Submitted.
  - Confirmed.
  - Failed.

F-12. Lịch sử và chi tiết giao dịch
- Người dùng lọc lịch sử theo thời gian, chiều giao dịch, trạng thái, khoảng tiền.
- Người dùng xem chi tiết: hash, thời gian, phí, timeline trạng thái.

F-13. Xác nhận nhận tiền tức thời
- Người nhận nhận thông báo gần như tức thời khi trạng thái thay đổi.
- Kênh thông báo: in-app và webhook (với tài khoản doanh nghiệp).

### 2.3 Miền Thanh toán Merchant

F-20. Payment link và checkout session
- Merchant tạo yêu cầu thanh toán gồm số tiền, USDC, thời hạn, metadata đơn hàng.
- Hệ thống sinh payment link hoặc checkout session ID.

F-21. Chấp nhận thanh toán merchant
- End User mở link và xác nhận thanh toán.
- Hệ thống kiểm tra số tiền, thời hạn, trạng thái payment intent.
- Hệ thống chống xử lý trùng bằng idempotency.

F-22. Quyết toán và đối soát
- Merchant xem giao dịch đã settle theo ngày/đơn/trạng thái.
- Hệ thống hỗ trợ xuất dữ liệu đối soát phục vụ kế toán.

F-23. Hoàn tiền
- Merchant tạo yêu cầu refund (toàn phần hoặc một phần theo policy).
- Hệ thống kiểm tra hạn mức hoàn tiền và trạng thái giao dịch gốc.
- Hệ thống theo dõi vòng đời hoàn tiền và cập nhật trạng thái.

### 2.4 Miền API và SDK cho tích hợp

F-30. Xác thực REST API
- Integrator lấy thông tin xác thực API.
- Hệ thống hỗ trợ vòng đời khóa: tạo, xoay vòng, thu hồi.

F-31. Payment APIs
- Tạo payment intent.
- Truy vấn trạng thái payment intent.
- Hủy payment intent (khi còn hợp lệ).
- Lấy chi tiết giao dịch.

F-32. Batch payout API
- Integrator nộp batch payout qua upload hoặc request trực tiếp.
- Hệ thống kiểm tra schema, trùng dữ liệu, định dạng người nhận.
- Hệ thống xử lý batch và trả trạng thái theo từng item + tổng hợp.

F-33. Webhook events
- Hệ thống phát webhook có chữ ký số cho các sự kiện:
  - payment.created
  - payment.confirmed
  - payment.failed
  - transfer.confirmed
  - transfer.failed
  - payout.batch.completed
- Integrator có thể retry delivery và xem log giao webhook.

F-34. SDK TS/JS
- SDK đóng gói xác thực API, ký request, idempotency, retry.
- SDK cung cấp method typed cho payment intent, truy vấn transfer, verify chữ ký webhook.

### 2.5 Miền Vận hành và Quản trị

F-40. Dashboard vận hành
- Admin theo dõi throughput giao dịch, success rate, hàng đợi pending, pattern lỗi.

F-41. Điều tra giao dịch
- Admin tìm kiếm theo transaction ID, ví, merchant, trạng thái, thời gian.
- Admin xem timeline sự kiện và log liên quan.

F-42. Quản lý rule và hạn mức
- Admin cấu hình hạn mức chuyển mặc định, ngưỡng rủi ro, toggle theo khu vực.

F-43. Điều khiển sự cố
- Admin có thể pause/resume theo phạm vi chức năng (ví dụ: tạo payout mới).
- Admin kích hoạt thông báo bảo trì hoặc cảnh báo hệ thống.

## 3. Luồng nghiệp vụ đầu-cuối theo vai trò

### 3.1 End User: Chuyển P2P
1. Người dùng đăng nhập.
2. Người dùng tạo yêu cầu chuyển với người nhận và số tiền.
3. Hệ thống kiểm tra và trả bản xem trước.
4. Người dùng xác nhận.
5. Hệ thống gửi giao dịch và cập nhật trạng thái realtime.
6. Hai bên nhận thông báo hoàn tất.

### 3.2 Merchant: Nhận thanh toán
1. Merchant tạo yêu cầu thanh toán.
2. Hệ thống trả link/session thanh toán.
3. Khách hàng thanh toán qua checkout flow.
4. Hệ thống xác nhận và phát webhook.
5. Dashboard merchant cập nhật trạng thái quyết toán.

### 3.3 Integrator: Thanh toán qua API
1. Integrator xác thực request.
2. Integrator tạo payment intent kèm idempotency key.
3. Hệ thống trả intent state và session thanh toán.
4. Integrator nhận webhook trạng thái cuối.
5. Integrator đối soát qua API truy vấn hoặc export.

### 3.4 Operations: Ứng phó sự cố
1. Admin phát hiện bất thường trên dashboard.
2. Admin tra cứu giao dịch và dấu vết sự kiện.
3. Admin kích hoạt pause có phạm vi nếu cần.
4. Admin truyền thông trạng thái và theo dõi phục hồi.

## 4. Yêu cầu chức năng chi tiết theo năng lực

### 4.1 Validation và idempotency

R-VAL-01
- Tất cả endpoint tạo transfer/payment phải kiểm tra dữ liệu bắt buộc và trả lỗi có cấu trúc.

R-VAL-02
- Bắt buộc hỗ trợ idempotency key cho các thao tác tạo có khả năng bị retry.

R-VAL-03
- Bắt buộc phát hiện dữ liệu trùng trong batch payout.

### 4.2 Quản lý trạng thái

R-STS-01
- Mỗi payment và transfer phải có lifecycle state dạng machine-readable.

R-STS-02
- Terminal state không được thay đổi, trừ luồng bù trừ được định nghĩa rõ (ví dụ refund).

R-STS-03
- Timestamp của mỗi bước chuyển trạng thái phải được lưu và truy vấn được.

### 4.3 Thông báo và sự kiện

R-EVT-01
- Payload webhook phải có event ID, event type, object ID, timestamp, signature.

R-EVT-02
- Webhook delivery phải hỗ trợ retry theo backoff và dead-letter khi quá số lần.

R-EVT-03
- Integrator phải có API để lấy lại dữ liệu event khi bỏ lỡ webhook.

### 4.4 Dashboard và báo cáo

R-RPT-01
- Dashboard merchant/admin phải hỗ trợ filter và xuất CSV.

R-RPT-02
- Counter trên dashboard phải cập nhật gần realtime cho mục đích vận hành.

R-RPT-03
- Báo cáo batch payout phải có tổng số lượng, số thành công, số thất bại, lỗi theo từng item.

## 5. Yêu cầu an toàn và tin cậy (baseline V1)

S-01
- Mọi endpoint nhạy cảm phải yêu cầu xác thực và phân quyền theo vai trò.

S-02
- API key phải được lưu an toàn (hash hoặc mã hóa khi lưu trữ) và không hiển thị toàn bộ sau khi tạo.

S-03
- Cần cung cấp cơ chế quản lý webhook secret và hướng dẫn verify chữ ký cho integrator.

S-04
- Mọi thao tác quan trọng phải sinh audit log có actor, action, object, timestamp.

S-05
- Fraud/KYC/AML nâng cao được đánh dấu Phase 2, không nằm trong phạm vi build V1.

## 6. SLO hiệu năng và độ tin cậy (đề xuất cần xác nhận)

SLO-01
- API availability theo tháng: 99.95%.

SLO-02
- Độ trễ p95 cho API tạo payment/transfer: <= 500 ms (không tính thời gian xác nhận blockchain).

SLO-03
- Thời gian median xác nhận giao dịch trên Arc: <= 5 giây trong điều kiện mạng bình thường.

SLO-04
- Tỷ lệ giao dịch thành công đầu-cuối theo tháng: >= 99.5%.

SLO-05
- Tỷ lệ webhook giao thành công ngay lần đầu: >= 98%.

SLO-06
- Tỷ lệ webhook giao thành công cuối cùng sau retry: >= 99.9%.

## 7. Ngoài phạm vi V1

- Full KYC onboarding workflow.
- AML rule engine và sanctions screening.
- Settlement đa tiền tệ ngoài USDC.
- Tự động hóa tranh chấp nâng cao.
- Treasury/liquidity optimization chuyên sâu.

## 8. Đề xuất lộ trình triển khai

Phase 1
- P2P lõi, payment link cho merchant, payment APIs, dashboard cơ bản, webhook delivery.

Phase 2
- KYC/AML, risk engine nâng cao, compliance controls mở rộng.

Phase 3
- Mở rộng đa rail, analytics nâng cao, công cụ treasury cho enterprise.

## 9. Các quyết định còn mở

D-01
- Chốt hạn mức transfer/payout theo từng tier tài khoản.

D-02
- Chốt thứ tự rollout theo khu vực nếu phát sinh ràng buộc pháp lý.

D-03
- Chốt giá trị SLO cuối cùng tại Mục 6.

D-04
- Chốt policy refund theo loại merchant (chỉ full refund hay có partial refund).

## 10. Truy vết về vision

- Speed first -> Trạng thái giao dịch realtime, API độ trễ thấp, xác nhận nhanh.
- Security by default -> AuthN/AuthZ, audit log, quản lý key an toàn, webhook có chữ ký.
- Borderless by design -> Kiến trúc global-first, API-led, hỗ trợ vận hành đa khu vực.
- Developer friendly -> REST API, SDK TS/JS, webhook contract, idempotency.
- Transparent economics -> Hiển thị phí trước xác nhận, báo cáo và đối soát minh bạch.
