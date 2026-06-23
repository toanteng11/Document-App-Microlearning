# State Diagram - Microlearning App

> **Mục đích:** Mô tả vòng đời trạng thái của các entity/API resource quan trọng để Backend, Frontend và QA thống nhất transition hợp lệ.  
> **Nguồn:** [Business-Rules.md](../01-requirements/Business-Rules.md), [Collection-Schema-Design.md](../02-data-model/Collection-Schema-Design.md), [API-Contract-GraphQL.md](./API-Contract-GraphQL.md).  
> **Phiên bản:** 1.1 | **Ngày cập nhật:** 22/06/2026 | **Tác giả:** Business Analyst

---

## 1. Tổng Quan Entity Có State

| Entity | Field state chính | Phase | Ghi chú |
|---|---|---|---|
| Course | `courses.status` | MVP | `draft`, `published`, `archived` |
| Enrollment | `enrollments.status` | MVP | `active`, `completed`, `cancelled` |
| Payment Session | `payment_sessions.status` | MVP | `pending`, `paid`, `expired`, `cancelled` |
| Support Ticket | `support_tickets.status` | MVP | `open`, `in_progress`, `resolved`, `closed` |
| User Account | `users.is_active` | MVP | Active/inactive |
| Lesson Progress | `lesson_progress.is_completed` | MVP | Completion một chiều |
| Upload Asset | `upload_assets.status` | MVP | Uploaded/attached/deleted |
| Notification | `notifications.is_read`, `expires_at` | MVP | Read state + retention |
| Refresh Token | `refresh_tokens.revoked_at`, `expires_at` | MVP | Active/revoked/expired |
| Password Reset Token | `password_reset_tokens.used_at`, `expires_at` | MVP | One-time token |
| Audit Log | Append-only record | MVP/Production | Không update/delete qua API |

---

## 2. Course Lifecycle

```mermaid
stateDiagram-v2
    [*] --> draft : createCourse
    draft --> published : publishCourse\n[>=1 section, every section has lesson]
    draft --> deleted : deleteCourse\n[draft + no enrollment]
    published --> archived : archiveCourse\n[owner/admin]
    archived --> [*] : hidden from catalog\n[kept for evidence/history]
    deleted --> [*]
```

| State | Public visible | Learner enroll | Existing learner access | Ghi chú |
|---|---|---|---|---|
| `draft` | No | No | No | Chỉ owner/admin xem được |
| `published` | Yes | Yes nếu `price=0`; nếu `price>0` cần payment session paid | Yes | Paid course dùng checkout mô phỏng trong MVP |
| `archived` | No | No | Theo policy; mặc định giữ enrollment/progress | Dùng để ẩn nội dung vi phạm/lỗi thời |
| `deleted` | No | No | No | Chỉ áp dụng draft chưa có enrollment |

Không có API MVP cho `published -> draft`, `archived -> published` hoặc hard delete archived course. Nếu cần restore/unpublish, phải bổ sung API và business rule riêng.

---

## 3. Enrollment Lifecycle

```mermaid
stateDiagram-v2
    [*] --> active : enrollCourse\n[published + free + no active/completed duplicate]
    [*] --> active : confirmPaymentSession\n[published + paid + session paid]
    active --> completed : System recalculates progress=100
    active --> cancelled : cancelEnrollment
    cancelled --> active : enrollCourse again\n[reactivate + reset progress + delete old lesson_progress]
    completed --> [*] : completed learner keeps access
```

| State | Quyền học | Progress | Transition hợp lệ |
|---|---|---|---|
| `active` | Yes | 0-99 hoặc đang học | `completed`, `cancelled` |
| `completed` | Yes | 100 | Không tạo duplicate enrollment |
| `cancelled` | No | Reset khi re-enroll | `active` qua re-enroll |

Rule chính:
- Unique `(learner_id, course_id)`.
- Re-enroll bản ghi `cancelled` bằng cách reactivate, reset `progress_percent`, clear `completed_at` và xóa `lesson_progress` cũ.
- Enrollment không hard delete.

---

## 4. Payment Session Lifecycle

```mermaid
stateDiagram-v2
    [*] --> pending : createPaymentSession\n[published + paid course]
    pending --> paid : confirmPaymentSession\n[not expired]
    pending --> expired : expires_at reached
    pending --> cancelled : user/system cancel if needed
    paid --> [*] : enrollment active
    expired --> [*] : no enrollment
    cancelled --> [*]
```

| State | Có thể cấp quyền học? | Transition hợp lệ |
|---|---|---|
| `pending` | No | `paid`, `expired`, `cancelled` |
| `paid` | Yes | Final for MVP |
| `expired` | No | Final; Learner tạo session mới |
| `cancelled` | No | Final |

Rule chính:
- `amount` lấy từ course tại thời điểm tạo session.
- Session hết hạn không tạo enrollment.
- Confirm thành công tạo hoặc reactivate enrollment active.
- Confirm phải idempotent, không tạo duplicate enrollment.

---

## 5. Support Ticket Lifecycle

```mermaid
stateDiagram-v2
    [*] --> open : createSupportTicket
    open --> in_progress : assignTicket\n[assigned_to required]
    in_progress --> resolved : resolveTicket\n[resolved_at set]
    resolved --> closed : closeTicket
    closed --> [*] : final
```

| State | Người đổi state | User nhận notification | Ghi chú |
|---|---|---|---|
| `open` | System khi tạo ticket | Admin/support nhận notify | Chờ xử lý |
| `in_progress` | Admin | Ticket creator | Phải có `assigned_to` |
| `resolved` | Admin | Ticket creator | Set `resolved_at` |
| `closed` | Admin | Ticket creator | Final trong MVP |

MVP không có reopen closed ticket. Nếu vấn đề tái phát, user tạo ticket mới.

---

## 6. User Account State

```mermaid
stateDiagram-v2
    [*] --> active : register / seed admin
    active --> inactive : toggleUserActive(false)\n[Admin, not self-lock]
    inactive --> active : toggleUserActive(true)\n[Admin]
```

| State | Login | Protected API | Dữ liệu |
|---|---|---|---|
| `active` | Yes | Yes theo role | Giữ đầy đủ |
| `inactive` | No | No | Giữ dữ liệu, revoke refresh tokens |

Rule chính:
- Admin không self-lock.
- Không được làm mất admin cuối cùng.
- Lock user phải revoke refresh tokens liên quan.

---

## 7. Lesson Progress State

```mermaid
stateDiagram-v2
    [*] --> not_started : Enrollment active, chưa mở lesson
    not_started --> in_progress : getLessonById/updateVideoPosition
    in_progress --> in_progress : updateVideoPosition\n[video]
    in_progress --> completed : markLessonComplete\n[video watched >=80% if video]
    completed --> completed : idempotent complete
```

| State | Record DB | `is_completed` | Ghi chú |
|---|---|---|---|
| `not_started` | No | N/A | Chưa có `lesson_progress` |
| `in_progress` | Yes | `false` | Có thể có `last_position_sec` |
| `completed` | Yes | `true` | Completion một chiều |

Không có API bỏ hoàn thành lesson trong MVP.

---

## 8. Upload Asset Lifecycle

```mermaid
stateDiagram-v2
    [*] --> uploaded : REST upload success
    uploaded --> attached : GraphQL attach mutation succeeds
    uploaded --> deleted : cleanupOrphanUploads\n[expires_at reached]
    attached --> deleted : owner replaces/deletes draft entity\n[policy safe cleanup]
    deleted --> [*]
```

| State | Ý nghĩa | Ai chuyển |
|---|---|---|
| `uploaded` | File đã nằm trong storage nhưng chưa gắn entity | REST upload endpoint |
| `attached` | File đã được attach vào avatar/course/lesson | GraphQL mutation/service |
| `deleted` | File đã bị cleanup khỏi storage hoặc đánh dấu xóa | Cleanup job/service |

Attach mutation phải kiểm tra owner/role và trusted storage URL hoặc `asset_id`.

---

## 9. Notification Read/Retention State

```mermaid
stateDiagram-v2
    [*] --> unread : createNotification
    unread --> read : markNotificationRead / markAllNotificationsRead
    read --> expired : retention expires
    unread --> expired : retention expires
    expired --> deleted : purge job / TTL
    deleted --> [*]
```

| State | Field |
|---|---|
| `unread` | `is_read=false`, `read_at=null` |
| `read` | `is_read=true`, `read_at=now` |
| `expired/deleted` | `expires_at <= now`, purge theo retention |

User chỉ được đọc/mark notification của chính mình.

---

## 10. Token Lifecycle

### 10.1 Refresh Token

```mermaid
stateDiagram-v2
    [*] --> active : login/register/refresh
    active --> revoked : logout/changePassword/resetPassword/userLock
    active --> expired : expires_at reached
    revoked --> [*]
    expired --> purged : TTL/job
    purged --> [*]
```

### 10.2 Password Reset Token

```mermaid
stateDiagram-v2
    [*] --> active : forgotPassword
    active --> used : resetPassword success
    active --> expired : expires_at reached
    used --> purged : TTL/job
    expired --> purged : TTL/job
    purged --> [*]
```

Raw token không được lưu DB/log; chỉ lưu token hash.

---

## 11. Audit Log Lifecycle

```mermaid
stateDiagram-v2
    [*] --> appended : writeAudit
    appended --> archived : retention archive job
    archived --> [*]
```

| Rule | Ý nghĩa |
|---|---|
| Append-only | Không có API update/delete audit log |
| Required for admin/security actions | Nếu audit fail, mutation admin/security phải fail |
| Retention | Giữ tối thiểu theo policy production |

---

## 12. Tổng Hợp Transition Qua API

| Entity | Transition | API/Job | Phase |
|---|---|---|---|
| Course | `(new) -> draft` | `createCourse` | MVP |
| Course | `draft -> published` | `publishCourse` | MVP |
| Course | `draft -> deleted` | `deleteCourse` | MVP |
| Course | `published -> archived` | `archiveCourse` | MVP |
| Enrollment | `(new) -> active` | `enrollCourse` | MVP |
| PaymentSession | `(new) -> pending` | `createPaymentSession` | MVP |
| PaymentSession | `pending -> paid` | `confirmPaymentSession` | MVP |
| PaymentSession | `pending -> expired` | `expirePendingPaymentSessions` job | MVP |
| Enrollment | `active -> completed` | `markLessonComplete` + progress recalculation | MVP |
| Enrollment | `active -> cancelled` | `cancelEnrollment` | MVP |
| Enrollment | `cancelled -> active` | `enrollCourse` reactivation | MVP |
| Ticket | `(new) -> open` | `createSupportTicket` | MVP |
| Ticket | `open -> in_progress` | `assignTicket` | MVP |
| Ticket | `in_progress -> resolved` | `resolveTicket` | MVP |
| Ticket | `resolved -> closed` | `closeTicket` | MVP |
| User | `active <-> inactive` | `toggleUserActive` | MVP |
| LessonProgress | `not_started/in_progress -> completed` | `markLessonComplete` | MVP |
| UploadAsset | `uploaded -> attached` | Attach GraphQL mutation | MVP |
| UploadAsset | `uploaded -> deleted` | `cleanupOrphanUploads` job | MVP |
| Notification | `unread -> read` | `markNotificationRead`, `markAllNotificationsRead` | MVP |
| Token | `active -> revoked/expired/purged` | Auth mutations + job/TTL | MVP |
| AuditLog | `appended -> archived` | Retention job | Production |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)**.*  
*Phiên bản: 1.1 | Ngày cập nhật: 22/06/2026*
