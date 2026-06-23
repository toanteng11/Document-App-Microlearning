# Resolver & Service Contract

> **Mục đích:** Mô tả contract triển khai resolver/service cho các nghiệp vụ backend quan trọng.  
> **Nguyên tắc:** Resolver mỏng, service chịu trách nhiệm validation nghiệp vụ, authorization, DB write và side effects.

---

## 1. Resolver Pattern

```text
resolver(args, context)
  -> requireAuth/role when needed
  -> validate input shape
  -> call service
  -> return result
```

Resolver không được:

- Query nhiều model rải rác nếu service đã có logic.
- Tự ghi audit/notification khi đó là side effect nghiệp vụ.
- Nuốt lỗi và trả `null` cho mutation thất bại.

---

## 2. Service Return & Error Rules

| Rule | Specification |
|---|---|
| Mutation success | Trả entity mới nhất sau write |
| Mutation failure | Throw app error chuẩn |
| Query not found | Trả `null` nếu contract cho phép, hoặc `NOT_FOUND` nếu resource bắt buộc |
| Validation error | `BAD_USER_INPUT`, có `extensions.field` nếu áp dụng |
| Permission error | `FORBIDDEN` |
| Auth error | `UNAUTHENTICATED` |
| Side effect fail | Nếu audit fail cho admin action, fail toàn mutation; notification fail có thể log/retry tùy severity |

---

## 3. AuthService

### `register(input, context)`

Steps:

1. Validate `full_name`, `email`, `password`.
2. Normalize email lowercase.
3. Check duplicate user.
4. Hash password.
5. Create user with `roles = ["learner"]`, `is_active = true`.
6. Create refresh token record.
7. Set auth cookies.
8. Return `AuthPayload`.

Errors:

| Condition | Error |
|---|---|
| Email exists | `CONFLICT` |
| Invalid email/password | `BAD_USER_INPUT` |

### `login(email, password, context)`

Steps:

1. Normalize email.
2. Load user including `password_hash`.
3. Return generic credential error if user not found/password wrong.
4. Check `is_active`.
5. Create access token + refresh token.
6. Store refresh token hash.
7. Set cookies.

Errors:

| Condition | Error |
|---|---|
| Wrong credential | `UNAUTHENTICATED` |
| Inactive user | `FORBIDDEN` or domain code `ACCOUNT_LOCKED` mapped to 403 |

### `refreshToken(context)`

Steps:

1. Read refresh token from cookie.
2. Hash and find active token.
3. Check expiry and revoked state.
4. Load active user.
5. Rotate refresh token if enabled.
6. Issue new access token.

Security:
- Reuse of revoked token should revoke the token family if refresh rotation is enabled.

### `logout(context)`

Steps:

1. Read refresh token cookie if available.
2. Hash token and find active record in `refresh_tokens`.
3. Set `revoked_at = now`.
4. Clear auth cookies.
5. Return success even if token is already missing/revoked.

### `forgotPassword(email, context)`

Steps:

1. Validate and normalize email.
2. Always return safe success-like response.
3. If user exists and active, create `password_reset_tokens` with `token_hash`, `expires_at = now + 15 minutes`.
4. Send reset email through email service.
5. Write security/audit log without raw token.

Security:
- Do not reveal whether email exists.
- Do not store or log raw reset token.

### `resetPassword(token, newPassword, context)`

Steps:

1. Hash incoming token.
2. Find `password_reset_tokens` record by hash.
3. Reject if not found, expired or `used_at` already set.
4. Load active user.
5. Hash new password and update `users.password_hash`.
6. Set reset token `used_at = now`.
7. Revoke all active `refresh_tokens` for the user.
8. Write security/audit log.

Atomicity:
- User password update, reset token used state and refresh token revocation should run in a transaction if possible.

---

## 4. CourseService

### `publishCourse(courseId, actor, context)`

Steps:

1. Require instructor role.
2. Load course.
3. Check course exists.
4. Check actor owns course or admin override if allowed.
5. Count sections by course.
6. Count lessons per section.
7. Fail if no section or any section empty.
8. Update `status = published`.
9. Recompute denormalized fields.
10. Write audit if actor is admin or production policy requires publish audit.
11. Notify instructor.

Errors:

| Condition | Error |
|---|---|
| Course not found | `NOT_FOUND` |
| Not owner | `FORBIDDEN` |
| No section | `BAD_USER_INPUT` with field `sections` |
| Section without lesson | `BAD_USER_INPUT` with field `lessons` |

### `archiveCourse(courseId, reason, actor, context)`

Steps:

1. Require instructor owner or admin.
2. Load course.
3. Update `status = archived`.
4. Keep enrollments untouched.
5. Write audit with reason.
6. Notify instructor if archived by admin.

### `deleteCourse(courseId, actor)`

Rules:
- Instructor owner only.
- Course must be `draft`.
- No enrollment exists.
- Delete course tree: lessons, sections, course.
- Cleanup draft-only `upload_assets` and storage files if no reference remains.

---

## 5. SectionService & LessonService

### `createSection(input, actor)`

Steps:

1. Require instructor.
2. Load course.
3. Check owner.
4. Compute next `order`.
5. Create section.

### `reorderSections(courseId, sectionIds, actor)`

Rules:
- `sectionIds` must contain exactly all current section IDs for that course.
- No duplicate IDs.
- Use transaction/bulkWrite if possible.

### `createLesson(input, actor)`

Steps:

1. Require instructor.
2. Load section + course.
3. Check owner.
4. Validate content by type.
5. Compute next order.
6. Create lesson.
7. Recompute course `total_lessons` and `total_duration_min`.

### `deleteLesson(id, actor)`

Steps:

1. Require owner.
2. Load lesson, section and course.
3. Reject hard delete if course is published or lesson already has `lesson_progress`.
4. Delete lesson only for draft/unpublished content without learner progress.
5. Recompute course totals.
6. Cleanup unattached lesson upload assets if no reference remains.

---

## 6. EnrollmentService

### `enrollCourse(courseId, actor)`

Steps:

1. Require learner role.
2. Load course.
3. Ensure `status = published`.
4. Ensure actor is not course instructor unless actor also intentionally uses learner profile and policy allows; default reject owner.
5. If `price > 0`, require successful `payment_sessions.status = paid` for this learner/course, otherwise return a domain error instructing frontend to create payment session.
6. Find existing enrollment by `(learner_id, course_id)`.
7. If active/completed, throw `CONFLICT`.
8. If cancelled, reactivate same enrollment:
   - `status = active`
   - `progress_percent = 0`
   - `completed_at = null`
   - `enrolled_at = now` or keep original and set `last_accessed_at = now` based reporting decision
   - delete old lesson_progress
9. If none, create enrollment.
10. Increment course `enrollment_count` only for first-time enrollment, not reactivation unless business metric defines otherwise.
11. Create notification.

Decision:
- `enrolled_at` should update on re-enroll if product treats it as new learning attempt. Keep original only if analytics need first enrollment date.

### `createPaymentSession(courseId, actor)`

Steps:

1. Require learner role.
2. Load course and ensure `status = published`.
3. Reject if `price <= 0`; free course must use `enrollCourse`.
4. Reject if actor owns the course.
5. Reject if active/completed enrollment already exists.
6. Expire any previous pending session for same learner/course if it is past `expires_at`.
7. Create or return active pending payment session with:
   - `learner_id`
   - `course_id`
   - `amount = course.price`
   - `currency = VND` by default
   - `status = pending`
   - `expires_at = now + configured countdown`
8. Return session to frontend checkout screen.

### `confirmPaymentSession(sessionId, actor)`

Steps:

1. Require learner role.
2. Load session by id and owner.
3. Reject if session expired/cancelled.
4. If session already paid and enrollment exists, return current result idempotently.
5. Mark session `paid`, set `paid_at`.
6. Create/reactivate enrollment for the course.
7. Create notification enrollment success.
8. Return `PaymentResult` with session and enrollment.

MVP note:
- This is an internal/mock payment confirmation. It does not call bank/payment provider.
- Real provider checkout, webhook verification, refund and revenue report are future scope.

### `cancelEnrollment(enrollmentId, actor)`

Steps:

1. Require learner.
2. Load enrollment.
3. Check owner.
4. If already cancelled, return current enrollment or throw conflict. Recommended: return current state.
5. Set `status = cancelled`.
6. Keep lesson_progress.

---

## 7. ProgressService

### `updateVideoPosition(enrollmentId, lessonId, positionSec, actor)`

Rules:
- Enrollment owner only.
- Enrollment must be active.
- Lesson must belong to enrollment course.
- Lesson type must be `video`.
- `positionSec >= 0`.
- Clamp position to `duration_seconds` if duration known.
- Upsert lesson_progress.

### `markLessonComplete(enrollmentId, lessonId, actor)`

Steps:

1. Require learner.
2. Load enrollment, lesson.
3. Check owner and active enrollment.
4. Check lesson belongs to course.
5. If video, verify watched percent >= 80.
6. Upsert lesson_progress `is_completed = true`.
7. Recalculate `progress_percent`.
8. If 100%, set enrollment `status = completed`, `completed_at = now`.
9. Create course complete notification if newly completed.
10. Return `LessonProgressResult`.

Atomicity:
- Progress upsert + enrollment update should be transaction if possible.

---

## 8. MessageService

### `sendMessage(receiverId, courseId, content, actor)`

Rules:

| Actor | Allowed when |
|---|---|
| Learner | Learner has active/completed enrollment in course and receiver is course instructor |
| Instructor | Instructor owns course and receiver is enrolled learner |

Steps:

1. Validate content length.
2. Validate relationship.
3. Create message with `moderation_status = visible`.
4. Create notification for receiver.

### `markMessageRead(messageId, actor)`

Rules:
- Only receiver can mark read.
- Idempotent; if already read, return current message.

---

## 9. TicketService

### `createSupportTicket(input, actor)`

Steps:

1. Require auth.
2. Validate subject/description/category.
3. Create ticket with `status = open`, `priority = medium`.
4. Notify admins/support.

### `assignTicket(ticketId, assignedTo, admin)`

Steps:

1. Require admin.
2. Load ticket and assignee.
3. Assignee must be admin in MVP. Future support role requires RBAC extension.
4. Set `assigned_to`, `status = in_progress`.
5. Audit and notify creator.

### `resolveTicket(ticketId, admin)`

Rules:
- Must have `assigned_to`.
- Allowed from `in_progress`.
- Sets `resolved_at`.

### `closeTicket(ticketId, admin)`

Rules:
- Allowed from `resolved`.
- `closed` is final.

---

## 10. NotificationService

Interface:

```text
createNotification({ userId, type, title, body, refId, refType })
markRead(userId, notificationId)
markAllRead(userId)
getUnreadCount(userId)
```

Rules:
- New notification sets `is_read = false`.
- Set `expires_at = created_at + 90 days` unless policy overrides.
- `markRead` sets both `is_read = true` and `read_at = now`.

Events:

| Event | Recipient |
|---|---|
| enrollment success | learner |
| new message | receiver |
| ticket update | ticket creator |
| course completed | learner |
| role updated/user locked | target user |

---

## 11. AuditService

Interface:

```text
writeAudit({ actorId, action, targetType, targetId, metadata, context })
```

Must audit:

| Action | Metadata |
|---|---|
| `update_user_role` | oldRoles, newRoles |
| `toggle_user_active` | oldIsActive, newIsActive |
| `archive_course` | oldStatus, newStatus, reason |
| `delete_course` | title, status |
| `assign_ticket` | oldAssignee, newAssignee |
| `resolve_ticket` | resolved_at |
| `close_ticket` | closed_at |

If audit write fails for admin/security action, mutation should fail.

---

## 12. UploadAssetService

### `recordUploadedAsset(uploadResult, actor, purpose, context)`

Steps:

1. Require auth and validate upload endpoint role.
2. Validate MIME, size, extension and magic bytes before storage upload.
3. Upload file through `storage.service`.
4. Create `upload_assets` with:
   - `owner_id = actor._id`
   - `purpose`
   - `public_id`, `url`, `mime_type`, `size_bytes`
   - `status = uploaded`
   - `expires_at = now + 24 hours`
5. Return `asset_id`, `url`, `public_id`.

### `attachAsset(assetIdOrUrl, target, actor, context)`

Steps:

1. Load `upload_assets` by `asset_id`, `public_id` or trusted URL.
2. Check asset exists, owner matches actor or actor is admin.
3. Check asset status is `uploaded` or already `attached` to the same target.
4. Validate actor can update target entity.
5. Update target URL field.
6. Set asset `status = attached`, fill `attached_to`, clear `expires_at`.
7. Write audit for protected entity updates when required.

### `cleanupOrphanUploads(now)`

Steps:

1. Find assets where `status = uploaded` and `expires_at <= now`.
2. Delete file from storage.
3. Set asset `status = deleted` or remove metadata depending retention policy.
4. Log cleanup metrics.
