# 🗂️ Database Schema Diagram — Microlearning App

> Sơ đồ thể hiện quan hệ giữa **10 Collection** trong MongoDB  
> Phiên bản: 1.0 | Ngày: 09/05/2026

---

## 📌 Ký Hiệu Quan Hệ

| Ký Hiệu Mermaid | Ý Nghĩa |
|----------------|---------|
| `||--o{` | Một — Nhiều (One to Many) |
| `||--||` | Một — Một (One to One) |
| `}o--o{` | Nhiều — Nhiều (Many to Many) |
| `||--o|` | Một — Không hoặc Một (One to Zero-or-One) |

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
        date created_at
    }

    AUDIT_LOGS {
        ObjectId _id PK
        ObjectId actor_id FK
        string action
        string target_type
        ObjectId target_id
        object metadata
        string ip_address
        date created_at
    }

    %% ── Quan hệ USERS → COURSES (1 Instructor tạo N khóa học)
    USERS ||--o{ COURSES : "tạo (instructor_id)"

    %% ── Quan hệ COURSES → SECTIONS (1 Course có N Section)
    COURSES ||--o{ SECTIONS : "chứa (course_id)"

    %% ── Quan hệ SECTIONS → LESSONS (1 Section có N Lesson)
    SECTIONS ||--o{ LESSONS : "chứa (section_id)"

    %% ── Quan hệ COURSES → LESSONS (denormalized FK)
    COURSES ||--o{ LESSONS : "thuộc về (course_id)"

    %% ── Quan hệ USERS → ENROLLMENTS (1 Learner đăng ký N khóa)
    USERS ||--o{ ENROLLMENTS : "đăng ký (learner_id)"

    %% ── Quan hệ COURSES → ENROLLMENTS (1 Course có N Enrollment)
    COURSES ||--o{ ENROLLMENTS : "được đăng ký (course_id)"

    %% ── Quan hệ ENROLLMENTS → LESSON_PROGRESS (1 Enrollment có N tiến độ)
    ENROLLMENTS ||--o{ LESSON_PROGRESS : "theo dõi (enrollment_id)"

    %% ── Quan hệ LESSONS → LESSON_PROGRESS (1 Lesson có N tiến độ)
    LESSONS ||--o{ LESSON_PROGRESS : "được ghi nhận (lesson_id)"

    %% ── Quan hệ USERS → LESSON_PROGRESS (denormalized)
    USERS ||--o{ LESSON_PROGRESS : "học (learner_id)"

    %% ── Quan hệ USERS → MESSAGES (người gửi)
    USERS ||--o{ MESSAGES : "gửi (sender_id)"

    %% ── Quan hệ USERS → MESSAGES (người nhận)
    USERS ||--o{ MESSAGES : "nhận (receiver_id)"

    %% ── Quan hệ COURSES → MESSAGES (tin nhắn trong khóa học)
    COURSES ||--o{ MESSAGES : "có tin nhắn (course_id)"

    %% ── Quan hệ USERS → SUPPORT_TICKETS (người tạo ticket)
    USERS ||--o{ SUPPORT_TICKETS : "tạo (created_by)"

    %% ── Quan hệ USERS → SUPPORT_TICKETS (admin xử lý)
    USERS ||--o{ SUPPORT_TICKETS : "xử lý (assigned_to)"

    %% ── Quan hệ USERS → NOTIFICATIONS
    USERS ||--o{ NOTIFICATIONS : "nhận thông báo (user_id)"

    %% ── Quan hệ USERS → AUDIT_LOGS
    USERS ||--o{ AUDIT_LOGS : "thực hiện hành động (actor_id)"
```

---

## 📋 Bảng Tóm Tắt Quan Hệ

| Từ Collection | Quan Hệ | Đến Collection | Khóa Ngoại | Mô Tả |
|--------------|---------|---------------|-----------|-------|
| `users` | 1 → N | `courses` | `instructor_id` | Instructor tạo nhiều khóa học |
| `courses` | 1 → N | `sections` | `course_id` | Khóa học có nhiều chương |
| `sections` | 1 → N | `lessons` | `section_id` | Chương có nhiều bài học |
| `courses` | 1 → N | `lessons` | `course_id` | Denormalized FK để query nhanh |
| `users` | 1 → N | `enrollments` | `learner_id` | Learner đăng ký nhiều khóa |
| `courses` | 1 → N | `enrollments` | `course_id` | Khóa học có nhiều Learner |
| `enrollments` | 1 → N | `lesson_progress` | `enrollment_id` | 1 lượt đăng ký → N tiến độ bài học |
| `lessons` | 1 → N | `lesson_progress` | `lesson_id` | 1 bài học → N bản ghi tiến độ |
| `users` | 1 → N | `lesson_progress` | `learner_id` | Denormalized để query tiến độ |
| `users` | 1 → N | `messages` | `sender_id` | Người gửi tin nhắn |
| `users` | 1 → N | `messages` | `receiver_id` | Người nhận tin nhắn |
| `courses` | 1 → N | `messages` | `course_id` | Tin nhắn thuộc khóa học |
| `users` | 1 → N | `support_tickets` | `created_by` | Người tạo ticket hỗ trợ |
| `users` | 1 → N | `support_tickets` | `assigned_to` | Admin xử lý ticket |
| `users` | 1 → N | `notifications` | `user_id` | Người nhận thông báo |
| `users` | 1 → N | `audit_logs` | `actor_id` | Người thực hiện hành động |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)***  
*Phiên bản: 1.0 | Ngày: 09/05/2026*
