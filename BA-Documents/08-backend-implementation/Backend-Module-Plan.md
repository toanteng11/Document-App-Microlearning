# Backend Module Plan

> **Mục đích:** Chia thứ tự triển khai backend thành các phase rõ ràng, giảm rủi ro phụ thuộc chéo.  
> **Phạm vi:** MVP backend + production readiness baseline.
> **Config source:** Backend env variables và provider decision nằm trong `../07-production-readiness/Environment-Config-Matrix.md`.

---

## 1. Implementation Order

| Phase | Module | Mục tiêu | Phụ thuộc |
|---|---|---|---|
| 0 | Foundation | app, config, db, error, requestId, env validation | none |
| 1 | Models | Mongoose schema + indexes + seed admin | Foundation |
| 2 | Auth | register/login/logout/refresh/reset/change password | Users, RefreshToken, PasswordResetToken models |
| 3 | Users/Admin | profile, user list, role, lock/unlock, audit | Auth, Audit |
| 4 | Courses | course CRUD, publish/archive/delete, stats shell | Auth, Users |
| 5 | Sections/Lessons | content tree, reorder, lesson validation | Courses |
| 6 | Upload | avatar/thumbnail/video upload + attach URL flow | Auth, Courses/Lessons |
| 7 | Enrollment/Payment Session/Progress | enroll/cancel/re-enroll, mock paid checkout, learning progress | Courses/Lessons |
| 8 | Messages/Notifications | messaging, unread count, notification events | Enrollment, Courses |
| 9 | Tickets/Audit | support workflow, audit query | Auth, Users |
| 10 | Production gates | rate limit, depth/cost, logging, backup hooks, tests | All |

---

## 2. Module Deliverables

### Phase 0 - Foundation

| Deliverable | Done when |
|---|---|
| Express app bootstraps | `/health` returns ok |
| Apollo GraphQL mounted | `POST /graphql` accepts basic query |
| Mongo connection | Connect/disconnect handled |
| Error format | GraphQL/REST error maps to code + requestId |
| Env validation | Missing required env fails fast |

### Phase 1 - Models

| Model | Must include |
|---|---|
| User | email unique, password_hash select false, roles enum, is_active default |
| Course | status/category/level enum, instructor index, published catalog indexes |
| Section | unique `(course_id, order)` |
| Lesson | unique `(section_id, order)`, content validation by type |
| Enrollment | unique `(learner_id, course_id)`, progress 0-100 |
| LessonProgress | unique `(enrollment_id, lesson_id)` |
| Message | conversation indexes |
| SupportTicket | status/priority/category indexes |
| Notification | user/read/date indexes, TTL/purge job |
| AuditLog | immutable read model |
| RefreshToken | token hash, user, expires, revoked |
| PasswordResetToken | token hash, user, expires, used_at |
| UploadAsset | owner, public_id, status, attached_to, cleanup indexes |

### Phase 2 - Auth

| API | Done when |
|---|---|
| `register` | Creates learner, hashes password, prevents duplicate email |
| `login` | Blocks inactive user, sets cookies, stores refresh token hash |
| `refreshToken` | Validates cookie token, rotates/reissues access token |
| `logout` | Revokes refresh token and clears cookie |
| `forgotPassword` | Always safe response, stores reset token hash |
| `resetPassword` | One-time token, updates password, revokes sessions |
| `changePassword` | Verifies current password and revokes old refresh tokens |

### Phase 3 - Users/Admin

| API | Done when |
|---|---|
| `getMyProfile`/`updateMyProfile` | User can read/update allowed profile fields |
| `getAllUsers` | Admin-only, paginated, filter by role/status/search |
| `updateUserRole` | Admin-only, no self-remove admin, audit log |
| `toggleUserActive` | Admin-only, no self-lock, audit log |

### Phase 4-5 - Courses/Content

| API | Done when |
|---|---|
| Course CRUD | Owner/admin guards pass |
| Publish | Requires section + lesson per rule |
| Archive | Hides public catalog, preserves enrollment |
| Delete draft | Only owner + draft + no enrollment |
| Section/Lesson reorder | Validates full ordered ID list, transaction if possible |
| Lesson content | Validates video/flashcard/article shape |

### Phase 6 - Upload

| Endpoint | Done when |
|---|---|
| Avatar | Auth user, type/size checked, returns URL |
| Thumbnail | Instructor, type/size checked |
| Video | Instructor, type/size checked, timeout and cleanup strategy |
| Orphan cleanup | Job removes unattached uploaded files after grace period |
| Upload metadata | Creates/updates `upload_assets` for uploaded, attached, orphaned, deleted states |

### Phase 7 - Enrollment/Payment Session/Progress

| API | Done when |
|---|---|
| `enrollCourse` | Free published course only, reactivates cancelled enrollment |
| `createPaymentSession` | Paid published course creates pending mock checkout session with amount/countdown |
| `confirmPaymentSession` | Pending session becomes paid and creates/reactivates enrollment idempotently |
| `cancelEnrollment` | Owner only, status -> cancelled |
| `markLessonComplete` | Owner only, video >=80%, recalculates progress |
| `updateVideoPosition` | Owner only, clamps position to valid duration |
| Progress queries | Return section/lesson progress tree |

### Phase 8-9 - Messages/Tickets/Notifications/Audit

| Module | Done when |
|---|---|
| Messages | Relationship guard prevents cross-course abuse |
| Notifications | Events generated for enrollment/message/ticket/course complete |
| Tickets | open -> in_progress -> resolved -> closed enforced |
| Audit | Admin security/destructive actions recorded and queryable |

---

## 3. Backend Milestones

| Milestone | Output | Can demo |
|---|---|---|
| M1 | Foundation + Auth + Users | Register/login/profile/admin lock |
| M2 | Course authoring | Instructor create/publish course |
| M3 | Learning | Learner enroll, watch, complete |
| M4 | Operations | Messaging, tickets, notifications, audit |
| M5 | Production gates | Security/rate/depth/log/test readiness |

---

## 4. Dependencies & Blockers To Decide

| Decision | Default recommendation |
|---|---|
| Email provider | Abstract `email.service`; use mock in dev |
| Storage provider | Abstract `storage.service`; support local/mock + Cloudinary/S3 later |
| CSRF strategy | Double-submit token if cookie auth is used in browser |
| Refresh token storage | Store hash in `refresh_tokens` collection |
| Transactions | Use Mongo transactions when replica set available; otherwise design idempotent compensation |
| Background queue | Start sync service interface; introduce queue when notification/upload grows |

---

## 5. Coding Readiness Checklist

- [ ] Backend env variables defined in `../07-production-readiness/Environment-Config-Matrix.md`.
- [ ] Model spec approved.
- [ ] GraphQL schema final approved.
- [ ] Auth/session strategy approved.
- [ ] Authorization matrix approved.
- [ ] Validation spec approved.
- [ ] Upload provider abstraction approved.
- [ ] Test plan approved.
