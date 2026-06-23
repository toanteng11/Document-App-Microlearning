# Database Implementation Spec

> **Mục đích:** Chốt các quyết định triển khai database để backend không phải tự suy diễn từ schema BA.  
> **Nguồn:** [Collection-Schema-Design.md](./Collection-Schema-Design.md), [Document-Schema-Diagram.md](./Document-Schema-Diagram.md), [Mongoose-Model-Spec.md](../08-backend-implementation/Mongoose-Model-Spec.md).  
> **Phạm vi:** MongoDB production baseline cho MVP web app.

---

## 1. Quyết Định Thiết Kế

| Mã | Quyết định | Lý do |
|---|---|---|
| `DB-ADR-001` | Dùng MongoDB document database | Phù hợp course/lesson content linh hoạt và tốc độ phát triển MVP |
| `DB-ADR-002` | Dùng 14 collection chính | Bao phủ nội dung, auth token, payment session mô phỏng, upload, tiến độ, tương tác, vận hành |
| `DB-ADR-003` | Không tạo collection `roles` trong MVP | Role enum đủ cho `admin/instructor/learner`, giảm độ phức tạp RBAC |
| `DB-ADR-004` | Token chỉ lưu dạng hash | Giảm rủi ro nếu database/log bị lộ |
| `DB-ADR-005` | Upload có metadata collection riêng | Cần cleanup orphan, ownership, audit file storage |
| `DB-ADR-006` | Audit log append-only | Đảm bảo truy vết hành động production |
| `DB-ADR-007` | Denormalized field do service sở hữu | Tăng tốc query nhưng tránh frontend/client ghi sai |

---

## 2. Collection Scope

| Collection | Bắt buộc MVP | Ghi chú triển khai |
|---|---:|---|
| `users` | Có | Account, role, profile |
| `refresh_tokens` | Có | Session revoke/rotation |
| `password_reset_tokens` | Có | Forgot/reset password |
| `courses` | Có | Course catalog và authoring |
| `sections` | Có | Course structure |
| `lessons` | Có | Lesson content |
| `enrollments` | Có | Learner-course relation |
| `payment_sessions` | Có | Checkout mô phỏng cho khóa trả phí |
| `lesson_progress` | Có | Progress per lesson |
| `messages` | Có | Learner-Instructor communication |
| `support_tickets` | Có | Support workflow |
| `notifications` | Có | In-app notification |
| `upload_assets` | Có | Upload tracking và cleanup |
| `audit_logs` | Có | Security/operation audit |

Không triển khai trong MVP:

| Collection | Khi nào cần |
|---|---|
| `roles`, `permissions` | Khi cần RBAC động, permission theo module/action |
| `payments`, `orders` | Khi bật thanh toán thật qua provider/ngân hàng |
| `certificates` | Khi phát chứng chỉ hoàn thành |
| `course_reviews` | Khi có rating/review public |
| `privacy_requests` | Khi sản phẩm có user thật và cần export/delete self-service |

---

## 3. Service-Owned Fields

Các field sau không được frontend gửi trực tiếp hoặc ghi tùy tiện qua generic update:

| Collection | Field | Nguồn cập nhật |
|---|---|---|
| `courses` | `status` | `publishCourse`, `archiveCourse`, Admin moderation |
| `courses` | `total_lessons` | Lesson service sau create/delete/reorder |
| `courses` | `total_duration_min` | Lesson service sau create/update/delete |
| `courses` | `enrollment_count` | Enrollment service sau enroll/cancel |
| `enrollments` | `progress_percent` | Progress service |
| `enrollments` | `status`, `completed_at` | Enrollment/progress service |
| `payment_sessions` | `amount`, `currency`, `status`, `expires_at`, `paid_at`, `enrollment_id` | Payment session service |
| `lesson_progress` | `is_completed`, `completed_at` | Progress service |
| `refresh_tokens` | `revoked_at`, `replaced_by` | Auth service |
| `password_reset_tokens` | `used_at` | Auth service |
| `upload_assets` | `status`, `attached_to`, `expires_at` | Upload/attach service |
| `audit_logs` | toàn bộ document | Audit service only |

Acceptance:
- GraphQL input không được expose các field service-owned nếu không có operation riêng.
- Test phải có case client cố gắng sửa field service-owned và bị từ chối.

---

## 4. Data Integrity Rules

| Mã | Rule | Xử lý |
|---|---|---|
| `DIR-001` | `users.email` unique | Unique index + normalize lowercase |
| `DIR-002` | `users.roles` không rỗng | Validate enum và remove duplicate |
| `DIR-003` | `sections.order` unique trong course | Unique compound index `course_id + order` |
| `DIR-004` | `lessons.order` unique trong section | Unique compound index `section_id + order` |
| `DIR-005` | Mỗi learner chỉ enroll course một lần | Unique compound index `learner_id + course_id` |
| `DIR-006` | Mỗi enrollment chỉ có một progress per lesson | Unique compound index `enrollment_id + lesson_id` |
| `DIR-007` | Payment session paid không tạo nhiều enrollment | Confirm payment idempotent, check `enrollment_id` và unique enrollment |
| `DIR-008` | Token hash không trùng | Unique index `token_hash` |
| `DIR-009` | Upload public_id không trùng | Unique index `public_id` |
| `DIR-010` | Audit log không sửa/xóa | Không expose mutation update/delete |
| `DIR-011` | Notification target phải hợp lệ nếu có `ref_type/ref_id` | Validate ở service trước khi insert |

---

## 5. Cascade, Archive & Delete Rules

| Hành động | Rule |
|---|---|
| Delete draft course | Cho phép nếu course chưa có enrollment; xóa sections, lessons, draft-only upload assets nếu không còn reference |
| Delete published course | Không hard delete; chuyển `archived` |
| Delete course có enrollment | Không hard delete; chuyển `archived` |
| Delete section | Chỉ cho draft/unpublished content; xóa lessons thuộc section nếu chưa có progress |
| Delete lesson | Chỉ cho draft/unpublished content; nếu đã có progress thì ưu tiên archive course hoặc tạo version nội dung sau này |
| Cancel enrollment | Set `status = cancelled`; không xóa enrollment |
| Re-enroll cancelled | Reactivate enrollment cũ, reset `progress_percent`, clear `completed_at`, xóa `lesson_progress` cũ |
| Deactivate user | Set `is_active = false`, revoke refresh tokens, giữ audit/enrollment/message |
| Delete upload asset | Set `status = deleted`, xóa file storage bằng background job hoặc storage service |
| Close ticket | Final state trong MVP; không reopen |

---

## 6. Transaction Boundaries

MongoDB transaction nên dùng cho các thao tác ghi nhiều collection có rủi ro lệch dữ liệu.

| Use case | Collections | Transaction |
|---|---|---:|
| Register | `users`, `audit_logs` | Optional |
| Login | `refresh_tokens`, `audit_logs` | Optional |
| Reset password | `users`, `password_reset_tokens`, `refresh_tokens`, `audit_logs` | Có |
| Enroll course | `enrollments`, `courses`, `notifications`, `audit_logs` | Có |
| Confirm paid course mock payment | `payment_sessions`, `enrollments`, `courses`, `notifications`, `audit_logs` | Có |
| Re-enroll cancelled | `enrollments`, `lesson_progress`, `courses`, `audit_logs` | Có |
| Mark lesson complete | `lesson_progress`, `enrollments`, `notifications`, `audit_logs` | Có |
| Publish course | `courses`, `audit_logs`, optional `notifications` | Có |
| Attach upload | `upload_assets`, target entity, `audit_logs` | Có |
| Assign/resolve ticket | `support_tickets`, `notifications`, `audit_logs` | Có |

Rule:
- Nếu transaction fail, response trả lỗi toàn phần; không để partial write cho mutation nghiệp vụ.
- Audit log có thể ghi sau commit bằng reliable background job nếu không muốn block, nhưng admin destructive action phải đảm bảo audit tồn tại.

---

## 7. Validation Ownership

| Loại validation | Nơi kiểm tra chính | Ví dụ |
|---|---|---|
| Syntax input | GraphQL/REST validation layer | email format, ObjectId format, max length |
| Business rule | Service layer | Course owner, published course, payment session status/expiry |
| Enum/default | Mongoose schema | `status`, `role`, `lesson.type` |
| Unique constraint | Database index | email, token hash, enrollment |
| Cross-collection existence | Service layer | course exists, section belongs to course |
| Security logging | Middleware/service | requestId, IP, user agent |

Không dựa vào frontend để bảo vệ rule. Frontend chỉ hỗ trợ UX.

---

## 8. Retention & Cleanup Jobs

| Job | Tần suất đề xuất | Hành động |
|---|---|---|
| `purgeExpiredRefreshTokens` | Hằng ngày | Xóa token hết hạn nếu TTL chưa xử lý |
| `purgeExpiredPasswordResetTokens` | Hằng giờ | Xóa reset token hết hạn/đã dùng lâu |
| `expirePendingPaymentSessions` | Mỗi 5-15 phút | Chuyển pending session quá hạn sang `expired` |
| `purgeOldNotifications` | Hằng ngày | Xóa notification quá 90 ngày |
| `cleanupOrphanUploads` | Hằng giờ | Xóa file và set asset `deleted` nếu orphan quá 24 giờ |
| `archiveOldTickets` | Hằng tháng | Archive/anonymize ticket quá retention nếu policy yêu cầu |
| `auditRetentionExport` | Hằng tháng/quý | Export archive audit log nếu collection quá lớn |

TTL index có thể xử lý một phần, nhưng job vẫn cần để cleanup file storage và ghi audit/metric.

---

## 9. Environment Rules

| Môi trường | Database | Dữ liệu |
|---|---|---|
| Local | MongoDB local/container | Seed demo được phép |
| Test | MongoDB test DB | Reset trước test run |
| Staging | MongoDB staging | Dữ liệu giả gần production, không dùng PII thật |
| Production | MongoDB managed/replica set | Backup, alert, migration gate bắt buộc |

Production không được dùng:
- `autoIndex: true` nếu index build có thể ảnh hưởng performance.
- Seed demo course/user không kiểm soát.
- Log raw token/password/file content.

---

## 10. Definition Of Done

Database được xem là đủ để bắt đầu code khi:

- [x] Collection list đầy đủ và đồng bộ với auth/upload/API.
- [x] Có ERD và quan hệ polymorphic.
- [x] Có controlled values/enum.
- [x] Có index theo query pattern.
- [x] Có migration/seed strategy.
- [x] Có sample document cho từng collection.
- [x] Có cascade/archive/delete rules.
- [x] Có retention và cleanup jobs.
- [x] Có transaction boundary cho mutation quan trọng.
- [x] Có checklist production trước deploy.
