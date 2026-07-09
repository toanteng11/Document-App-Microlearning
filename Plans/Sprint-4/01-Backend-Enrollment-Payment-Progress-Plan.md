# 01 - Backend Enrollment, Payment & Progress Plan

> **Muc dich:** Phan tich chi tiet backend Sprint 4 de code dung BA cho enrollment, payment session mo phong, learning access va progress tracking.

---

## 1. Backend Sprint 4 Scope

| Module                | Output                                                                                 |
| --------------------- | -------------------------------------------------------------------------------------- |
| `enrollments`         | Enrollment model, service, queries, free enroll, cancel/re-enroll                      |
| `payments`            | DB-backed mock payment session, expiry, confirm idempotent                             |
| `progress`            | Lesson progress model, video position, mark complete, course progress tree             |
| `learning-access`     | Shared guard for full lesson access                                                    |
| `courses` integration | Increment `enrollment_count`, block delete course with enrollment, support stats later |
| `lessons` integration | `getLessonById` respects enrolled/free preview/owner/admin                             |
| GraphQL               | Add types/enums/queries/mutations                                                      |
| Tests                 | Integration coverage for TC-ENROLL, TC-PAY, TC-PROGRESS                                |

---

## 2. BA Rules Backend Must Enforce

| Rule             | Backend enforcement                                        |
| ---------------- | ---------------------------------------------------------- |
| `BR-ENROLL-01`   | Only user with `learner` role can enroll/cancel/progress   |
| `BR-ENROLL-02`   | Unique `(learner_id, course_id)`                           |
| `BR-ENROLL-03`   | Course owner cannot enroll own course by default           |
| `BR-ENROLL-04`   | Only `published` course can be enrolled                    |
| `BR-ENROLL-05`   | Free course creates enrollment immediately                 |
| `BR-ENROLL-06`   | No hard delete enrollment in public API                    |
| `BR-ENROLL-07`   | Cancelled enrollment can be reactivated and progress reset |
| `BR-ENROLL-08`   | Enrollment controls locked lesson access                   |
| `BR-PAY-01`      | Mock payment only; no provider call                        |
| `BR-PAY-02`      | Paid course creates enrollment only after session paid     |
| `BR-PAY-03`      | Session expires by `expires_at`                            |
| `BR-PAY-04`      | `amount` snapshot from course price, never from client     |
| `BR-PAY-05`      | Confirm payment is idempotent                              |
| `BR-PROGRESS-01` | `progress_percent` recalculated by service only            |
| `BR-PROGRESS-03` | Video complete requires watched percent >= 80              |
| `BR-PROGRESS-04` | Completion is one-way                                      |
| `BR-PROGRESS-05` | 100% sets enrollment `completed`                           |
| `BR-PROGRESS-09` | Progress owner only                                        |

---

## 3. Proposed Backend Folder Structure

```text
Backend/src/
├── models/
│   ├── Enrollment.model.ts
│   ├── PaymentSession.model.ts
│   └── LessonProgress.model.ts
├── modules/
│   ├── enrollments/
│   │   ├── enrollment.service.ts
│   │   ├── enrollment.validation.ts
│   │   └── enrollment.types.ts
│   ├── payments/
│   │   ├── payment-session.service.ts
│   │   ├── payment-session.validation.ts
│   │   └── payment-session.types.ts
│   ├── progress/
│   │   ├── progress.service.ts
│   │   ├── progress.validation.ts
│   │   └── progress.types.ts
│   └── learning-access/
│       └── learning-access.service.ts
└── tests/integration/
    ├── enrollments-payments.test.ts
    └── progress-learning.test.ts
```

Neu codebase hien tai da co naming khac, uu tien pattern hien co.

---

## 4. Models

### 4.1 `Enrollment`

| Field              | Type      | Rule                                           |
| ------------------ | --------- | ---------------------------------------------- |
| `learner_id`       | ObjectId  | required, ref users                            |
| `course_id`        | ObjectId  | required, ref courses                          |
| `status`           | string    | `active/completed/cancelled`, default `active` |
| `progress_percent` | number    | 0-100, default 0, service-owned                |
| `completed_at`     | Date/null | set when completed                             |
| `enrolled_at`      | Date      | set on create/reactivate                       |
| `last_accessed_at` | Date/null | update when learner opens/progresses           |
| `created_at`       | Date      | auto                                           |
| `updated_at`       | Date      | auto                                           |

Indexes:

```text
learner_id + course_id unique
learner_id + status
course_id + status
updated_at desc
```

Important:

- Duplicate active/completed enrollment returns `CONFLICT`.
- Cancelled enrollment is reused on re-enroll.
- Reactivation resets progress and deletes old `lesson_progress`.

### 4.2 `PaymentSession`

| Field           | Type          | Rule                                                |
| --------------- | ------------- | --------------------------------------------------- |
| `learner_id`    | ObjectId      | required, ref users                                 |
| `course_id`     | ObjectId      | required, ref courses                               |
| `amount`        | number        | required, snapshot from course price                |
| `currency`      | string        | default `VND`                                       |
| `status`        | string        | `pending/paid/expired/cancelled`, default `pending` |
| `expires_at`    | Date          | now + `PAYMENT_SESSION_TTL_MINUTES`                 |
| `paid_at`       | Date/null     | set when confirmed                                  |
| `enrollment_id` | ObjectId/null | set after paid                                      |
| `created_at`    | Date          | auto                                                |
| `updated_at`    | Date          | auto                                                |

Indexes:

```text
learner_id + course_id + status + created_at desc
expires_at
enrollment_id
```

Important:

- Do not accept `amount` from frontend.
- `expired/cancelled` cannot become `paid`.
- Confirm is idempotent if session already `paid` and enrollment exists.

### 4.3 `LessonProgress`

| Field               | Type        | Rule                         |
| ------------------- | ----------- | ---------------------------- |
| `enrollment_id`     | ObjectId    | required, ref enrollments    |
| `learner_id`        | ObjectId    | required, denormalized owner |
| `lesson_id`         | ObjectId    | required, ref lessons        |
| `is_completed`      | boolean     | default false                |
| `last_position_sec` | number/null | min 0, for video             |
| `completed_at`      | Date/null   | set once                     |
| `created_at`        | Date        | auto                         |
| `updated_at`        | Date        | auto                         |

Indexes:

```text
enrollment_id + lesson_id unique
learner_id + lesson_id
enrollment_id + is_completed
```

Important:

- Completion is one-way.
- Upsert by `(enrollment_id, lesson_id)`.
- Never trust client to set `is_completed=false`.

---

## 5. GraphQL Contract

### 5.1 Enums

```graphql
enum EnrollmentStatus {
  active
  completed
  cancelled
}

enum PaymentSessionStatus {
  pending
  paid
  expired
  cancelled
}
```

### 5.2 Types

```graphql
type Enrollment {
  _id: ID!
  learner: User!
  course: Course!
  status: EnrollmentStatus!
  progress_percent: Float!
  completed_at: Date
  enrolled_at: Date!
  last_accessed_at: Date
  created_at: Date!
  updated_at: Date!
}

type PaymentSession {
  _id: ID!
  learner: User!
  course: Course!
  amount: Float!
  currency: String!
  status: PaymentSessionStatus!
  expires_at: Date!
  paid_at: Date
  enrollment: Enrollment
  created_at: Date!
  updated_at: Date!
}

type PaymentResult {
  session: PaymentSession!
  enrollment: Enrollment!
}

type LessonProgressItem {
  _id: ID!
  lesson: Lesson!
  is_completed: Boolean!
  last_position_sec: Int
  completed_at: Date
  updated_at: Date!
}

type LessonProgressResult {
  lessonProgress: LessonProgressItem!
  enrollment: Enrollment!
}

type CourseProgressResult {
  enrollment: Enrollment!
  sections: [SectionProgress!]!
}

type SectionProgress {
  section: Section!
  lessons: [LessonProgressItem!]!
  completed_count: Int!
  total_count: Int!
}

type EnrollmentListResult {
  enrollments: [Enrollment!]!
  pagination: PaginationInfo!
}
```

### 5.3 Queries

| Query                                        | Access           | Notes                                                                      |
| -------------------------------------------- | ---------------- | -------------------------------------------------------------------------- |
| `getMyEnrollments(status, pagination)`       | Learner          | Owner only, sort `last_accessed_at desc`, then `enrolled_at desc`          |
| `getEnrollmentDetail(id)`                    | Learner          | Owner only                                                                 |
| `checkEnrollment(courseId)`                  | Learner          | Return enrollment or null                                                  |
| `getCourseEnrollments(courseId, pagination)` | Instructor/Admin | Owner instructor or admin; can be deferred if stats not in Sprint 4        |
| `getPaymentSession(id)`                      | Learner          | Owner only; expired session should return status expired after lazy update |
| `getLessonProgress(enrollmentId, lessonId)`  | Learner          | Owner only                                                                 |
| `getCourseProgress(enrollmentId)`            | Learner          | Owner only, returns sorted section/lesson tree                             |

### 5.4 Mutations

| Mutation                                                   | Access  | Service              |
| ---------------------------------------------------------- | ------- | -------------------- |
| `enrollCourse(courseId)`                                   | Learner | Free course only     |
| `createPaymentSession(courseId)`                           | Learner | Paid course only     |
| `confirmPaymentSession(id)`                                | Learner | Mock payment success |
| `cancelEnrollment(enrollmentId)`                           | Learner | Owner only           |
| `markLessonComplete(enrollmentId, lessonId)`               | Learner | ProgressService      |
| `updateVideoPosition(enrollmentId, lessonId, positionSec)` | Learner | ProgressService      |

---

## 6. Service Design

### 6.1 `EnrollmentService.enrollCourse(courseId, actor)`

Steps:

1. Require authenticated learner.
2. Validate `courseId`.
3. Load course.
4. Ensure `course.status = published`.
5. Reject if `course.instructor_id = actor._id`.
6. If `course.price > 0`, return `BAD_USER_INPUT` or domain error: paid course requires `createPaymentSession`.
7. Find existing enrollment by `(learner_id, course_id)`.
8. If active/completed, throw `CONFLICT`.
9. If cancelled:
   - set `status = active`
   - set `progress_percent = 0`
   - set `completed_at = null`
   - set `enrolled_at = now`
   - set `last_accessed_at = now`
   - delete old `lesson_progress`
10. If none, create new enrollment.
11. Increment `course.enrollment_count` only for first-time enrollment.
12. Return enrollment.

Errors:

| Condition                       | Error                                                   |
| ------------------------------- | ------------------------------------------------------- |
| Guest                           | `UNAUTHENTICATED`                                       |
| Not learner                     | `FORBIDDEN`                                             |
| Course not found/draft/archived | `NOT_FOUND` or `CONFLICT` based existing course pattern |
| Paid course via free enroll     | `BAD_USER_INPUT field=courseId`                         |
| Duplicate active/completed      | `CONFLICT`                                              |

### 6.2 `EnrollmentService.cancelEnrollment(enrollmentId, actor)`

Steps:

1. Require learner.
2. Load enrollment.
3. Check `learner_id`.
4. If already cancelled, return current enrollment.
5. Set `status = cancelled`.
6. Preserve `lesson_progress` for history unless re-enroll resets later.
7. Return enrollment.

### 6.3 `PaymentSessionService.createPaymentSession(courseId, actor)`

Steps:

1. Require learner.
2. Load course; require `published`.
3. Reject if `price <= 0`.
4. Reject owner.
5. Reject if active/completed enrollment exists.
6. Find active pending session for same learner/course where `expires_at > now`.
7. If found, return it.
8. Expire old pending sessions where `expires_at <= now`.
9. Create session:
   - `amount = course.price`
   - `currency = VND`
   - `status = pending`
   - `expires_at = now + env.PAYMENT_SESSION_TTL_MINUTES`
10. Return session.

### 6.4 `PaymentSessionService.getPaymentSession(id, actor)`

Steps:

1. Require learner.
2. Load session by id and owner.
3. If `status = pending` and expired, set `status = expired`.
4. Return session.

### 6.5 `PaymentSessionService.confirmPaymentSession(id, actor)`

Steps:

1. Require learner.
2. Load session by id and owner.
3. If `status = paid` and `enrollment_id` exists, return current `PaymentResult`.
4. If `status = expired/cancelled`, throw `PAYMENT_SESSION_EXPIRED` or `CONFLICT`.
5. If pending but `expires_at <= now`, set expired and throw `PAYMENT_SESSION_EXPIRED`.
6. Mark `paid`, set `paid_at = now`.
7. Create/reactivate enrollment using internal paid enrollment path.
8. Set `enrollment_id`.
9. Return `PaymentResult`.

Idempotency:

- Repeated confirm on paid session returns same enrollment.
- Unique enrollment index is final protection.
- If write race hits duplicate key, reload existing enrollment and return if same learner/course.

### 6.6 `ProgressService.updateVideoPosition(enrollmentId, lessonId, positionSec, actor)`

Rules:

- Learner owner only.
- Enrollment status must be `active` or `completed` for read; update should require `active`.
- Lesson belongs to enrollment course.
- Lesson type must be `video`.
- `positionSec >= 0`.
- Clamp to lesson duration if known.
- Upsert progress.
- Update enrollment `last_accessed_at`.

### 6.7 `ProgressService.markLessonComplete(enrollmentId, lessonId, actor)`

Steps:

1. Require learner.
2. Load enrollment and lesson.
3. Check owner and `status = active`.
4. Check lesson belongs to enrollment course.
5. If lesson type `video`, require watched percent >= 80:
   - `last_position_sec / duration_seconds >= 0.8`
   - if duration missing, require position exists and backend rule chooses safe threshold; preferred: video lessons must have duration.
6. Upsert progress with `is_completed = true`, `completed_at` if not set.
7. Count total published lessons in course.
8. Count completed lessons for enrollment.
9. Set `progress_percent = round(completed / total * 100, 2)`.
10. If percent >= 100, set enrollment `status = completed`, `completed_at = now`.
11. Return `LessonProgressResult`.

Important:

- If progress already completed, return current state idempotently and still recalc enrollment.
- Public API has no revert mutation.

### 6.8 `ProgressService.getCourseProgress(enrollmentId, actor)`

Steps:

1. Require learner owner.
2. Load enrollment and course.
3. Load sections sorted by `order`.
4. Load lessons sorted by section/order.
5. Load progress records by enrollment.
6. Merge each lesson with progress fallback:
   - `is_completed = false`
   - `last_position_sec = null`
   - `completed_at = null`
7. Return section progress totals.

---

## 7. Learning Access Guard

Create helper service:

```ts
canAccessLessonContent({
  actor,
  course,
  lesson,
}): Promise<"full" | "metadata" | "denied">
```

Rules:

| Actor                             | Access                                                                                       |
| --------------------------------- | -------------------------------------------------------------------------------------------- |
| Guest                             | Full only if course published and lesson `is_free_preview = true`; otherwise metadata/denied |
| Learner not enrolled              | Full only if free preview                                                                    |
| Learner active/completed enrolled | Full content                                                                                 |
| Cancelled enrollment              | Treat as not enrolled                                                                        |
| Instructor owner                  | Full content                                                                                 |
| Admin                             | Full content                                                                                 |

Sprint 4 must update `getLessonById`/lesson resolvers so locked content is not returned accidentally.

---

## 8. Integration With Existing Modules

| Existing module     | Change                                                                                |
| ------------------- | ------------------------------------------------------------------------------------- |
| `courses`           | `deleteCourse` checks enrollment existence; `enrollment_count` update on first enroll |
| `lessons`           | delete safe guard checks `LessonProgress`                                             |
| `sections`          | delete safe guard checks progress under section                                       |
| `graphql/typeDefs`  | Add Sprint 4 types/enums/operations                                                   |
| `graphql/resolvers` | Wire services and field resolvers                                                     |
| `env`               | Add payment TTL and mock enabled flag                                                 |

---

## 9. Environment Variables

```env
PAYMENT_MOCK_CHECKOUT_ENABLED=true
PAYMENT_SESSION_TTL_MINUTES=10
VIDEO_COMPLETION_THRESHOLD_PERCENT=80
```

Rules:

- In local/test, payment mock enabled.
- If disabled, `createPaymentSession` should return `FORBIDDEN` or feature-disabled domain error.
- TTL must be integer >= 1.
- Threshold must be integer 1-100; default 80.

---

## 10. Backend Test Matrix

| ID       | Scenario                                          | Expected                                 |
| -------- | ------------------------------------------------- | ---------------------------------------- |
| BE-S4-01 | Learner enroll free published course              | Enrollment active, count increments      |
| BE-S4-02 | Guest enroll                                      | `UNAUTHENTICATED`                        |
| BE-S4-03 | Instructor owner enroll own course                | `FORBIDDEN`                              |
| BE-S4-04 | Enroll paid via `enrollCourse`                    | `BAD_USER_INPUT`                         |
| BE-S4-05 | Duplicate active enroll                           | `CONFLICT`                               |
| BE-S4-06 | Cancel then re-enroll                             | Same enrollment active, progress reset   |
| BE-S4-07 | Create payment session paid course                | Pending session, amount from course      |
| BE-S4-08 | Create payment session free course                | `BAD_USER_INPUT`                         |
| BE-S4-09 | Confirm pending session                           | Session paid, enrollment active          |
| BE-S4-10 | Confirm expired session                           | `PAYMENT_SESSION_EXPIRED`, no enrollment |
| BE-S4-11 | Confirm paid session twice                        | Same enrollment returned                 |
| BE-S4-12 | Other learner reads session                       | `FORBIDDEN` or `NOT_FOUND`               |
| BE-S4-13 | Get course progress tree                          | Sorted sections/lessons with progress    |
| BE-S4-14 | Update video position                             | Upsert progress, clamp if needed         |
| BE-S4-15 | Update position for article                       | `BAD_USER_INPUT`                         |
| BE-S4-16 | Complete video under 80%                          | `BAD_USER_INPUT`                         |
| BE-S4-17 | Complete video >=80%                              | Progress complete, percent recalculated  |
| BE-S4-18 | Complete flashcard/article                        | Progress complete                        |
| BE-S4-19 | Complete all lessons                              | Enrollment completed                     |
| BE-S4-20 | Learner accesses locked lesson without enrollment | No content/forbidden                     |
| BE-S4-21 | Free preview accessible without enrollment        | Full preview content                     |
| BE-S4-22 | Non-owner progress access                         | `FORBIDDEN` or `NOT_FOUND`               |
| BE-S4-23 | Regression Sprint 0-3                             | Existing tests pass                      |

---

## 11. Implementation Notes

- Prefer service-level transactions for payment confirm and progress completion when MongoDB connection supports it.
- If tests use in-memory Mongo without transaction support, code should degrade safely or isolate transaction wrapper.
- Use existing app error helper and GraphQL error format.
- Do not log payment amount changes from client because client never sends amount.
- Do not return raw duplicate key errors; map to `CONFLICT`.
- Keep payment mock clear in names/copy: this is not real payment.
- Do not introduce provider/webhook abstractions in Sprint 4 unless already trivial; document as future.

---

## 12. Backend Done Checklist

- [x] Models created and indexes verified.
- [x] Env validation added.
- [x] GraphQL schema compiles.
- [x] Enrollment service complete.
- [x] Payment session service complete.
- [x] Progress service complete.
- [x] Learning access guard applied to lesson content.
- [x] Integration tests cover positive/negative/idempotent paths.
- [x] `npm run lint` passes.
- [x] `npm test` passes.
- [x] `npm run build` passes.
