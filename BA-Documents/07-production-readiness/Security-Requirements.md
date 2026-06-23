# Security Requirements - Production Readiness

> **Mục đích:** Bổ sung yêu cầu bảo mật ở mức production cho Microlearning App.  
> **Chuẩn tham chiếu:** OWASP ASVS, OWASP GraphQL Cheat Sheet, GraphQL over HTTP.  
> **Phạm vi:** Web app, GraphQL API, REST upload, admin operations, dữ liệu học tập.
> **Evidence:** Security scan, abuse test và secret/log scan phải được lưu trong `Production-Evidence-Checklist.md` trước khi Go production.

---

## 1. Security Baseline

| Mã | Yêu cầu | Mức | Acceptance Criteria |
|---|---|---|---|
| `SEC-001` | Tất cả API mutation protected phải xác thực bằng JWT hợp lệ | P0 | Request không có token trả `UNAUTHENTICATED` |
| `SEC-002` | Token lưu qua HttpOnly Secure SameSite cookie trong production | P0 | JavaScript không đọc được access/refresh token |
| `SEC-003` | Refresh token phải có rotation hoặc revoke mechanism | P0 | Logout/reuse token cũ không cấp token mới |
| `SEC-004` | Password hash bằng thuật toán chậm như bcrypt/argon2 | P0 | Không lưu plain text; cost factor được cấu hình |
| `SEC-005` | Reset password token dùng một lần và hết hạn nhanh | P0 | Token cũ/đã dùng trả lỗi |
| `SEC-006` | Admin không được tự khóa hoặc tự thu hồi quyền admin | P0 | API trả `FORBIDDEN` |
| `SEC-007` | Tất cả admin mutation ghi audit log bất biến | P0 | Audit có actor, action, target, IP, user agent, timestamp |
| `SEC-008` | Production không trả stack trace hoặc chi tiết DB error | P0 | Error response chỉ có safe message + requestId |

---

## 2. Authorization & RBAC

| Mã | Rule | Actor | API/Screen áp dụng |
|---|---|---|---|
| `SEC-RBAC-001` | Learner chỉ đọc/sửa dữ liệu học tập của chính mình | Learner | enrollment, progress, notification |
| `SEC-RBAC-002` | Instructor chỉ quản lý course mình sở hữu | Instructor | course, section, lesson, analytics |
| `SEC-RBAC-003` | Admin xem được dữ liệu vận hành nhưng hành động phá hủy phải confirm và audit | Admin | user, course, ticket |
| `SEC-RBAC-004` | Support Staff nếu triển khai Profile 2 chỉ xem ticket được gán | Support | ticket |
| `SEC-RBAC-005` | Content Moderator nếu triển khai Profile 2 chỉ xử lý nội dung, không đổi role/user status | Moderator | course review |

Authorization phải kiểm tra ở server resolver/service, không phụ thuộc vào việc UI có ẩn nút hay không.

---

## 3. GraphQL Security

| Mã | Yêu cầu | Acceptance Criteria |
|---|---|---|
| `SEC-GQL-001` | Chỉ expose một endpoint `/graphql` | REST chỉ dùng upload |
| `SEC-GQL-002` | Disable introspection ở production hoặc chỉ cho admin/dev token | Public user không introspect schema production |
| `SEC-GQL-003` | Có query depth limit | Query quá sâu trả `QUERY_TOO_COMPLEX` |
| `SEC-GQL-004` | Có query cost/complexity limit | Query quá nặng bị từ chối trước khi chạy DB |
| `SEC-GQL-005` | Tất cả list query bắt buộc pagination | `limit` max 100 |
| `SEC-GQL-006` | Rate limit theo IP + user + operation group | Brute force login/search bị throttle |
| `SEC-GQL-007` | Dùng DataLoader/batching để tránh N+1 | Query list course không tạo N+1 user/course lookup |
| `SEC-GQL-008` | Mutation nghiệp vụ atomic | Không tạo dữ liệu nửa chừng khi error |
| `SEC-GQL-009` | Error extensions dùng code chuẩn | Không lộ stack trace hoặc raw Mongo error |

---

## 4. File Upload Security

| Mã | Endpoint | Rule |
|---|---|---|
| `SEC-UP-001` | `/api/upload/avatar` | Chỉ nhận jpg/png/webp, max 2MB |
| `SEC-UP-002` | `/api/upload/thumbnail` | Chỉ nhận jpg/png/webp, max 5MB |
| `SEC-UP-003` | `/api/upload/video` | Chỉ nhận mp4/webm, max 500MB |
| `SEC-UP-004` | All upload | Validate MIME type và magic bytes |
| `SEC-UP-005` | All upload | File name không được dùng trực tiếp làm path lưu trữ |
| `SEC-UP-006` | Video upload | Upload lớn có timeout, progress, retry và cleanup partial file |
| `SEC-UP-007` | Production | Nếu có điều kiện, scan malware hoặc quarantine trước khi publish |

---

## 5. Session, Cookie & CSRF

| Mã | Yêu cầu |
|---|---|
| `SEC-SESS-001` | Cookie production có `HttpOnly`, `Secure`, `SameSite=Lax/Strict` theo flow |
| `SEC-SESS-002` | Nếu cookie auth dùng cho mutation, cần CSRF protection hoặc double-submit token |
| `SEC-SESS-003` | Access token TTL ngắn; refresh token TTL dài hơn nhưng revoke được |
| `SEC-SESS-004` | Logout xóa cookie và revoke refresh token server-side |
| `SEC-SESS-005` | Đổi mật khẩu revoke toàn bộ refresh token đang hoạt động |

---

## 6. Audit & Security Logging

| Event | Bắt buộc log | Không log |
|---|---|---|
| Login success/failure | userId/email hash, IP, user agent, requestId | Password |
| Password reset request | email hash, IP, requestId | Reset token raw |
| Role change | adminId, targetUserId, old/new roles | Sensitive profile data |
| User lock/unlock | adminId, targetUserId, reason | Password |
| Course archive | actorId, courseId, reason | Full private message |
| File upload fail | userId, endpoint, reason, size | Raw file content |

---

## 7. Security Test Gates

| Gate | Điều kiện pass |
|---|---|
| SAST/dependency scan | Không còn critical/high vulnerability chưa được chấp nhận rủi ro |
| Auth test | Brute force, locked account, expired token, revoked token đều xử lý đúng |
| Authorization test | Cross-user/cross-course access trả 403 |
| GraphQL abuse test | Deep query, high-cost query, no-pagination query bị chặn |
| Upload test | File sai type/size/name bị từ chối |
| Audit test | Admin mutation quan trọng có audit log |

---

## 8. Nguồn Tham Khảo

- OWASP ASVS: https://owasp.org/www-project-application-security-verification-standard/
- OWASP GraphQL Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet.html
- GraphQL over HTTP: https://graphql.github.io/graphql-over-http/draft/
