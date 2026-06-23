# Release & Deployment Requirements

> **Mục đích:** Đặt yêu cầu cho quy trình release an toàn trước production.  
> **Phạm vi:** Frontend, backend GraphQL, REST upload, database migration, config, rollback, release evidence.
> **Config source:** Biến môi trường, secret và provider được quản lý trong `Environment-Config-Matrix.md`.

---

## 1. Environment Model

| Environment | Mục đích | Dữ liệu | Quyền truy cập |
|---|---|---|---|
| Local | Dev cá nhân | Mock/seed data | Developer |
| Dev | Tích hợp nhanh | Test data | Dev team |
| Staging | Gần production nhất | Masked/anonymized data nếu cần | Dev/QA/PO |
| Production | User thật | Real data | Least privilege |

Staging phải dùng config gần production: cookie secure, rate limit, upload storage, DB index và monitoring.

---

## 2. Release Gates

| Gate | Điều kiện pass |
|---|---|
| Requirements | Requirement liên quan có trace trong `Traceability-Matrix.md` |
| Code review | Ít nhất 1 reviewer approve |
| Automated tests | Unit/integration/e2e critical path pass |
| Security scan | Không còn critical/high chưa được accept |
| Migration dry-run | Migration chạy pass trên staging |
| UAT | UAT critical path pass |
| Rollback plan | Có cách rollback app + DB |
| Observability | Metrics/logs/alerts cho feature mới đã có |
| Evidence pack | Evidence bắt buộc đã được tổng hợp trong `Production-Evidence-Checklist.md` |

---

## 3. Deployment Requirements

| Mã | Yêu cầu |
|---|---|
| `REL-001` | Deploy phải repeatable qua pipeline, không thao tác tay tùy tiện |
| `REL-002` | Secrets không commit vào repo |
| `REL-003` | Config theo environment qua env vars/secret manager |
| `REL-004` | Build artifact immutable theo version/commit SHA |
| `REL-005` | Mỗi deploy ghi release note tối thiểu: version, changes, migrations, risks |
| `REL-006` | Có health check trước khi nhận traffic |
| `REL-007` | Có smoke test sau deploy |
| `REL-008` | Có rollback path trong 30 phút cho app-level issue |
| `REL-009` | Mỗi release production phải có evidence pack gồm test report, scan, UAT, backup/restore và rollback evidence |

---

## 4. Database Migration Policy

| Rule | Mô tả |
|---|---|
| Backward compatible first | Thêm field/index trước, code dùng sau |
| Không xóa field ngay | Deprecate, migrate, verify, rồi mới remove |
| Index migration có kế hoạch | Index lớn chạy ngoài giờ cao điểm nếu cần |
| Seed data có version | Seed role/admin/category không chạy trùng |
| Migration log | Ghi version, thời gian, người chạy, kết quả |

---

## 5. GraphQL Release Policy

| Chủ đề | Quy tắc |
|---|---|
| Breaking change | Không xóa/đổi field đang dùng nếu chưa có deprecation window |
| Deprecated field | Gắn mô tả deprecated và ngày dự kiến remove |
| New mutation | Phải có authorization, validation, error code, audit nếu cần |
| New list query | Bắt buộc pagination và limit max |
| Error code | Thêm vào error catalog trước khi frontend dùng |

---

## 6. Feature Flag Policy

| Feature | Flag đề xuất | Lý do |
|---|---|---|
| Paid course mock checkout | `paid_course_mock_checkout_enabled` | Bật trong MVP nếu cần demo luồng paid course |
| Payment provider thật | `payment_provider_enabled` | Ngoài MVP |
| Course moderation workflow | `course_moderation_enabled` | Có thể bật theo giai đoạn |
| Realtime messaging | `realtime_messaging_enabled` | MVP dùng polling |
| Self-service data export | `privacy_export_enabled` | Bật sau legal review |

---

## 7. Rollback Requirements

| Loại lỗi | Rollback |
|---|---|
| Frontend UI bug | Rollback static build |
| Resolver bug | Rollback backend artifact |
| Config lỗi | Revert env/config version |
| DB migration additive | Rollback app, giữ field mới |
| DB migration destructive | Không được deploy nếu chưa có recovery plan |

---

## 8. Release Checklist

- [ ] Traceability đã cập nhật
- [ ] API contract đã cập nhật
- [ ] UI behavior đã cập nhật
- [ ] Test/UAT pass
- [ ] Security gate pass
- [ ] Migration dry-run pass
- [ ] Backup trước release nếu migration có rủi ro
- [ ] Smoke test sau deploy
- [ ] Monitoring dashboard xanh trong 30 phút sau release
- [ ] Evidence pack hoàn tất theo `Production-Evidence-Checklist.md`
- [ ] Go/No-Go decision và sign-off đã ghi trong UAT package
