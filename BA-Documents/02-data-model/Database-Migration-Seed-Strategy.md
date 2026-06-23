# Database Migration & Seed Strategy

> **Mục đích:** Quy định cách thay đổi schema/index và seed dữ liệu nền cho MongoDB theo hướng production-safe.  
> **Nguồn:** [Database-Implementation-Spec.md](./Database-Implementation-Spec.md), [Release-Deployment-Requirements.md](../07-production-readiness/Release-Deployment-Requirements.md).

---

## 1. Mục Tiêu

Migration/seed phải đảm bảo:
- Có thể chạy lặp an toàn hoặc phát hiện đã chạy.
- Có version rõ ràng.
- Có rollback/backout plan cho thay đổi rủi ro.
- Không làm mất dữ liệu production.
- Không phụ thuộc thao tác thủ công không ghi nhận.

---

## 2. Migration Versioning

Tạo collection kỹ thuật `schema_migrations` để ghi nhận migration đã chạy.

| Field | Type | Required | Mô tả |
|---|---|---:|---|
| `_id` | ObjectId | Có | Khóa chính |
| `version` | String | Có | Mã migration, unique |
| `name` | String | Có | Tên migration |
| `status` | String | Có | `running`, `completed`, `failed`, `rolled_back` |
| `started_at` | Date | Có | Thời điểm bắt đầu |
| `finished_at` | Date | Không | Thời điểm kết thúc |
| `checksum` | String | Không | Hash nội dung migration nếu có |
| `error` | Object | Không | Error summary nếu fail |

Index:

```text
version unique
status + started_at
```

Naming:

```text
YYYYMMDDHHmm_short_description
202606221000_create_auth_token_indexes
202606221015_add_upload_assets_collection
```

---

## 3. Migration Types

| Loại | Ví dụ | Yêu cầu |
|---|---|---|
| Create index | Unique email, TTL token | Kiểm tra duplicate trước unique index |
| Add field | `courses.enrollment_count` | Backfill default an toàn |
| Rename field | Không khuyến khích | Cần dual-read/dual-write nếu production |
| Data backfill | Set `notifications.expires_at` | Chạy batch, có progress log |
| Cleanup | Purge expired token | Không xóa dữ liệu business khi chưa có policy |
| Drop index/field | Rủi ro cao | Cần backup và rollback rõ |

---

## 4. Required Initial Migrations

| Version gợi ý | Nội dung | Acceptance |
|---|---|---|
| `202606221000_create_user_indexes` | `users.email`, `roles/is_active`, `created_at` | Email unique hoạt động |
| `202606221010_create_auth_token_collections` | `refresh_tokens`, `password_reset_tokens` indexes/TTL | Token expired tự purge |
| `202606221020_create_course_indexes` | Course, section, lesson indexes | Course listing không collection scan |
| `202606221030_create_learning_indexes` | Enrollment/progress indexes | Unique enrollment/progress hoạt động |
| `202606221035_create_payment_session_indexes` | `payment_sessions` indexes | Checkout mô phỏng và expire session có index |
| `202606221040_create_ops_indexes` | Message, ticket, notification, audit indexes | Admin/support query có index |
| `202606221050_create_upload_assets` | `upload_assets` indexes | Orphan cleanup query có index |
| `202606221100_backfill_course_counters` | Set `total_lessons`, `total_duration_min`, `enrollment_count` | Counter khớp dữ liệu thực |
| `202606221110_backfill_notification_expiry` | Set `expires_at` nếu thiếu | Notification purge an toàn |

---

## 5. Seed Strategy

### 5.1 Seed Admin

Production admin không được tạo qua public register.

| Biến môi trường | Bắt buộc | Mô tả |
|---|---:|---|
| `ADMIN_EMAIL` | Có | Email admin đầu tiên |
| `ADMIN_PASSWORD` | Có | Password mạnh, chỉ dùng khi seed |
| `ADMIN_FULL_NAME` | Có | Tên hiển thị |
| `SEED_ADMIN_FORCE` | Không | Chỉ dùng nếu muốn update admin có sẵn |

Rule:
- Nếu đã có user role `admin`, seed mặc định dừng và báo rõ.
- Nếu email đã tồn tại nhưng không phải admin, seed fail để tránh nâng quyền nhầm.
- Password phải được hash bằng cùng policy production.
- Ghi audit log `seed_admin_created` hoặc log vận hành tương đương.

### 5.2 Seed Demo Data

| Môi trường | Demo course/user | Rule |
|---|---:|---|
| Local | Có | Được tạo learner/instructor/course mẫu |
| Test | Có | Reset tự động giữa test run |
| Staging | Có kiểm soát | Không dùng email/số liệu người thật |
| Production | Không | Chỉ seed admin và dữ liệu hệ thống cần thiết |

### 5.3 Seed Controlled Values

Hiện tại category/enum nằm trong code/schema, chưa cần collection riêng.

Nếu sau này cần quản trị category động:
- Tạo collection `course_categories`.
- Migration chuyển `courses.category` từ enum static sang reference hoặc slug.
- Frontend lấy category qua API thay vì hardcode.

---

## 6. Production Deployment Flow

| Bước | Người chịu trách nhiệm | Acceptance |
|---|---|---|
| Backup trước migration | DevOps | Có snapshot timestamp |
| Dry-run trên staging | Backend/DevOps | Migration pass, query smoke test pass |
| Kiểm tra duplicate/index conflicts | Backend | Không có duplicate email/enrollment/token |
| Chạy migration production | Backend/DevOps | Ghi `schema_migrations` completed |
| Deploy app version tương ứng | DevOps | App compatible với schema mới |
| Smoke test | QA/Backend | Auth/course/enroll/upload hoạt động |
| Monitor slow query/error | Backend/DevOps | Không có spike bất thường |

---

## 7. Rollback & Backout

| Tình huống | Cách xử lý |
|---|---|
| Migration tạo index fail | Không deploy app, sửa dữ liệu/index rồi chạy lại |
| App deploy fail sau migration additive | Rollback app, giữ schema mới nếu backward compatible |
| Backfill sai dữ liệu | Restore từ backup hoặc chạy corrective migration |
| Bad unique index gây lỗi write | Drop index sau khi đánh giá rủi ro, fix duplicate, tạo lại |
| Upload asset cleanup xóa nhầm | Restore file storage version/backup nếu có |

Rule:
- Không rollback bằng cách xóa dữ liệu production nếu chưa có backup và approval.
- Mọi corrective migration phải có version mới, không sửa migration đã chạy trong production.

---

## 8. Migration Coding Rules

| Rule | Mô tả |
|---|---|
| Idempotent | Chạy lại không tạo duplicate hoặc phá dữ liệu |
| Bounded batch | Backfill lớn chạy theo batch, không khóa toàn DB lâu |
| Observable | Log số bản ghi xử lý, lỗi, thời gian |
| Safe default | Field mới có default hoặc service xử lý null |
| No secret log | Không log token/password/raw file |
| Compatible | Migration additive chạy trước app nếu có thể |

---

## 9. Acceptance Checklist

- [ ] Có `schema_migrations` collection.
- [ ] Có migration tạo index cho 14 collection.
- [ ] Có seed admin production-safe.
- [ ] Có demo seed riêng cho local/test.
- [ ] Có migration backfill counter/course/notification.
- [ ] Có rollback plan trước khi chạy production.
- [ ] Có smoke test sau migration.
- [ ] Có monitoring slow query sau deploy.
