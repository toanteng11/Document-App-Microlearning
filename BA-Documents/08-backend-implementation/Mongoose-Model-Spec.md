# Mongoose Model Spec

> **Mục đích:** Chuyển collection BA thành schema triển khai backend.  
> **Nguồn:** `../02-data-model/Collection-Schema-Design.md`, `../02-data-model/Database-Implementation-Spec.md`.

---

## 1. Common Model Rules

| Rule | Specification |
|---|---|
| ID | MongoDB ObjectId |
| Date | `created_at`, `updated_at` dùng UTC |
| Timestamps | Có thể dùng Mongoose timestamps với alias snake_case |
| Soft delete | User/course production ưu tiên `is_active`/`archived`, không hard delete dữ liệu đã phát sinh |
| Enum | Validate enum ở Mongoose và validation layer |
| ObjectId | Validate trước khi query |
| Select sensitive | `password_hash`, token hash không select mặc định |

---

## 2. User Model

| Field | Type | Required | Default/Rule |
|---|---|---:|---|
| `full_name` | String | Yes | trim, 2-100 chars |
| `email` | String | Yes | lowercase, trim, unique |
| `password_hash` | String | Yes | select false |
| `avatar_url` | String | No | URL string |
| `roles` | [String] | Yes | enum `admin/instructor/learner`, default `learner` |
| `bio` | String | No | max 500 chars |
| `is_active` | Boolean | Yes | default true |
| `created_at` | Date | Yes | auto |
| `updated_at` | Date | Yes | auto |

Indexes:

```text
unique email
roles
is_active
created_at desc
```

Hooks:
- Hash password outside model in auth service, or use a model method only if consistent.
- Never return `password_hash` in GraphQL type.

---

## 3. RefreshToken Model

| Field | Type | Required | Rule |
|---|---|---:|---|
| `user_id` | ObjectId | Yes | ref users |
| `token_hash` | String | Yes | unique, select false |
| `expires_at` | Date | Yes | TTL/index |
| `revoked_at` | Date | No | null means active |
| `replaced_by` | ObjectId | No | refresh rotation trace |
| `created_by_ip` | String | No | audit |
| `user_agent` | String | No | audit |
| `created_at` | Date | Yes | auto |

Indexes:

```text
unique token_hash
user_id + revoked_at
expires_at TTL
```

---

## 4. PasswordResetToken Model

| Field | Type | Required | Rule |
|---|---|---:|---|
| `user_id` | ObjectId | Yes | ref users |
| `token_hash` | String | Yes | unique, select false |
| `expires_at` | Date | Yes | TTL/index, 15 minutes |
| `used_at` | Date | No | null means unused |
| `requested_by_ip` | String | No | audit |
| `user_agent` | String | No | audit |
| `created_at` | Date | Yes | auto |

Indexes:

```text
unique token_hash
user_id + used_at + created_at desc
expires_at TTL
```

Rules:
- Store only token hash, never raw reset token.
- Mark `used_at` after successful reset.
- Revoke all refresh tokens after password reset.

---

## 5. Course Model

| Field | Type | Required | Default/Rule |
|---|---|---:|---|
| `title` | String | Yes | trim, 10-200 chars |
| `description` | String | Yes | min 20 chars |
| `thumbnail_url` | String | No | URL |
| `instructor_id` | ObjectId | Yes | ref users |
| `price` | Number | Yes | default 0, min 0 |
| `level` | String | Yes | enum |
| `category` | String | Yes | enum |
| `tags` | [String] | No | normalized lowercase |
| `status` | String | Yes | `draft/published/archived`, default draft |
| `is_free_preview` | Boolean | Yes | default true |
| `total_lessons` | Number | Yes | default 0 |
| `total_duration_min` | Number | Yes | default 0 |
| `enrollment_count` | Number | Yes | default 0 |
| `created_at` | Date | Yes | auto |
| `updated_at` | Date | Yes | auto |

Indexes:

```text
status + category + level
instructor_id + status
title text + description text + tags text
created_at desc
```

Service-owned fields:
- `status`
- `total_lessons`
- `total_duration_min`
- `enrollment_count`

---

## 6. Section Model

| Field | Type | Required | Rule |
|---|---|---:|---|
| `course_id` | ObjectId | Yes | ref courses |
| `title` | String | Yes | 2-150 chars |
| `description` | String | No | max 500 chars |
| `order` | Number | Yes | integer >= 1 |
| `created_at` | Date | Yes | auto |
| `updated_at` | Date | Yes | auto |

Indexes:

```text
course_id + order unique
course_id
```

Reorder rule:
- `reorderSections(courseId, sectionIds)` must receive the full ordered list for that course.

---

## 7. Lesson Model

| Field | Type | Required | Rule |
|---|---|---:|---|
| `section_id` | ObjectId | Yes | ref sections |
| `course_id` | ObjectId | Yes | ref courses denormalized |
| `title` | String | Yes | 2-150 chars |
| `type` | String | Yes | `video/flashcard/article` |
| `order` | Number | Yes | integer >= 1 |
| `is_free_preview` | Boolean | Yes | default false |
| `duration_min` | Number | No | min 0 |
| `content` | Object | Yes | validated by type |
| `created_at` | Date | Yes | auto |
| `updated_at` | Date | Yes | auto |

Indexes:

```text
section_id + order unique
course_id
section_id
```

Content validation:

| Type | Required |
|---|---|
| `video` | `content.video_url`, `content.duration_seconds > 0` |
| `flashcard` | `content.cards.length >= 2`, each card has front/back |
| `article` | `content.body.length >= 100` |

---

## 8. Enrollment Model

| Field | Type | Required | Default/Rule |
|---|---|---:|---|
| `learner_id` | ObjectId | Yes | ref users |
| `course_id` | ObjectId | Yes | ref courses |
| `status` | String | Yes | `active/completed/cancelled`, default active |
| `progress_percent` | Number | Yes | 0-100, default 0 |
| `completed_at` | Date | No | set when completed |
| `enrolled_at` | Date | Yes | default now |
| `last_accessed_at` | Date | No | update on learning activity |

Indexes:

```text
learner_id + course_id unique
learner_id + status
course_id + status
```

Re-enroll:
- Do not insert duplicate.
- Reactivate cancelled enrollment and reset progress.

---

## 9. PaymentSession Model

| Field | Type | Required | Default/Rule |
|---|---|---:|---|
| `learner_id` | ObjectId | Yes | ref users |
| `course_id` | ObjectId | Yes | ref courses |
| `amount` | Number | Yes | snapshot from course price, min 0 |
| `currency` | String | Yes | default `VND` |
| `status` | String | Yes | `pending/paid/expired/cancelled`, default pending |
| `expires_at` | Date | Yes | checkout countdown deadline |
| `paid_at` | Date | No | set when mock payment confirmed |
| `enrollment_id` | ObjectId | No | ref enrollments after paid |
| `created_at` | Date | Yes | auto |
| `updated_at` | Date | Yes | auto |

Indexes:

```text
learner_id + course_id + status + created_at desc
expires_at TTL or expiry job
enrollment_id
```

Rules:
- Do not accept `amount` from frontend input.
- Confirm must be idempotent and must not create duplicate enrollment.
- Session `expired/cancelled` cannot become `paid`.

---

## 10. LessonProgress Model

| Field | Type | Required | Rule |
|---|---|---:|---|
| `enrollment_id` | ObjectId | Yes | ref enrollments |
| `learner_id` | ObjectId | Yes | ref users |
| `lesson_id` | ObjectId | Yes | ref lessons |
| `is_completed` | Boolean | Yes | default false |
| `last_position_sec` | Number | No | min 0 |
| `completed_at` | Date | No | set once |
| `updated_at` | Date | Yes | auto |

Indexes:

```text
enrollment_id + lesson_id unique
learner_id + lesson_id
```

Completion:
- Once `is_completed = true`, do not allow revert through public API.

---

## 11. Message Model

| Field | Type | Required | Rule |
|---|---|---:|---|
| `sender_id` | ObjectId | Yes | ref users |
| `receiver_id` | ObjectId | Yes | ref users |
| `course_id` | ObjectId | Yes | ref courses |
| `content` | String | Yes | 1-2000 chars |
| `is_read` | Boolean | Yes | default false |
| `moderation_status` | String | Yes | `visible/hidden/flagged`, default visible |
| `deleted_at` | Date | No | soft delete/hidden from normal UI |
| `sent_at` | Date | Yes | default now |

Indexes:

```text
course_id + sender_id + receiver_id + sent_at
receiver_id + is_read
course_id + sent_at desc
```

---

## 12. SupportTicket Model

| Field | Type | Required | Default/Rule |
|---|---|---:|---|
| `created_by` | ObjectId | Yes | ref users |
| `subject` | String | Yes | min 10, max 200 |
| `description` | String | Yes | min 20 |
| `category` | String | Yes | `technical/billing/content/account/other` |
| `status` | String | Yes | default open |
| `priority` | String | Yes | default medium |
| `assigned_to` | ObjectId | No | ref users/admin in MVP |
| `resolved_at` | Date | No | set on resolved |
| `created_at` | Date | Yes | auto |
| `updated_at` | Date | Yes | auto |

Indexes:

```text
created_by + created_at desc
status + priority + created_at desc
assigned_to + status
```

---

## 13. Notification Model

| Field | Type | Required | Rule |
|---|---|---:|---|
| `user_id` | ObjectId | Yes | ref users |
| `type` | String | Yes | enum |
| `title` | String | Yes | max 150 |
| `body` | String | Yes | max 1000 |
| `ref_id` | ObjectId | No | related resource |
| `ref_type` | String | No | related collection |
| `is_read` | Boolean | Yes | default false |
| `read_at` | Date | No | set when read |
| `expires_at` | Date | No | purge/TTL target |
| `created_at` | Date | Yes | default now |

Indexes:

```text
user_id + is_read + created_at desc
user_id + created_at desc
expires_at TTL or purge job after 90 days
```

---

## 14. UploadAsset Model

| Field | Type | Required | Rule |
|---|---|---:|---|
| `owner_id` | ObjectId | Yes | ref users |
| `purpose` | String | Yes | `avatar/course_thumbnail/lesson_video/lesson_thumbnail/attachment` |
| `storage_provider` | String | Yes | `local/cloudinary/s3/other` |
| `public_id` | String | Yes | unique storage key |
| `url` | String | Yes | trusted storage URL |
| `mime_type` | String | Yes | allowlist validated |
| `size_bytes` | Number | Yes | min 1 |
| `checksum` | String | No | file hash if available |
| `status` | String | Yes | `uploaded/attached/orphaned/deleted/quarantined`, default uploaded |
| `attached_to` | Object | No | `{ entity_type, entity_id, field }` |
| `expires_at` | Date | No | orphan cleanup target |
| `created_at` | Date | Yes | auto |
| `updated_at` | Date | Yes | auto |

Indexes:

```text
unique public_id
owner_id + status + created_at desc
status + expires_at
attached_to.entity_type + attached_to.entity_id
```

Attach rules:
- Upload endpoint creates `uploaded` asset metadata.
- GraphQL attach mutation validates owner/role and sets `attached`.
- Orphan cleanup job deletes unattached files after grace period.

---

## 15. AuditLog Model

| Field | Type | Required | Rule |
|---|---|---:|---|
| `actor_id` | ObjectId | Yes | ref users |
| `action` | String | Yes | controlled action list |
| `target_type` | String | Yes | controlled target list |
| `target_id` | ObjectId | Yes | resource id |
| `metadata` | Object | No | before/after/reason |
| `ip_address` | String | No | normalized |
| `user_agent` | String | No | request context |
| `request_id` | String | Yes | correlation |
| `created_at` | Date | Yes | default now |

Indexes:

```text
actor_id + created_at desc
target_type + target_id
action + created_at desc
created_at desc
```

Immutability:
- No update/delete API.
- If correction is needed, append a new audit record.
