# Database Sample Documents

> **Mục đích:** Cung cấp document JSON mẫu cho từng collection để backend/frontend/QA thống nhất field format.  
> **Lưu ý:** ObjectId và URL dưới đây là dữ liệu minh họa, không dùng làm seed production trực tiếp.

---

## 1. `users`

```json
{
  "_id": "665a00000000000000000001",
  "full_name": "Nguyen Van Instructor",
  "email": "instructor@example.com",
  "password_hash": "$2b$12$hash_example",
  "avatar_url": "https://storage.example.com/microlearning/avatars/665a00000000000000000001/avatar.webp",
  "roles": ["instructor", "learner"],
  "bio": "Giảng viên React và Node.js.",
  "is_active": true,
  "created_at": "2026-06-22T02:00:00.000Z",
  "updated_at": "2026-06-22T02:00:00.000Z"
}
```

---

## 2. `refresh_tokens`

```json
{
  "_id": "665a00000000000000000011",
  "user_id": "665a00000000000000000001",
  "token_hash": "sha256:refresh_token_hash_example",
  "expires_at": "2026-06-29T02:00:00.000Z",
  "revoked_at": null,
  "replaced_by": null,
  "created_by_ip": "203.0.113.10",
  "user_agent": "Mozilla/5.0",
  "created_at": "2026-06-22T02:00:00.000Z"
}
```

---

## 3. `password_reset_tokens`

```json
{
  "_id": "665a00000000000000000012",
  "user_id": "665a00000000000000000002",
  "token_hash": "sha256:reset_token_hash_example",
  "expires_at": "2026-06-22T02:15:00.000Z",
  "used_at": null,
  "requested_by_ip": "203.0.113.11",
  "user_agent": "Mozilla/5.0",
  "created_at": "2026-06-22T02:00:00.000Z"
}
```

---

## 4. `courses`

```json
{
  "_id": "665a00000000000000000101",
  "title": "React Cơ Bản Cho Người Mới",
  "description": "Khóa học microlearning giúp người mới hiểu component, props, state và hooks cơ bản.",
  "thumbnail_url": "https://storage.example.com/microlearning/thumbnails/react-basic.webp",
  "instructor_id": "665a00000000000000000001",
  "price": 0,
  "level": "beginner",
  "category": "technology",
  "tags": ["react", "frontend", "javascript"],
  "status": "published",
  "is_free_preview": true,
  "total_lessons": 3,
  "total_duration_min": 18,
  "enrollment_count": 120,
  "created_at": "2026-06-22T02:05:00.000Z",
  "updated_at": "2026-06-22T02:30:00.000Z"
}
```

---

## 5. `sections`

```json
{
  "_id": "665a00000000000000000201",
  "course_id": "665a00000000000000000101",
  "title": "Bắt đầu với React",
  "description": "Các khái niệm nền tảng trước khi viết component.",
  "order": 1,
  "created_at": "2026-06-22T02:06:00.000Z",
  "updated_at": "2026-06-22T02:06:00.000Z"
}
```

---

## 6. `lessons`

Video lesson:

```json
{
  "_id": "665a00000000000000000301",
  "section_id": "665a00000000000000000201",
  "course_id": "665a00000000000000000101",
  "title": "Component là gì?",
  "type": "video",
  "order": 1,
  "is_free_preview": true,
  "duration_min": 6,
  "content": {
    "video_url": "https://storage.example.com/microlearning/videos/react-component.mp4",
    "thumbnail_url": "https://storage.example.com/microlearning/thumbnails/react-component.webp",
    "duration_seconds": 360,
    "transcript": "Trong bài này chúng ta sẽ tìm hiểu component..."
  },
  "created_at": "2026-06-22T02:07:00.000Z",
  "updated_at": "2026-06-22T02:07:00.000Z"
}
```

Flashcard lesson:

```json
{
  "_id": "665a00000000000000000302",
  "section_id": "665a00000000000000000201",
  "course_id": "665a00000000000000000101",
  "title": "Ôn tập thuật ngữ React",
  "type": "flashcard",
  "order": 2,
  "is_free_preview": false,
  "duration_min": 4,
  "content": {
    "cards": [
      { "front": "Component là gì?", "back": "Khối giao diện có thể tái sử dụng." },
      { "front": "Props là gì?", "back": "Dữ liệu truyền từ component cha xuống component con." }
    ]
  },
  "created_at": "2026-06-22T02:08:00.000Z",
  "updated_at": "2026-06-22T02:08:00.000Z"
}
```

Article lesson:

```json
{
  "_id": "665a00000000000000000303",
  "section_id": "665a00000000000000000201",
  "course_id": "665a00000000000000000101",
  "title": "Tóm tắt state và props",
  "type": "article",
  "order": 3,
  "is_free_preview": false,
  "duration_min": 8,
  "content": {
    "body": "<p>State là dữ liệu nội bộ của component, còn props là dữ liệu được truyền vào...</p>",
    "reading_time_min": 8
  },
  "created_at": "2026-06-22T02:09:00.000Z",
  "updated_at": "2026-06-22T02:09:00.000Z"
}
```

---

## 7. `enrollments`

```json
{
  "_id": "665a00000000000000000401",
  "learner_id": "665a00000000000000000002",
  "course_id": "665a00000000000000000101",
  "status": "active",
  "progress_percent": 33.33,
  "completed_at": null,
  "enrolled_at": "2026-06-22T03:00:00.000Z",
  "last_accessed_at": "2026-06-22T03:20:00.000Z"
}
```

---

## 8. `payment_sessions`

```json
{
  "_id": "665a00000000000000000451",
  "learner_id": "665a00000000000000000002",
  "course_id": "665a00000000000000000102",
  "amount": 199000,
  "currency": "VND",
  "status": "pending",
  "expires_at": "2026-06-22T03:15:00.000Z",
  "paid_at": null,
  "enrollment_id": null,
  "created_at": "2026-06-22T03:00:00.000Z",
  "updated_at": "2026-06-22T03:00:00.000Z"
}
```

---

## 9. `lesson_progress`

```json
{
  "_id": "665a00000000000000000501",
  "enrollment_id": "665a00000000000000000401",
  "learner_id": "665a00000000000000000002",
  "lesson_id": "665a00000000000000000301",
  "is_completed": true,
  "last_position_sec": 360,
  "completed_at": "2026-06-22T03:18:00.000Z",
  "updated_at": "2026-06-22T03:18:00.000Z"
}
```

---

## 10. `messages`

```json
{
  "_id": "665a00000000000000000601",
  "sender_id": "665a00000000000000000002",
  "receiver_id": "665a00000000000000000001",
  "course_id": "665a00000000000000000101",
  "content": "Em chưa hiểu khác nhau giữa props và state, thầy/cô giải thích thêm giúp em được không?",
  "is_read": false,
  "moderation_status": "visible",
  "deleted_at": null,
  "sent_at": "2026-06-22T03:25:00.000Z"
}
```

---

## 11. `support_tickets`

```json
{
  "_id": "665a00000000000000000701",
  "created_by": "665a00000000000000000002",
  "subject": "Không xem được video bài học",
  "description": "Khi mở bài Component là gì, video tải rất lâu và dừng ở giây thứ 10.",
  "category": "technical",
  "status": "in_progress",
  "priority": "medium",
  "assigned_to": "665a00000000000000000003",
  "resolved_at": null,
  "created_at": "2026-06-22T04:00:00.000Z",
  "updated_at": "2026-06-22T04:05:00.000Z"
}
```

---

## 12. `notifications`

```json
{
  "_id": "665a00000000000000000801",
  "user_id": "665a00000000000000000002",
  "type": "message",
  "title": "Bạn có tin nhắn mới",
  "body": "Instructor đã trả lời câu hỏi trong khóa React Cơ Bản.",
  "ref_id": "665a00000000000000000601",
  "ref_type": "message",
  "is_read": false,
  "read_at": null,
  "expires_at": "2026-09-20T04:10:00.000Z",
  "created_at": "2026-06-22T04:10:00.000Z"
}
```

---

## 13. `upload_assets`

```json
{
  "_id": "665a00000000000000000901",
  "owner_id": "665a00000000000000000001",
  "purpose": "lesson_video",
  "storage_provider": "s3",
  "public_id": "microlearning/videos/665a00000000000000000001/react-component.mp4",
  "url": "https://storage.example.com/microlearning/videos/665a00000000000000000001/react-component.mp4",
  "mime_type": "video/mp4",
  "size_bytes": 52428800,
  "checksum": "sha256:file_hash_example",
  "status": "attached",
  "attached_to": {
    "entity_type": "lesson",
    "entity_id": "665a00000000000000000301",
    "field": "content.video_url"
  },
  "expires_at": null,
  "created_at": "2026-06-22T02:06:30.000Z",
  "updated_at": "2026-06-22T02:07:00.000Z"
}
```

Orphan upload:

```json
{
  "_id": "665a00000000000000000902",
  "owner_id": "665a00000000000000000001",
  "purpose": "course_thumbnail",
  "storage_provider": "s3",
  "public_id": "microlearning/thumbnails/665a00000000000000000001/tmp-thumbnail.webp",
  "url": "https://storage.example.com/microlearning/thumbnails/665a00000000000000000001/tmp-thumbnail.webp",
  "mime_type": "image/webp",
  "size_bytes": 245760,
  "checksum": "sha256:orphan_file_hash_example",
  "status": "uploaded",
  "attached_to": null,
  "expires_at": "2026-06-23T02:06:30.000Z",
  "created_at": "2026-06-22T02:06:30.000Z",
  "updated_at": "2026-06-22T02:06:30.000Z"
}
```

---

## 14. `audit_logs`

```json
{
  "_id": "665a00000000000000001001",
  "actor_id": "665a00000000000000000001",
  "action": "publish_course",
  "target_type": "course",
  "target_id": "665a00000000000000000101",
  "metadata": {
    "before": { "status": "draft" },
    "after": { "status": "published" },
    "reason": "Course passed publish validation"
  },
  "ip_address": "203.0.113.10",
  "user_agent": "Mozilla/5.0",
  "request_id": "req_01J0MICROLEARNING001",
  "created_at": "2026-06-22T02:30:00.000Z"
}
```

---

## 14. Sample Consistency Checklist

- [ ] ObjectId reference tồn tại trong sample tương ứng.
- [ ] Date dùng ISO 8601 UTC.
- [ ] Token chỉ xuất hiện dạng hash.
- [ ] Không có password/token raw.
- [ ] Enum khớp controlled values.
- [ ] Upload attached có `attached_to` đầy đủ.
- [ ] Notification có `expires_at` nếu áp dụng purge 90 ngày.
- [ ] Audit log có `request_id`.
