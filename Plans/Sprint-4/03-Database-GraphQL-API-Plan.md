# 03 - Database, GraphQL & API Plan

> **Muc dich:** Khoa contract database va GraphQL cho Sprint 4 de backend/frontend/QA code cung mot nguon su that.

---

## 1. Sprint 4 API Scope

Sprint 4 implement nhom Enrollment, Payment Session MVP va Learning Progress:

| Operation                                                  | Type     | Access           | Sprint 4 status                         |
| ---------------------------------------------------------- | -------- | ---------------- | --------------------------------------- |
| `checkEnrollment(courseId)`                                | Query    | Learner          | Done                                    |
| `getMyEnrollments(status, pagination)`                     | Query    | Learner          | Done                                    |
| `getEnrollmentDetail(id)`                                  | Query    | Learner          | Done                                    |
| `getPaymentSession(id)`                                    | Query    | Learner          | Done                                    |
| `getLessonProgress(enrollmentId, lessonId)`                | Query    | Learner          | Done                                    |
| `getCourseProgress(enrollmentId)`                          | Query    | Learner          | Done                                    |
| `enrollCourse(courseId)`                                   | Mutation | Learner          | Done                                    |
| `createPaymentSession(courseId)`                           | Mutation | Learner          | Done                                    |
| `confirmPaymentSession(id)`                                | Mutation | Learner          | Done                                    |
| `cancelEnrollment(enrollmentId)`                           | Mutation | Learner          | Done                                    |
| `updateVideoPosition(enrollmentId, lessonId, positionSec)` | Mutation | Learner          | Done                                    |
| `markLessonComplete(enrollmentId, lessonId)`               | Mutation | Learner          | Done                                    |
| `getCourseEnrollments(courseId, pagination)`               | Query    | Instructor/Admin | Deferred to admin/analytics sprint      |

---

## 2. Database Collections

### 2.1 `enrollments`

```json
{
  "_id": "ObjectId",
  "learner_id": "ObjectId",
  "course_id": "ObjectId",
  "status": "active",
  "progress_percent": 0,
  "completed_at": null,
  "enrolled_at": "Date",
  "last_accessed_at": null,
  "created_at": "Date",
  "updated_at": "Date"
}
```

Indexes:

```text
unique: learner_id + course_id
index: learner_id + status
index: course_id + status
index: learner_id + last_accessed_at desc
```

Query patterns:

| Use case               | Query                            |
| ---------------------- | -------------------------------- |
| Check enrollment       | `{ learner_id, course_id }`      |
| My courses by status   | `{ learner_id, status }`         |
| Instructor stats later | `{ course_id, status }`          |
| Duplicate protection   | unique `(learner_id, course_id)` |

### 2.2 `payment_sessions`

```json
{
  "_id": "ObjectId",
  "learner_id": "ObjectId",
  "course_id": "ObjectId",
  "amount": 199000,
  "currency": "VND",
  "status": "pending",
  "expires_at": "Date",
  "paid_at": null,
  "enrollment_id": null,
  "created_at": "Date",
  "updated_at": "Date"
}
```

Indexes:

```text
index: learner_id + course_id + status + created_at desc
index: expires_at
index: enrollment_id
```

Important:

- `amount` is snapshot from `courses.price`.
- Do not allow frontend input for amount/currency in create mutation.
- Expiry can be lazy-updated in `getPaymentSession`/`confirmPaymentSession`.

### 2.3 `lesson_progress`

```json
{
  "_id": "ObjectId",
  "enrollment_id": "ObjectId",
  "learner_id": "ObjectId",
  "lesson_id": "ObjectId",
  "is_completed": false,
  "last_position_sec": 0,
  "completed_at": null,
  "created_at": "Date",
  "updated_at": "Date"
}
```

Indexes:

```text
unique: enrollment_id + lesson_id
index: learner_id + lesson_id
index: enrollment_id + is_completed
```

Query patterns:

| Use case             | Query                                         |
| -------------------- | --------------------------------------------- |
| Video resume         | `{ enrollment_id, lesson_id }`                |
| Course progress tree | `{ enrollment_id }`                           |
| Safe delete lesson   | `{ lesson_id, is_completed or any progress }` |
| Owner validation     | `learner_id` denormalized check               |

---

## 3. Existing Collection Impacts

| Collection      | Change                                                                        |
| --------------- | ----------------------------------------------------------------------------- |
| `courses`       | `enrollment_count` increments for first-time enrollment                       |
| `courses`       | Delete must reject when enrollment exists                                     |
| `lessons`       | Delete must reject when lesson_progress exists                                |
| `sections`      | Delete must reject when any child lesson has progress                         |
| `notifications` | Optional event hooks for `enrollment` and `course_complete`; full UI Sprint 5 |

---

## 4. GraphQL Schema Additions

### 4.1 Enums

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

### 4.2 Types

```graphql
type Enrollment {
  _id: ID!
  course_id: ID!
  learner_id: ID!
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
  course_id: ID!
  learner_id: ID!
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
  lesson_id: ID!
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

---

## 5. Resolver Map

### 5.1 Query Resolver

| Query                 | Resolver                                                                  |
| --------------------- | ------------------------------------------------------------------------- |
| `checkEnrollment`     | `EnrollmentService.checkEnrollment(courseId, context.user)`               |
| `getMyEnrollments`    | `EnrollmentService.getMyEnrollments(filter, pagination, context.user)`    |
| `getEnrollmentDetail` | `EnrollmentService.getEnrollmentDetail(id, context.user)`                 |
| `getPaymentSession`   | `PaymentSessionService.getPaymentSession(id, context.user)`               |
| `getLessonProgress`   | `ProgressService.getLessonProgress(enrollmentId, lessonId, context.user)` |
| `getCourseProgress`   | `ProgressService.getCourseProgress(enrollmentId, context.user)`           |

### 5.2 Mutation Resolver

| Mutation                | Resolver                                                                                 |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| `enrollCourse`          | `EnrollmentService.enrollCourse(courseId, context.user)`                                 |
| `cancelEnrollment`      | `EnrollmentService.cancelEnrollment(enrollmentId, context.user)`                         |
| `createPaymentSession`  | `PaymentSessionService.createPaymentSession(courseId, context.user)`                     |
| `confirmPaymentSession` | `PaymentSessionService.confirmPaymentSession(id, context.user)`                          |
| `updateVideoPosition`   | `ProgressService.updateVideoPosition(enrollmentId, lessonId, positionSec, context.user)` |
| `markLessonComplete`    | `ProgressService.markLessonComplete(enrollmentId, lessonId, context.user)`               |

### 5.3 Field Resolvers

| Field                       | Resolver                                      |
| --------------------------- | --------------------------------------------- |
| `Enrollment.learner`        | Load user by `learner_id`                     |
| `Enrollment.course`         | Load course by `course_id`                    |
| `PaymentSession.learner`    | Load user by `learner_id`                     |
| `PaymentSession.course`     | Load course by `course_id`                    |
| `PaymentSession.enrollment` | Load enrollment by `enrollment_id` if present |
| `LessonProgressItem.lesson` | Load lesson by `lesson_id`                    |

Use existing DataLoader pattern if codebase has one; otherwise simple batched/lean queries can be deferred until performance pass.

---

## 6. Authorization Matrix

| Operation                    | Guest        | Learner owner         | Other learner | Instructor owner  | Admin           |
| ---------------------------- | ------------ | --------------------- | ------------- | ----------------- | --------------- |
| `checkEnrollment`            | No           | Yes                   | No            | No                | No              |
| `getMyEnrollments`           | No           | Yes                   | No            | No                | No              |
| `getEnrollmentDetail`        | No           | Own only              | No            | No                | Optional future |
| `enrollCourse`               | No           | Yes                   | N/A           | No if owns course | No              |
| `createPaymentSession`       | No           | Yes                   | N/A           | No if owns course | No              |
| `confirmPaymentSession`      | No           | Own session only      | No            | No                | No              |
| `cancelEnrollment`           | No           | Own only              | No            | No                | No              |
| `getCourseProgress`          | No           | Own enrollment only   | No            | Optional future   | Optional future |
| `updateVideoPosition`        | No           | Own active enrollment | No            | No                | No              |
| `markLessonComplete`         | No           | Own active enrollment | No            | No                | No              |
| `getLessonById` full content | Preview only | Enrolled/free preview | Preview only  | Owner             | Yes             |

---

## 7. Error Contract

| Condition                       | Error code                      | Notes                                         |
| ------------------------------- | ------------------------------- | --------------------------------------------- |
| Not logged in                   | `UNAUTHENTICATED`               | GraphQL auth guard                            |
| Wrong role                      | `FORBIDDEN`                     | Learner-only operation                        |
| Not owner                       | `FORBIDDEN` or `NOT_FOUND`      | Follow existing app convention                |
| Invalid ObjectId                | `BAD_USER_INPUT`                | Include `extensions.field`                    |
| Duplicate enrollment            | `CONFLICT`                      | No raw duplicate key                          |
| Paid course via free enroll     | `BAD_USER_INPUT`                | Message tells frontend to use payment session |
| Free course via payment session | `BAD_USER_INPUT`                | Use `enrollCourse`                            |
| Expired payment session         | `PAYMENT_SESSION_EXPIRED`       | UI switches expired state                     |
| Video under 80%                 | `BAD_USER_INPUT`                | field `lessonId` or `positionSec`             |
| Lesson not in enrollment course | `BAD_USER_INPUT` or `FORBIDDEN` | Prefer no content leak                        |
| Course archived/draft           | `NOT_FOUND` or `CONFLICT`       | Use current course service convention         |

---

## 8. Apollo Manual Examples

### 8.1 Check Enrollment

```graphql
query CheckEnrollment($courseId: ID!) {
  checkEnrollment(courseId: $courseId) {
    _id
    status
    progress_percent
  }
}
```

Variables:

```json
{
  "courseId": "COURSE_ID"
}
```

### 8.2 Enroll Free Course

```graphql
mutation EnrollFree($courseId: ID!) {
  enrollCourse(courseId: $courseId) {
    _id
    status
    progress_percent
    course {
      _id
      title
    }
  }
}
```

### 8.3 Create Payment Session

```graphql
mutation CreatePaymentSession($courseId: ID!) {
  createPaymentSession(courseId: $courseId) {
    _id
    amount
    currency
    status
    expires_at
    course {
      _id
      title
      price
    }
  }
}
```

### 8.4 Confirm Payment Session

```graphql
mutation ConfirmPayment($id: ID!) {
  confirmPaymentSession(id: $id) {
    session {
      _id
      status
      paid_at
    }
    enrollment {
      _id
      status
      progress_percent
    }
  }
}
```

### 8.5 Get Course Progress

```graphql
query CourseProgress($enrollmentId: ID!) {
  getCourseProgress(enrollmentId: $enrollmentId) {
    enrollment {
      _id
      status
      progress_percent
    }
    sections {
      section {
        _id
        title
        order
      }
      completed_count
      total_count
      lessons {
        is_completed
        last_position_sec
        lesson {
          _id
          title
          type
          order
          duration_min
        }
      }
    }
  }
}
```

### 8.6 Update Video Position

```graphql
mutation UpdateVideoPosition(
  $enrollmentId: ID!
  $lessonId: ID!
  $positionSec: Int!
) {
  updateVideoPosition(
    enrollmentId: $enrollmentId
    lessonId: $lessonId
    positionSec: $positionSec
  ) {
    _id
    is_completed
    last_position_sec
    updated_at
  }
}
```

### 8.7 Mark Complete

```graphql
mutation MarkComplete($enrollmentId: ID!, $lessonId: ID!) {
  markLessonComplete(enrollmentId: $enrollmentId, lessonId: $lessonId) {
    lessonProgress {
      _id
      is_completed
      completed_at
    }
    enrollment {
      _id
      status
      progress_percent
      completed_at
    }
  }
}
```

---

## 9. Seed Data Needed

| Seed                    | Required fields                                                   |
| ----------------------- | ----------------------------------------------------------------- |
| `publishedFreeCourse`   | `status=published`, `price=0`, sections + video/flashcard/article |
| `publishedPaidCourse`   | `status=published`, `price>0`, sections + lessons                 |
| `learnerA`              | role learner, active                                              |
| `learnerB`              | role learner, active                                              |
| `instructorA`           | owns courses                                                      |
| `activeEnrollment`      | learnerA + free course                                            |
| `cancelledEnrollment`   | learnerA + another course                                         |
| `completedEnrollment`   | learnerA + completed course                                       |
| `pendingPaymentSession` | learnerA + paid course, not expired                               |
| `expiredPaymentSession` | learnerA + paid course, expired                                   |

---

## 10. API Acceptance Checklist

- [x] Operations exist in GraphQL schema.
- [x] Enum values match BA lowercase values.
- [x] All list queries use pagination wrapper where required.
- [x] Payment amount is not present in create mutation input.
- [x] `PAYMENT_SESSION_EXPIRED` error maps correctly.
- [x] All owner checks are enforced server-side.
- [x] `getLessonById` does not leak locked lesson content.
- [x] Apollo examples are documented for manual testing.
- [x] Existing Sprint 0-3 operations still pass.

Evidence:

- Backend integration contract: `Backend/tests/integration/graphql.test.ts`
- Backend Sprint 4 behavior: `Backend/tests/integration/enrollments-payments-progress.test.ts`
- Frontend GraphQL documents: `Frontend/src/graphql/fragments`, `Frontend/src/graphql/queries`, `Frontend/src/graphql/mutations`
- Frontend Sprint 4 behavior: `Frontend/tests/component/LearnerSprint4.test.tsx`
