# 06 - Sprint 4 Manual Smoke Guide

> **Muc dich:** Huong dan test tay Sprint 4 sau khi backend/frontend da code xong: enrollment, mock payment, learner dashboard, progress tree va lesson player.

---

## 1. Preconditions

Backend:

```powershell
cd Backend
npm run dev
```

Frontend:

```powershell
cd Frontend
npm run dev -- --host 127.0.0.1 --port 5173
```

URLs:

| Service | URL |
| ------- | --- |
| Backend GraphQL | `http://localhost:4000/graphql` |
| Frontend | `http://127.0.0.1:5173/` |

Required data:

| Data | Required |
| ---- | -------- |
| Learner account | active user with `learner` role |
| Published free course | price `0`, has sections and lessons |
| Published paid course | price `> 0`, has sections and lessons |
| Lesson set | at least one video, flashcard and article |

---

## 2. Apollo Smoke - Free Enrollment

### 2.1 Login Learner

Use frontend login first, or run the `login` mutation in Apollo so browser cookies are set.

### 2.2 Check Enrollment

```graphql
query CheckEnrollment($courseId: ID!) {
  checkEnrollment(courseId: $courseId) {
    _id
    status
    progress_percent
  }
}
```

Expected:

- Returns `null` if not enrolled.
- Returns own enrollment if learner already enrolled.

### 2.3 Enroll Free Course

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

Expected:

- Free published course returns `status = active`.
- Duplicate active enrollment returns `CONFLICT`.
- Paid course returns `BAD_USER_INPUT` and must use payment flow.

---

## 3. Apollo Smoke - Mock Payment

### 3.1 Create Payment Session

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

Expected:

- `status = pending`.
- `amount` equals backend course price.
- Frontend does not send amount/currency.

### 3.2 Get Payment Session

```graphql
query PaymentSession($id: ID!) {
  getPaymentSession(id: $id) {
    _id
    status
    amount
    currency
    expires_at
    enrollment {
      _id
      status
    }
  }
}
```

Expected:

- Owner learner can read.
- Expired pending session becomes `expired`.

### 3.3 Confirm Payment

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

Expected:

- Pending valid session becomes `paid`.
- Enrollment is created/reactivated.
- Re-running confirm returns same enrollment.
- Expired session returns `PAYMENT_SESSION_EXPIRED`.

---

## 4. Apollo Smoke - Progress

### 4.1 Course Progress Tree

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
        _id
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

Expected:

- Sections and lessons are sorted.
- Missing progress records return fallback `is_completed = false`.

### 4.2 Update Video Position

```graphql
mutation UpdateVideoPosition($enrollmentId: ID!, $lessonId: ID!, $positionSec: Int!) {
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

Expected:

- Video lesson accepts position.
- Non-video lesson returns `BAD_USER_INPUT`.

### 4.3 Mark Lesson Complete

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

Expected:

- Video under 80% watched returns `BAD_USER_INPUT`.
- Video >=80%, flashcard and article complete successfully.
- Completing all lessons sets enrollment `status = completed` and `progress_percent = 100`.

---

## 5. Frontend Smoke

### 5.1 Free Course Flow

1. Open `/courses`.
2. Open a free published course.
3. As guest, verify CTA redirects to `/login?next=/courses/:courseId`.
4. Login learner.
5. Click `Enroll for free`.
6. Verify navigation to `/learn/enrollments/:enrollmentId/progress`.
7. Open a lesson from the progress tree.
8. Complete video/flashcard/article.
9. Verify progress updates and course can reach 100%.

### 5.2 Paid Mock Payment Flow

1. Open a paid published course.
2. Click `Enroll with mock payment`.
3. Verify navigation to `/payments/:sessionId`.
4. Verify amount, course title and countdown.
5. Click `Pay demo now`.
6. Verify success panel and `Continue learning`.
7. Open progress page and access locked lessons.

### 5.3 Learner Workspace

1. Open `/learn`.
2. Verify active courses, average progress and empty state if no courses.
3. Open `/learn/courses`.
4. Switch active/completed/cancelled tabs.
5. Open an active/completed course.

---

## 6. Security Smoke

| Check | Expected |
| ----- | -------- |
| Guest calls learner mutation | `UNAUTHENTICATED` |
| Instructor opens learner checkout route | Frontend `Forbidden` or backend `FORBIDDEN` |
| Learner opens another learner enrollment/session/progress | `FORBIDDEN` or `NOT_FOUND` |
| Paid course locked lesson before payment | no full content |
| Payment amount changed from frontend | impossible; mutation has no amount input |
| Expired session confirm | no enrollment created |

---

## 7. Closeout Commands

Backend:

```powershell
cd Backend
npm run lint
npm test
npm run build
```

Frontend:

```powershell
cd Frontend
npm run lint
npm test
npm run build
```

Sprint 4 is closed only when all commands pass and deferred items are recorded in `Sprint Report.md`.
