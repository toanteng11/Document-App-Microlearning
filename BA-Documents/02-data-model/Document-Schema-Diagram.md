# 🗂️ Database Schema Diagram — Microlearning App

> Sơ đồ thể hiện quan hệ giữa **14 collection** trong MongoDB.  
> Phiên bản: 1.1 | Ngày cập nhật: 22/06/2026

---

## 📌 Ký Hiệu Quan Hệ

| Ký Hiệu Mermaid | Ý Nghĩa |
|---|---|
| `||--o{` | Một - nhiều |
| `||--o|` | Một - không hoặc một |
| `}o--o{` | Nhiều - nhiều |
| `PK` | Primary key |
| `FK` | Foreign/reference key |
| `UK` | Unique key |

MongoDB không enforce foreign key như RDBMS. Các quan hệ dưới đây là logical relationship được backend service kiểm soát bằng validation, transaction khi cần và index phù hợp.

---

## 🗺️ Entity Relationship Diagram

```mermaid
erDiagram

    USERS {
        ObjectId _id PK
        string full_name
        string email UK
        string password_hash
        string avatar_url
        array roles
        string bio
        boolean is_active
        date created_at
        date updated_at
    }

    REFRESH_TOKENS {
        ObjectId _id PK
        ObjectId user_id FK
        string token_hash UK
        date expires_at
        date revoked_at
        ObjectId replaced_by
        string created_by_ip
        string user_agent
        date created_at
    }

    PASSWORD_RESET_TOKENS {
        ObjectId _id PK
        ObjectId user_id FK
        string token_hash UK
        date expires_at
        date used_at
        string requested_by_ip
        string user_agent
        date created_at
    }

    COURSES {
        ObjectId _id PK
        string title
        string description
        string thumbnail_url
        ObjectId instructor_id FK
        number price
        string level
        string category
        array tags
        string status
        boolean is_free_preview
        number total_lessons
        number total_duration_min
        number enrollment_count
        date created_at
        date updated_at
    }

    SECTIONS {
        ObjectId _id PK
        ObjectId course_id FK
        string title
        string description
        number order
        date created_at
        date updated_at
    }

    LESSONS {
        ObjectId _id PK
        ObjectId section_id FK
        ObjectId course_id FK
        string title
        string type
        number order
        boolean is_free_preview
        number duration_min
        object content
        date created_at
        date updated_at
    }

    ENROLLMENTS {
        ObjectId _id PK
        ObjectId learner_id FK
        ObjectId course_id FK
        string status
        number progress_percent
        date completed_at
        date enrolled_at
        date last_accessed_at
    }

    PAYMENT_SESSIONS {
        ObjectId _id PK
        ObjectId learner_id FK
        ObjectId course_id FK
        number amount
        string currency
        string status
        date expires_at
        date paid_at
        ObjectId enrollment_id FK
        date created_at
        date updated_at
    }

    LESSON_PROGRESS {
        ObjectId _id PK
        ObjectId enrollment_id FK
        ObjectId learner_id FK
        ObjectId lesson_id FK
        boolean is_completed
        number last_position_sec
        date completed_at
        date updated_at
    }

    MESSAGES {
        ObjectId _id PK
        ObjectId sender_id FK
        ObjectId receiver_id FK
        ObjectId course_id FK
        string content
        boolean is_read
        string moderation_status
        date deleted_at
        date sent_at
    }

    SUPPORT_TICKETS {
        ObjectId _id PK
        ObjectId created_by FK
        string subject
        string description
        string category
        string status
        string priority
        ObjectId assigned_to FK
        date resolved_at
        date created_at
        date updated_at
    }

    NOTIFICATIONS {
        ObjectId _id PK
        ObjectId user_id FK
        string type
        string title
        string body
        ObjectId ref_id
        string ref_type
        boolean is_read
        date read_at
        date expires_at
        date created_at
    }

    UPLOAD_ASSETS {
        ObjectId _id PK
        ObjectId owner_id FK
        string purpose
        string storage_provider
        string public_id UK
        string url
        string mime_type
        number size_bytes
        string checksum
        string status
        object attached_to
        date expires_at
        date created_at
        date updated_at
    }

    AUDIT_LOGS {
        ObjectId _id PK
        ObjectId actor_id FK
        string action
        string target_type
        ObjectId target_id
        object metadata
        string ip_address
        string user_agent
        string request_id
        date created_at
    }

    USERS ||--o{ REFRESH_TOKENS : "owns sessions"
    USERS ||--o{ PASSWORD_RESET_TOKENS : "requests reset"
    USERS ||--o{ COURSES : "creates"
    COURSES ||--o{ SECTIONS : "contains"
    COURSES ||--o{ LESSONS : "denormalized course_id"
    SECTIONS ||--o{ LESSONS : "contains"
    USERS ||--o{ ENROLLMENTS : "learner_id"
    COURSES ||--o{ ENROLLMENTS : "course_id"
    USERS ||--o{ PAYMENT_SESSIONS : "learner_id"
    COURSES ||--o{ PAYMENT_SESSIONS : "course_id"
    PAYMENT_SESSIONS ||--o| ENROLLMENTS : "creates enrollment"
    ENROLLMENTS ||--o{ LESSON_PROGRESS : "tracks"
    USERS ||--o{ LESSON_PROGRESS : "learner_id"
    LESSONS ||--o{ LESSON_PROGRESS : "lesson_id"
    USERS ||--o{ MESSAGES : "sender_id"
    USERS ||--o{ MESSAGES : "receiver_id"
    COURSES ||--o{ MESSAGES : "course context"
    USERS ||--o{ SUPPORT_TICKETS : "created_by"
    USERS ||--o{ SUPPORT_TICKETS : "assigned_to"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ UPLOAD_ASSETS : "owner_id"
    USERS ||--o{ AUDIT_LOGS : "actor_id"
```

---

## 📋 Bảng Tóm Tắt Quan Hệ

| Từ Collection | Quan Hệ | Đến Collection | Khóa | Mô Tả |
|---|---|---|---|---|
| `users` | 1 -> N | `refresh_tokens` | `user_id` | Một user có nhiều refresh session |
| `users` | 1 -> N | `password_reset_tokens` | `user_id` | Một user có nhiều request reset theo thời gian |
| `users` | 1 -> N | `courses` | `instructor_id` | Instructor tạo nhiều khóa học |
| `courses` | 1 -> N | `sections` | `course_id` | Course có nhiều section |
| `sections` | 1 -> N | `lessons` | `section_id` | Section có nhiều lesson |
| `courses` | 1 -> N | `lessons` | `course_id` | Denormalized FK để query lesson theo course |
| `users` | 1 -> N | `enrollments` | `learner_id` | Learner đăng ký nhiều khóa |
| `courses` | 1 -> N | `enrollments` | `course_id` | Course có nhiều enrollment |
| `users` | 1 -> N | `payment_sessions` | `learner_id` | Learner có nhiều phiên thanh toán mô phỏng |
| `courses` | 1 -> N | `payment_sessions` | `course_id` | Course trả phí có nhiều payment session |
| `payment_sessions` | 1 -> 0..1 | `enrollments` | `enrollment_id` | Session paid tạo hoặc gắn với enrollment |
| `enrollments` | 1 -> N | `lesson_progress` | `enrollment_id` | Một enrollment có tiến độ nhiều lesson |
| `users` | 1 -> N | `lesson_progress` | `learner_id` | Denormalized để query nhanh tiến độ user |
| `lessons` | 1 -> N | `lesson_progress` | `lesson_id` | Một lesson có nhiều bản ghi tiến độ |
| `users` | 1 -> N | `messages` | `sender_id` | User gửi nhiều tin nhắn |
| `users` | 1 -> N | `messages` | `receiver_id` | User nhận nhiều tin nhắn |
| `courses` | 1 -> N | `messages` | `course_id` | Tin nhắn nằm trong context course |
| `users` | 1 -> N | `support_tickets` | `created_by` | User tạo nhiều ticket |
| `users` | 1 -> N | `support_tickets` | `assigned_to` | Admin được gán xử lý nhiều ticket |
| `users` | 1 -> N | `notifications` | `user_id` | User nhận nhiều thông báo |
| `users` | 1 -> N | `upload_assets` | `owner_id` | User upload nhiều file |
| `users` | 1 -> N | `audit_logs` | `actor_id` | User tạo nhiều audit event |

---

## 🧩 Quan Hệ Polymorphic

Một số collection dùng quan hệ polymorphic thay vì FK cố định:

| Collection | Field | Mục Đích | Giá Trị Hợp Lệ |
|---|---|---|---|
| `upload_assets` | `attached_to.entity_type` | File được gắn vào entity nào | `user`, `course`, `lesson`, `support_ticket` |
| `upload_assets` | `attached_to.entity_id` | ID entity được gắn file | ObjectId của entity tương ứng |
| `upload_assets` | `attached_to.field` | Field đích | `avatar_url`, `thumbnail_url`, `content.video_url`, `attachment` |
| `notifications` | `ref_type`, `ref_id` | Điều hướng đến nguồn tạo notification | `course`, `lesson`, `enrollment`, `message`, `support_ticket`, `user`, `system` |
| `audit_logs` | `target_type`, `target_id` | Truy vết entity bị tác động | Xem controlled values trong `Collection-Schema-Design.md` |

Business rule:
- Backend phải validate `entity_type/ref_type/target_type` trước khi ghi.
- Với `upload_assets`, service attach phải kiểm tra owner/role của entity đích.
- Với `audit_logs`, target có thể đã bị archive/deactivate, không được xóa audit do target không còn active.

---

## 🔐 Quan Hệ Bảo Mật

| Luồng | Collection Liên Quan | Rule |
|---|---|---|
| Login | `users`, `refresh_tokens`, `audit_logs` | Tạo refresh token hash, không lưu token raw |
| Logout | `refresh_tokens`, `audit_logs` | Set `revoked_at` |
| Forgot password | `users`, `password_reset_tokens`, `audit_logs` | Response an toàn, reset token hash TTL 15 phút |
| Reset password | `users`, `password_reset_tokens`, `refresh_tokens`, `audit_logs` | Set `used_at`, đổi password hash, revoke sessions |
| Confirm payment session | `payment_sessions`, `enrollments`, `courses`, `notifications`, `audit_logs` | Session paid mới cấp quyền học paid course |
| Upload | `upload_assets`, target entity, `audit_logs` | Upload trước, attach sau, cleanup orphan |
| Admin action | Target collection, `audit_logs` | Ghi audit append-only với `request_id` |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)**.*  
*Phiên bản: 1.1 | Ngày cập nhật: 22/06/2026*
