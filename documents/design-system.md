# Design System (FlashUSD V1)

## Table of Contents
- [Purpose](#purpose)
- [Scope](#scope)
- [Assumptions](#assumptions)
- [Design Principles](#design-principles)
- [Core Tokens](#core-tokens)
- [Component Foundations](#component-foundations)
- [State Tokens](#state-tokens)
- [Accessibility Baseline](#accessibility-baseline)
- [Dark Mode Guideline](#dark-mode-guideline)
- [Execution Checklist](#execution-checklist)
- [Short Examples](#short-examples)

## Purpose
Định nghĩa hệ thống thiết kế có thể triển khai trực tiếp cho FlashUSD V1, nhất quán giữa dashboard, checkout, và admin.

## Scope
- Áp dụng cho web interfaces trong V1.
- Không bao gồm native mobile design system độc lập.

## Assumptions
- UI text hiển thị dùng tiếng Anh nhất quán.
- Design tokens triển khai qua CSS variables và đồng bộ với component library.

## Design Principles
- Speed clarity: thông tin giao dịch quan trọng luôn ở vùng nhìn đầu tiên.
- Security confidence: trạng thái xác nhận, phí, recipient phải nổi bật và khó nhầm lẫn.
- Borderless readability: format ngày giờ/số tiền rõ ràng cho bối cảnh quốc tế.
- Developer-friendly UI: component API đơn giản, token hóa toàn bộ.
- Transparent economics: phí và net amount luôn hiển thị trước confirm.

## Core Tokens

### Color tokens
```css
:root {
  --color-bg: #f6f8fb;
  --color-surface: #ffffff;
  --color-surface-alt: #eef2f8;
  --color-text-primary: #0f172a;
  --color-text-secondary: #334155;
  --color-text-muted: #64748b;

  --color-brand-500: #0b63f6;
  --color-brand-600: #0952ca;
  --color-brand-700: #073f9c;

  --color-success-500: #16a34a;
  --color-warning-500: #d97706;
  --color-error-500: #dc2626;
  --color-info-500: #0284c7;

  --color-border: #d8e0ec;
  --color-focus: #0b63f6;
}
```

### Typography scale
- Font family:
  - Heading: `Sora, Segoe UI, sans-serif`
  - Body/UI: `Manrope, Segoe UI, sans-serif`
  - Mono: `JetBrains Mono, Consolas, monospace`
- Scale:
  - `text-xs` 12/16
  - `text-sm` 14/20
  - `text-md` 16/24
  - `text-lg` 18/28
  - `text-xl` 24/32
  - `text-2xl` 32/40

### Spacing scale
- 4, 8, 12, 16, 20, 24, 32, 40, 48.

### Border radius, shadow, elevation
- Radius: 6 (small), 10 (default), 16 (large), 9999 (pill).
- Shadows:
  - `elevation-1`: 0 1px 2px rgba(2, 6, 23, 0.08)
  - `elevation-2`: 0 8px 24px rgba(2, 6, 23, 0.12)
  - `elevation-3`: 0 16px 40px rgba(2, 6, 23, 0.16)

## Component Foundations
- Button:
  - Variants: `primary`, `secondary`, `ghost`, `danger`.
  - Min height 40px, focus ring bắt buộc.
- Input:
  - Label luôn hiển thị.
  - Error message dưới field, không chỉ dựa vào màu.
- Select:
  - Text contrast rõ ràng ở mọi trạng thái.
  - Option hover và selected có token riêng.
- Modal:
  - Esc để đóng (trừ critical confirm), trap focus.
- Toast:
  - Phân loại success/warning/error/info.
  - Auto-dismiss trừ error cần action.
- Table:
  - Sticky header cho transaction lists dài.
  - Cột amount/status/aligned consistency.
- Tabs:
  - Keyboard navigable (arrow keys).
- Badge:
  - Mapping state màu nhất quán.
- Card:
  - Dùng cho summary metrics và payment intent detail.

## State Tokens

| State | Token |
|---|---|
| Default | `--color-surface`, `--color-text-primary`, `--color-border` |
| Hover | `--color-surface-alt` |
| Focus | `--color-focus` + ring 2px |
| Active | `--color-brand-600` |
| Disabled | opacity 0.5 + not-allowed cursor |
| Error | `--color-error-500` |
| Success | `--color-success-500` |
| Warning | `--color-warning-500` |

## Accessibility Baseline
- WCAG 2.2 AA contrast cho text và controls.
- Focus visible trên tất cả interactive elements.
- Form validation: icon + text + aria-invalid.
- Bảng dữ liệu có header semantics và scope đúng.
- Motion reduced khi user bật prefers-reduced-motion.

## Dark Mode Guideline
- V1 ưu tiên light mode để giảm complexity rollout.
- Nếu bật dark mode:
  - Giữ semantic tokens, không hardcode màu.
  - Contrast tối thiểu tương đương light mode.
  - Kiểm tra chart/status badge để tránh hiểu sai trạng thái.

## Execution Checklist
| Checklist Item | Required |
|---|---|
| Token hóa màu/chữ/spacing thay vì hardcode | Yes |
| Button/Input/Select/Modal dùng chung component API | Yes |
| State colors thống nhất theo status semantics | Yes |
| A11y baseline được test tự động + thủ công | Yes |
| Phí và net amount luôn nổi bật trong payment UI | Yes |

## Short Examples
```html
<button class="btn btn-primary" aria-label="Confirm payment">Confirm Payment</button>
<p class="text-muted">Estimated fee: 0.35 USDC</p>
```
