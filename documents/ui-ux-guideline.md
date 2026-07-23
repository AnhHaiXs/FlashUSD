# UI/UX Guideline (FlashUSD V1)

## Table of Contents
- [Purpose](#purpose)
- [Scope](#scope)
- [Assumptions](#assumptions)
- [Information Architecture](#information-architecture)
- [Navigation Patterns](#navigation-patterns)
- [Form and Validation UX](#form-and-validation-ux)
- [Transaction Confirmation UX](#transaction-confirmation-ux)
- [Error and Recovery UX](#error-and-recovery-ux)
- [Empty/Loading/Skeleton States](#emptyloadingskeleton-states)
- [Notification Patterns](#notification-patterns)
- [Mobile Responsive Guideline](#mobile-responsive-guideline)
- [Accessibility Checklist](#accessibility-checklist)
- [Microcopy Guideline](#microcopy-guideline)
- [Execution Checklist](#execution-checklist)
- [Short Examples](#short-examples)

## Purpose
Chuẩn hóa trải nghiệm người dùng cho sản phẩm thanh toán USDC, đảm bảo nhanh, rõ, và đáng tin cậy.

## Scope
- Áp dụng cho End User app surfaces, Merchant checkout, Integrator dashboard, Admin console trong V1.

## Assumptions
- UI labels, buttons, placeholders, status text dùng tiếng Anh đồng nhất.
- Luồng KYC nâng cao ngoài V1 không xuất hiện trong IA hiện tại.

## Information Architecture
- End User:
  - Dashboard
  - Send USDC
  - Transaction History
  - Wallet & Settings
- Merchant:
  - Payments
  - Payment Links
  - Refunds
  - Reconciliation
  - Webhooks
- Integrator:
  - API Keys
  - API Logs
  - Webhook Endpoints
  - SDK Docs
- Admin:
  - Operations Overview
  - Transaction Investigation
  - Risk Rules & Limits
  - Incident Controls

## Navigation Patterns
- Primary nav bên trái cho desktop.
- Tabbed secondary nav trong từng domain (Payments, Payouts, Webhooks).
- Breadcrumb bắt buộc cho detail pages (Payment Detail, Batch Detail).
- Quick actions ở header: `Create Payment Link`, `Send USDC`, `Export CSV`.

## Form and Validation UX
- Validate sớm cho format (inline), validate muộn cho business constraints (server-side).
- Rule:
  - Label luôn hiện, không dùng placeholder thay label.
  - Required fields có marker và error text rõ nghĩa.
  - Amount inputs hiển thị `USDC` suffix cố định.
- Validation message pattern:
  - Ngắn gọn, nêu nguyên nhân, nêu cách sửa.
  - Ví dụ: `Amount exceeds your transfer limit. Reduce amount or contact support.`

## Transaction Confirmation UX
- Confirmation step phải hiển thị:
  - Recipient.
  - Gross amount.
  - Estimated fee.
  - Net amount.
  - Optional note.
- Nút hành động:
  - Primary: `Confirm Payment` hoặc `Send USDC`.
  - Secondary: `Cancel`.
- Khi submit:
  - Disable nút chính, hiển thị spinner + text `Submitting transaction...`.

## Error and Recovery UX
- Error levels:
  - Field-level errors.
  - Form-level errors.
  - Global incident banners.
- Recovery actions:
  - Retry cho timeout/network.
  - `Copy Request ID` cho support escalation.
  - `View Transaction Timeline` sau lỗi xử lý.

## Empty/Loading/Skeleton States
- Empty states cần có CTA rõ:
  - `No transactions yet` + `Send USDC`.
  - `No webhook endpoints` + `Add Endpoint`.
- Loading states:
  - Skeleton cho list/table cards.
  - Spinner chỉ cho thao tác ngắn.

## Notification Patterns
- In-app toast:
  - Success: xanh lá, auto dismiss 4s.
  - Warning: vàng, auto dismiss 6s.
  - Error: đỏ, require manual dismiss hoặc action.
- Persistent notifications:
  - Banner cho incident/maintenance.
- Webhook operational feedback:
  - Endpoint health badge: `Healthy`, `Degraded`, `Failed`.

## Mobile Responsive Guideline
- Breakpoints: 360+, 768+, 1024+.
- Mobile patterns:
  - Bottom action bar cho `Send USDC`.
  - Tables chuyển sang cards cho transaction rows.
  - Sticky summary card cho amount/fee ở checkout.

## Accessibility Checklist
- Keyboard-only traversal cho toàn bộ checkout flow.
- Focus order khớp thứ tự thị giác.
- ARIA labels cho icon-only actions.
- Contrast đạt WCAG AA.
- Screen reader announcement cho status thay đổi realtime.

## Microcopy Guideline
- Tone: clear, neutral, trustworthy.
- Cấu trúc câu: verb-first cho actions.
- Tránh từ mơ hồ như "Maybe", "Probably", "Try again later".
- Standard button texts:
  - `Confirm Payment`
  - `Send USDC`
  - `Create Payment Link`
  - `Retry Delivery`
  - `Export CSV`

## Execution Checklist
| Checklist Item | Required |
|---|---|
| Every payment flow has explicit confirmation screen | Yes |
| Error messages include actionable recovery | Yes |
| Empty states include CTA | Yes |
| Mobile layout tested for checkout and history | Yes |
| Accessibility checklist passed before release | Yes |

## Short Examples
- Good form error: `Recipient address is invalid. Check the address format and try again.`
- Good success toast: `Payment confirmed. Transaction hash copied to timeline.`
