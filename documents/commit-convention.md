# Commit Convention (FlashUSD V1)

## Table of Contents
- [Purpose](#purpose)
- [Scope](#scope)
- [Assumptions](#assumptions)
- [Commit Message Convention](#commit-message-convention)
- [Scope Naming by Module](#scope-naming-by-module)
- [Good vs Bad Commits](#good-vs-bad-commits)
- [Atomic Commit Rules](#atomic-commit-rules)
- [Squash and Rebase Rules](#squash-and-rebase-rules)
- [Commit to Changelog Mapping](#commit-to-changelog-mapping)
- [Execution Checklist](#execution-checklist)

## Purpose
Thống nhất chuẩn commit để lịch sử thay đổi rõ ràng, dễ truy vết và tự động hóa changelog/release.

## Scope
- Áp dụng cho toàn bộ repository FlashUSD V1.

## Assumptions
- Team dùng Conventional Commits làm chuẩn chính.

## Commit Message Convention
- Format:
```text
<type>(<scope>): <short summary>

[optional body]
[optional footer]
```
- Types dùng trong V1:
  - `feat`: thêm chức năng.
  - `fix`: sửa lỗi.
  - `refactor`: cải tổ code không đổi behavior.
  - `perf`: cải thiện hiệu năng.
  - `test`: thêm/sửa tests.
  - `docs`: tài liệu.
  - `build`: build/deps.
  - `ci`: pipeline.
  - `chore`: việc nội bộ.

## Scope Naming by Module
- Scopes khuyến nghị:
  - `wallet`
  - `payment`
  - `transfer`
  - `refund`
  - `payout`
  - `webhook`
  - `dashboard`
  - `sdk`
  - `security`
  - `ops`
  - `infra`

## Good vs Bad Commits
- Good:
  - `feat(payment): add idempotent create intent endpoint`
  - `fix(webhook): apply exponential backoff on delivery retries`
  - `perf(payout): optimize batch item status query`
- Bad:
  - `update code`
  - `fix stuff`
  - `WIP`

## Atomic Commit Rules
1. Mỗi commit chỉ nên chứa một ý thay đổi chính.
2. Không trộn refactor lớn với bug fix không liên quan.
3. Commit đi kèm test update tương ứng khi thay đổi behavior.
4. Tránh commit generated files không cần thiết.

## Squash and Rebase Rules
- Trước merge:
  - squash các commit nhiễu (`fix typo`, `oops`) vào commit có ý nghĩa.
  - rebase lên nhánh đích để giảm conflict.
- Không rewrite history sau khi đã merge vào main branch.

## Commit to Changelog Mapping

| Commit Type | Changelog Section |
|---|---|
| feat | Added |
| fix | Fixed |
| perf | Performance |
| refactor | Changed |
| docs | Documentation |
| build/ci/chore | Maintenance |

- Breaking changes: thêm footer `BREAKING CHANGE:` để tooling tự phát hiện.

## Execution Checklist
| Checklist Item | Required |
|---|---|
| Commit theo chuẩn Conventional Commits | Yes |
| Scope phản ánh đúng module bị thay đổi | Yes |
| Commit đủ nhỏ và atomic | Yes |
| Có mapping rõ vào changelog | Yes |
| Squash/rebase theo policy trước merge | Yes |
