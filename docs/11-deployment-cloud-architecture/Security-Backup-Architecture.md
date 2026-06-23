# 11.5 Security & Backup Architecture

> **Mục đích:** Cụ thể hóa kiến trúc bảo mật, quản lý secret, backup và disaster recovery cho Microlearning App ở mức deployment/cloud.

---

## 1. Security Architecture Overview

| Layer | Kiểm soát bảo mật |
|---|---|
| Edge | HTTPS, TLS certificate, WAF, rate limit, bot/basic abuse protection |
| Frontend | CSP, secure headers, không lưu token nhạy cảm trong localStorage nếu dùng cookie auth |
| API | Auth, RBAC, CSRF, GraphQL depth/complexity limit, validation, audit |
| Upload | File size/type validation, storage key random, signed URL, malware scan future |
| Database | TLS, least privilege DB user, network allowlist/private endpoint, backup encryption |
| Storage | Private bucket, signed URL/CDN policy, lifecycle cleanup |
| Secret | Secret manager, rotation plan, no hard-code |
| Operations | Audit log, incident response, alert, evidence retention |

---

## 2. Identity & Access Management

| Principal | Quyền tối thiểu |
|---|---|
| Frontend deploy bot | Upload static artifact, invalidate CDN nếu cần |
| Backend runtime | Read required secrets, connect database, read/write allowed storage prefix |
| Worker runtime | Read job secrets, access database/storage theo job |
| CI/CD bot | Build/deploy theo environment, không đọc production secret nếu không deploy production |
| Developer | Không có quyền trực tiếp production data mặc định |
| DevOps | Quyền vận hành hạ tầng theo role, có MFA |
| Admin app user | Quyền trong ứng dụng, mọi hành động nhạy cảm phải audit |

IAM phải tách theo environment: dev/staging/production không dùng chung credential.

---

## 3. Secret Management

| Secret | Storage | Rotation |
|---|---|---|
| `MONGODB_URI` | Secret Manager/platform secret | Khi lộ, đổi nhân sự, hoặc theo lịch |
| JWT access/refresh secret | Secret Manager | Có key versioning để rotate không logout toàn bộ nếu cần |
| CSRF secret | Secret Manager | Theo release/security event |
| Email API key | Secret Manager | Theo provider policy |
| Storage access key | Secret Manager/IAM role | Ưu tiên role-based access thay vì long-lived key |
| Admin seed password | Chỉ dùng bootstrap, rotate ngay sau setup | Không giữ cố định |

Quy tắc: secret không được xuất hiện trong `.env.example` với giá trị thật, log, screenshot, ticket public hoặc tài liệu BA.

---

## 4. Network Security

| Hạng mục | Yêu cầu |
|---|---|
| HTTPS | Bắt buộc staging/production |
| HSTS | Bật khi domain production ổn định |
| CORS | Chỉ allow frontend domain theo environment |
| Cookie | `HttpOnly`, `Secure`, `SameSite` phù hợp flow |
| Database access | IP allowlist/private endpoint |
| Admin endpoints | Bảo vệ bằng role, audit và rate limit |
| Operational endpoints | `/health` public tối thiểu; `/ready` hoặc metrics endpoint không expose nhạy cảm |

---

## 5. Application Security Controls

| Control | Backend/API | Frontend |
|---|---|---|
| Authentication | JWT access + refresh token, logout revoke | Auth state, route guard, refresh handling |
| Authorization | Role/ownership guard theo `Authorization-Matrix.md` | Ẩn UI không đủ quyền nhưng không thay thế server guard |
| CSRF | Bắt buộc nếu dùng cookie auth | Gửi CSRF header/token theo spec |
| Input validation | Validation spec cho GraphQL/REST upload | Form validation đồng bộ lỗi server |
| GraphQL abuse | Depth/complexity limit, rate limit, pagination | Query fragment chuẩn, không request field thừa |
| Error handling | Không expose stack trace production | Hiển thị lỗi thân thiện, không leak detail |
| Audit | Admin/security action bắt buộc ghi audit | Không tự ghi audit quan trọng từ client |

---

## 6. Upload Security

| Rủi ro | Kiểm soát |
|---|---|
| Upload file quá lớn | Size limit theo loại file |
| MIME spoofing | Kiểm tra MIME + extension + magic bytes nếu có thể |
| Public overwrite | Storage key random, không dùng filename người dùng làm key trực tiếp |
| Malware | Scan file ở production public hoặc đưa vào backlog bắt buộc trước scale |
| Orphan file | Ghi `upload_assets`, cleanup job theo trạng thái |
| Expose private path | Trả URL public/signed URL, không trả secret storage path |

---

## 7. Backup Architecture

| Dữ liệu | Backup | Retention | Restore |
|---|---|---|---|
| MongoDB production | Managed snapshot/PITR | 7-30 ngày baseline | Restore sandbox trước, production approval sau |
| Object storage media | Versioning hoặc lifecycle backup nếu cần | Theo retention policy | Restore object/prefix |
| App config/infra | Version control/IaC | Lâu dài theo repo | Re-apply config |
| CI/CD artifact | Artifact registry/static build history | Tối thiểu 3 production versions | Re-deploy version cũ |
| Logs/audit | Log archive theo policy | Theo compliance/chi phí | Search/export evidence |

---

## 8. Disaster Recovery

| Scenario | RPO | RTO | Phản ứng |
|---|---:|---:|---|
| Backend deployment lỗi | 0-15 phút | 15-30 phút | Rollback artifact |
| Frontend deployment lỗi | 0-15 phút | 15 phút | Rollback static build |
| Database data corruption | 24 giờ MVP | 4 giờ MVP | Freeze write, restore sandbox, production restore/switch |
| Object storage mất file | Theo provider/lifecycle | 4-24 giờ | Restore object/prefix, re-link metadata nếu cần |
| Secret leak | 0 | 1-4 giờ | Rotate secret, revoke token/session, audit access |
| Provider outage | Theo provider | 4-24 giờ MVP | Incident comms, failover future nếu có multi-region |

RPO/RTO cần được nâng chặt hơn khi sản phẩm có doanh thu hoặc SLA chính thức.

---

## 9. Backup & Restore Drill

| Tần suất | Hoạt động |
|---|---|
| Trước production launch | Restore MongoDB vào sandbox, chạy smoke test |
| Mỗi quý | Restore drill database và kiểm tra object storage sample |
| Sau migration lớn | Kiểm tra backup trước/sau migration |
| Sau incident | Postmortem, cập nhật runbook và checklist |

Evidence cần lưu: thời điểm backup, bản restore, người thực hiện, bước verify, lỗi phát hiện và action item.

---

## 10. Security Go-Live Checklist

- [ ] HTTPS bật cho frontend và API.
- [ ] Secret nằm trong secret manager/platform secret.
- [ ] Production secret khác dev/staging.
- [ ] CORS chỉ allow domain hợp lệ.
- [ ] Cookie auth cấu hình `HttpOnly`, `Secure`, `SameSite`.
- [ ] GraphQL depth/complexity/rate limit bật.
- [ ] Upload size/type validation bật.
- [ ] Database TLS và access restriction bật.
- [ ] Backup production bật và restore drill có evidence.
- [ ] Audit log ghi hành động admin/security.
- [ ] Critical vulnerability scan không còn open item chưa approve.

---

## 11. Kết Luận

Security và backup không nên được xem là phần bổ sung sau cùng. Với Microlearning App, các điểm bắt buộc trước production là secret management, TLS, IAM tối thiểu, database/storage private, upload security, backup tự động và restore drill có evidence. Đây là lớp bảo vệ giúp dự án đủ vững để vận hành với người dùng thật.
