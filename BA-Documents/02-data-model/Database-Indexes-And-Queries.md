# Database Indexes & Query Patterns

> **Mục đích:** Ánh xạ màn hình/API sang query pattern và index MongoDB cần có.  
> **Nguồn:** [Collection-Schema-Design.md](./Collection-Schema-Design.md), [API-Contract-GraphQL.md](../04-api-system/API-Contract-GraphQL.md), [Screen-Implementation-Spec.md](../09-frontend-implementation/Screen-Implementation-Spec.md).

---

## 1. Nguyên Tắc Index

| Nguyên tắc | Quy định |
|---|---|
| List query luôn có pagination | Không query unbounded list ở production |
| Index theo query thật | Chỉ tạo index có màn hình/API dùng |
| Unique index cho rule nghiệp vụ | Email, token hash, enrollment, lesson progress |
| TTL index cho dữ liệu hết hạn | Token, notification, orphan upload |
| Text index giới hạn | Dùng cho search course; không text index tràn lan |
| Index production qua migration | Không phụ thuộc `autoIndex` ở production |

Lưu ý MongoDB:
- TTL index nên dùng single-field như `expires_at`.
- Compound index cần đặt field lọc equality trước, field sort sau.
- Với index text, một collection chỉ nên có một text index.

---

## 2. Index Catalogue

### 2.1 `users`

| Index | Unique | Query dùng |
|---|---:|---|
| `{ email: 1 }` | Có | Register/login/get user by email |
| `{ roles: 1, is_active: 1 }` | Không | Admin filter user theo role/trạng thái |
| `{ created_at: -1 }` | Không | Admin user list |

### 2.2 `refresh_tokens`

| Index | Unique | Query dùng |
|---|---:|---|
| `{ token_hash: 1 }` | Có | Refresh token lookup |
| `{ user_id: 1, revoked_at: 1 }` | Không | Revoke all active sessions |
| `{ expires_at: 1 }` | Không, TTL | Auto purge expired token |

### 2.3 `password_reset_tokens`

| Index | Unique | Query dùng |
|---|---:|---|
| `{ token_hash: 1 }` | Có | Reset password lookup |
| `{ user_id: 1, used_at: 1, created_at: -1 }` | Không | Invalidate old reset tokens |
| `{ expires_at: 1 }` | Không, TTL | Auto purge expired reset token |

### 2.4 `courses`

| Index | Unique | Query dùng |
|---|---:|---|
| `{ status: 1, category: 1, level: 1, created_at: -1 }` | Không | Published course listing/filter |
| `{ instructor_id: 1, status: 1, updated_at: -1 }` | Không | Instructor my courses |
| `{ title: "text", description: "text", tags: "text" }` | Không | Search courses |
| `{ status: 1, price: 1, created_at: -1 }` | Không | Free/paid filter |

### 2.5 `sections`

| Index | Unique | Query dùng |
|---|---:|---|
| `{ course_id: 1, order: 1 }` | Có | Course outline |
| `{ course_id: 1 }` | Không | Delete/archive course cascade |

### 2.6 `lessons`

| Index | Unique | Query dùng |
|---|---:|---|
| `{ section_id: 1, order: 1 }` | Có | Section lesson list |
| `{ course_id: 1, section_id: 1, order: 1 }` | Không | Full course curriculum |
| `{ course_id: 1, is_free_preview: 1 }` | Không | Free preview lesson |

### 2.7 `enrollments`

| Index | Unique | Query dùng |
|---|---:|---|
| `{ learner_id: 1, course_id: 1 }` | Có | Enroll/check enrollment |
| `{ learner_id: 1, status: 1, last_accessed_at: -1 }` | Không | My learning |
| `{ course_id: 1, status: 1, enrolled_at: -1 }` | Không | Course enrollments/stats |

### 2.8 `payment_sessions`

| Index | Unique | Query dùng |
|---|---:|---|
| `{ learner_id: 1, course_id: 1, status: 1, created_at: -1 }` | Không | Find active pending/paid session |
| `{ expires_at: 1 }` | Không, TTL hoặc job | Expire/purge old sessions |
| `{ enrollment_id: 1 }` | Không | Trace payment session to enrollment |

### 2.9 `lesson_progress`

| Index | Unique | Query dùng |
|---|---:|---|
| `{ enrollment_id: 1, lesson_id: 1 }` | Có | Mark complete/get lesson progress |
| `{ enrollment_id: 1, is_completed: 1 }` | Không | Recalculate progress |
| `{ learner_id: 1, lesson_id: 1 }` | Không | Fast ownership check |

### 2.10 `messages`

| Index | Unique | Query dùng |
|---|---:|---|
| `{ course_id: 1, sender_id: 1, receiver_id: 1, sent_at: -1 }` | Không | Conversation |
| `{ receiver_id: 1, is_read: 1, sent_at: -1 }` | Không | Unread message count/list |
| `{ course_id: 1, sent_at: -1 }` | Không | Course message moderation/support lookup |

### 2.11 `support_tickets`

| Index | Unique | Query dùng |
|---|---:|---|
| `{ created_by: 1, created_at: -1 }` | Không | My tickets |
| `{ status: 1, priority: 1, created_at: -1 }` | Không | Admin ticket queue |
| `{ assigned_to: 1, status: 1, updated_at: -1 }` | Không | Assigned tickets |

### 2.12 `notifications`

| Index | Unique | Query dùng |
|---|---:|---|
| `{ user_id: 1, is_read: 1, created_at: -1 }` | Không | Notification center/unread count |
| `{ user_id: 1, created_at: -1 }` | Không | My notifications |
| `{ expires_at: 1 }` | Không, TTL hoặc job | Purge old notifications |

### 2.13 `upload_assets`

| Index | Unique | Query dùng |
|---|---:|---|
| `{ public_id: 1 }` | Có | Storage asset lookup |
| `{ owner_id: 1, status: 1, created_at: -1 }` | Không | User upload history/support |
| `{ status: 1, expires_at: 1 }` | Không | Orphan cleanup |
| `{ "attached_to.entity_type": 1, "attached_to.entity_id": 1 }` | Không | Find files attached to entity |

### 2.14 `audit_logs`

| Index | Unique | Query dùng |
|---|---:|---|
| `{ actor_id: 1, created_at: -1 }` | Không | Admin audit by actor |
| `{ target_type: 1, target_id: 1, created_at: -1 }` | Không | Audit history of resource |
| `{ action: 1, created_at: -1 }` | Không | Audit by action |
| `{ request_id: 1 }` | Không | Trace request |
| `{ created_at: -1 }` | Không | Recent audit list |

---

## 3. API/Screen Query Mapping

| API/Screen | Query Pattern | Index bắt buộc |
|---|---|---|
| Register | find `users` by email | `users.email` unique |
| Login | find `users` by email, create token | `users.email`, `refresh_tokens.token_hash` |
| Refresh token | find active token by hash | `refresh_tokens.token_hash` |
| Forgot/reset password | find/reset token hash | `password_reset_tokens.token_hash` |
| Public course listing | `courses.status=published`, filter category/level, sort created | `courses.status+category+level+created_at` |
| Search courses | text search title/description/tags | `courses` text index |
| Instructor my courses | `courses.instructor_id + status` | `courses.instructor_id+status+updated_at` |
| Course detail | course by id, sections by course, lessons by course | `_id`, `sections.course_id+order`, `lessons.course_id+section_id+order` |
| Publish course validation | count sections/lessons by course | `sections.course_id`, `lessons.course_id` |
| Enroll course | check unique learner/course | `enrollments.learner_id+course_id` |
| My learning | enrollments by learner/status | `enrollments.learner_id+status+last_accessed_at` |
| Course stats | enrollments by course/status | `enrollments.course_id+status+enrolled_at` |
| Payment checkout | find pending/paid session by learner/course | `payment_sessions.learner_id+course_id+status+created_at` |
| Payment session expiry | expire/purge old pending session | `payment_sessions.expires_at` |
| Mark lesson complete | progress by enrollment/lesson | `lesson_progress.enrollment_id+lesson_id` |
| Recalculate progress | count completed by enrollment | `lesson_progress.enrollment_id+is_completed` |
| Conversation | messages by course + pair | `messages.course_id+sender_id+receiver_id+sent_at` |
| Unread messages | receiver unread | `messages.receiver_id+is_read+sent_at` |
| My tickets | tickets by creator | `support_tickets.created_by+created_at` |
| Admin ticket queue | tickets by status/priority | `support_tickets.status+priority+created_at` |
| Notification center | notifications by user/read | `notifications.user_id+is_read+created_at` |
| Upload attach | asset by public_id/owner/status | `upload_assets.public_id`, `upload_assets.owner_id+status` |
| Orphan upload cleanup | assets by status/expires | `upload_assets.status+expires_at` |
| Audit viewer | logs by actor/target/action | `audit_logs.actor_id`, `audit_logs.target_type+target_id`, `audit_logs.action` |

---

## 4. Query Performance Targets

| Query nhóm | P95 mục tiêu MVP | Ghi chú |
|---|---:|---|
| Auth lookup | < 100ms | Không tính email provider |
| Course listing | < 300ms | Có pagination, limit <= 20 default |
| Course detail | < 500ms | Dùng batch/DataLoader cho nested user |
| My learning | < 300ms | Có index learner/status |
| Conversation | < 300ms | Pagination theo `sent_at` |
| Admin ticket queue | < 500ms | Có filter status/priority |
| Audit logs | < 700ms | Có filter bắt buộc khi data lớn |

Acceptance:
- List query phải có `limit`.
- Query không được scan toàn collection ở dữ liệu seed lớn.
- Trước production, chạy explain cho các query trọng yếu và lưu kết quả trong QA evidence.

---

## 5. Index Migration Checklist

- [ ] Tạo unique index trước khi nhập dữ liệu thật.
- [ ] Clean duplicate data trước khi bật unique index.
- [ ] TTL index dùng đúng field Date.
- [ ] Text index chỉ một cái trên `courses`.
- [ ] Index build trên staging trước production.
- [ ] Production index build có rollback plan.
- [ ] Có monitoring slow query sau deploy.
- [ ] Không bật `autoIndex` trong production nếu dùng migration riêng.
