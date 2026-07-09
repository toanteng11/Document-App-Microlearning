# 02 - Frontend Learner Learning & Payment Plan

> **Muc dich:** Phan tich chi tiet frontend Sprint 4 de code dung UI/API cho learner enrollment, payment checkout mo phong, learner dashboard, lesson player va progress.

---

## 1. Frontend Sprint 4 Scope

| Screen                             | Route                                                           | Scope                                                                 |
| ---------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------- |
| `SCR-CMN-03` Course Detail update  | `/courses/:courseId`                                            | Check enrollment, enroll free, create paid session, continue learning |
| `SCR-PAY-01` Mock Payment Checkout | `/payments/:sessionId`                                          | Amount/countdown/pay/success/expired                                  |
| `SCR-LRN-01` Learner Dashboard     | `/learn`                                                        | Continue learning, progress cards, empty state                        |
| `SCR-LRN-02` My Courses            | `/learn/courses`                                                | Active/completed/cancelled tabs                                       |
| `SCR-LRN-03` Video Player          | `/learn/enrollments/:enrollmentId/lessons/:lessonId/video`      | Video content, resume position, save position, complete               |
| `SCR-LRN-04` Flashcard Player      | `/learn/enrollments/:enrollmentId/lessons/:lessonId/flashcards` | Flip cards, progress through deck, complete                           |
| `SCR-LRN-05` Article Reader        | `/learn/enrollments/:enrollmentId/lessons/:lessonId/article`    | Article content, complete                                             |
| `SCR-LRN-06` Course Progress       | `/learn/enrollments/:enrollmentId/progress`                     | Section/lesson progress tree and navigation                           |

---

## 2. BA/UI Rules

| Rule                              | Frontend behavior                                                          |
| --------------------------------- | -------------------------------------------------------------------------- |
| Guest clicks enroll               | Redirect `/login?next=/courses/:courseId`                                  |
| Learner enrolled active/completed | CTA = Continue learning                                                    |
| Free course not enrolled          | CTA = Enroll now, call `enrollCourse`                                      |
| Paid course not enrolled          | CTA = Enroll, call `createPaymentSession`, navigate `/payments/:sessionId` |
| Instructor/Admin on course detail | Hide enroll action or show view-only                                       |
| Payment pending                   | Show amount, course title, countdown, pay button                           |
| Payment expired                   | Disable pay button, show create new session CTA                            |
| Payment success                   | Show success, navigate to progress/continue learning                       |
| Locked lesson                     | Show locked state, no full content                                         |
| Video progress                    | Save position every 10 seconds and on pause/unload when feasible           |
| Video complete                    | Button disabled until watched >= 80% based on backend/client estimate      |
| Progress percent                  | Display backend value; never calculate as source of truth                  |

---

## 3. Proposed Frontend Folder Structure

```text
Frontend/src/
├── features/
│   ├── enrollment/
│   │   ├── enrollment.types.ts
│   │   ├── enrollmentStatus.ts
│   │   └── components/
│   │       ├── EnrollmentCTA.tsx
│   │       ├── EnrollmentCourseCard.tsx
│   │       └── EnrollmentTabs.tsx
│   ├── payment/
│   │   ├── payment.types.ts
│   │   ├── paymentTimer.ts
│   │   └── components/
│   │       ├── PaymentSummary.tsx
│   │       ├── CountdownTimer.tsx
│   │       └── PaymentSuccessPanel.tsx
│   └── learning/
│       ├── learning.types.ts
│       ├── lessonNavigation.ts
│       ├── videoProgress.ts
│       └── components/
│           ├── CourseProgressTree.tsx
│           ├── LessonPlayerShell.tsx
│           ├── VideoLessonPlayer.tsx
│           ├── FlashcardLessonPlayer.tsx
│           ├── ArticleLessonReader.tsx
│           ├── LessonCompletionButton.tsx
│           └── LessonNavigation.tsx
├── graphql/
│   ├── fragments/
│   │   ├── enrollment.ts
│   │   ├── payment.ts
│   │   └── progress.ts
│   ├── queries/
│   │   ├── enrollments.ts
│   │   ├── payments.ts
│   │   └── progress.ts
│   └── mutations/
│       ├── enrollments.ts
│       ├── payments.ts
│       └── progress.ts
└── routes/
    ├── LearnerDashboardPage.tsx
    ├── LearnerCoursesPage.tsx
    ├── LearnerCourseProgressPage.tsx
    ├── LearnerLessonPlayerPage.tsx
    └── PaymentCheckoutPage.tsx
```

Use existing project naming if current code already has a different pattern.

---

## 4. GraphQL Client Documents

### 4.1 Fragments

`ENROLLMENT_SUMMARY_FRAGMENT`

```graphql
fragment EnrollmentSummary on Enrollment {
  _id
  status
  progress_percent
  completed_at
  enrolled_at
  last_accessed_at
  course {
    _id
    title
    description
    thumbnail_url
    price
    currency
    level
    total_lessons
    total_duration_min
  }
}
```

`PAYMENT_SESSION_FRAGMENT`

```graphql
fragment PaymentSessionSummary on PaymentSession {
  _id
  amount
  currency
  status
  expires_at
  paid_at
  course {
    _id
    title
    thumbnail_url
    price
    currency
  }
  enrollment {
    _id
    status
    progress_percent
  }
}
```

`COURSE_PROGRESS_FRAGMENT`

```graphql
fragment CourseProgressTree on CourseProgressResult {
  enrollment {
    _id
    status
    progress_percent
    completed_at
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
      completed_at
      lesson {
        _id
        section_id
        title
        type
        order
        duration_seconds
        is_free_preview
      }
    }
  }
}
```

### 4.2 Queries/Mutations

| Document                  | Operation                                                  |
| ------------------------- | ---------------------------------------------------------- |
| `CHECK_ENROLLMENT`        | `checkEnrollment(courseId)`                                |
| `GET_MY_ENROLLMENTS`      | `getMyEnrollments(status, pagination)`                     |
| `GET_ENROLLMENT_DETAIL`   | `getEnrollmentDetail(id)`                                  |
| `GET_PAYMENT_SESSION`     | `getPaymentSession(id)`                                    |
| `GET_COURSE_PROGRESS`     | `getCourseProgress(enrollmentId)`                          |
| `GET_LESSON_PROGRESS`     | `getLessonProgress(enrollmentId, lessonId)`                |
| `ENROLL_COURSE`           | `enrollCourse(courseId)`                                   |
| `CREATE_PAYMENT_SESSION`  | `createPaymentSession(courseId)`                           |
| `CONFIRM_PAYMENT_SESSION` | `confirmPaymentSession(id)`                                |
| `CANCEL_ENROLLMENT`       | `cancelEnrollment(enrollmentId)`                           |
| `UPDATE_VIDEO_POSITION`   | `updateVideoPosition(enrollmentId, lessonId, positionSec)` |
| `MARK_LESSON_COMPLETE`    | `markLessonComplete(enrollmentId, lessonId)`               |

---

## 5. Route Plan

| Route                                                           | Guard         | Data loading                                                            |
| --------------------------------------------------------------- | ------------- | ----------------------------------------------------------------------- |
| `/courses/:courseId`                                            | optional auth | Existing course query + `checkEnrollment` if learner                    |
| `/payments/:sessionId`                                          | learner       | `getPaymentSession`                                                     |
| `/learn`                                                        | learner       | `getMyEnrollments(active)` and maybe completed summary                  |
| `/learn/courses`                                                | learner       | `getMyEnrollments(status)` by tabs                                      |
| `/learn/enrollments/:enrollmentId/progress`                     | learner       | `getCourseProgress`                                                     |
| `/learn/enrollments/:enrollmentId/lessons/:lessonId/video`      | learner       | `getLessonById`, `getLessonProgress`, maybe `getCourseProgress` for nav |
| `/learn/enrollments/:enrollmentId/lessons/:lessonId/flashcards` | learner       | `getLessonById`, `getLessonProgress`                                    |
| `/learn/enrollments/:enrollmentId/lessons/:lessonId/article`    | learner       | `getLessonById`, `getLessonProgress`                                    |

Implementation option:

- Prefer a single `LearnerLessonPlayerPage` with route param `lessonId` and lesson type from API.
- Keep BA route aliases for type-specific routes if current router prefers explicit paths.

---

## 6. Course Detail Enrollment CTA

### 6.1 State Machine

| State                | Condition                               | UI                                                      |
| -------------------- | --------------------------------------- | ------------------------------------------------------- |
| `guest`              | no user                                 | Button "Dang nhap de dang ky", navigate login with next |
| `non_learner`        | instructor/admin without learner intent | View-only; no enroll mutation                           |
| `loading_enrollment` | learner + checkEnrollment loading       | Skeleton button                                         |
| `enrolled_active`    | enrollment.status active                | Button "Tiep tuc hoc"                                   |
| `enrolled_completed` | enrollment.status completed             | Button "Xem lai khoa hoc"                               |
| `not_enrolled_free`  | course.price = 0                        | Button "Dang ky mien phi"                               |
| `not_enrolled_paid`  | course.price > 0                        | Button "Dang ky va thanh toan"                          |
| `cancelled`          | enrollment.status cancelled             | Button "Dang ky lai"                                    |
| `error`              | API error                               | Error banner with retry                                 |

### 6.2 Actions

| Action         | API                    | Success                                    |
| -------------- | ---------------------- | ------------------------------------------ |
| Free enroll    | `enrollCourse`         | Navigate `/learn/enrollments/:id/progress` |
| Paid enroll    | `createPaymentSession` | Navigate `/payments/:sessionId`            |
| Continue       | none                   | Navigate `/learn/enrollments/:id/progress` |
| Re-enroll free | `enrollCourse`         | Reactivated enrollment progress route      |

Important:

- The course detail must not say real payment.
- Paid copy should say "Thanh toan mo phong" or equivalent.
- Errors from `CONFLICT` should refetch `checkEnrollment`.

---

## 7. Payment Checkout Screen

### 7.1 Required UI

| Component             | Required details                                           |
| --------------------- | ---------------------------------------------------------- |
| `PaymentSummary`      | Course title, thumbnail if available, amount, currency     |
| `CountdownTimer`      | Time remaining from `expires_at`, updates every second     |
| `PayButton`           | Disabled when expired/processing/paid                      |
| `ExpiredState`        | Explains session expired and link back to course detail    |
| `PaymentSuccessPanel` | Shows success and continue learning CTA                    |
| `ErrorBanner`         | Maps `PAYMENT_SESSION_EXPIRED`, `CONFLICT`, network errors |

### 7.2 State Machine

| State        | Condition                        | UI                               |
| ------------ | -------------------------------- | -------------------------------- |
| `loading`    | query loading                    | Skeleton                         |
| `pending`    | status pending and timer > 0     | Pay button enabled               |
| `processing` | confirm mutation running         | Button loading, no double submit |
| `paid`       | status paid                      | Success panel                    |
| `expired`    | status expired or countdown <= 0 | Expired panel                    |
| `cancelled`  | status cancelled                 | Cannot pay; return course        |
| `error`      | query/mutation error             | Retry/back actions               |

### 7.3 Timer Rule

- Timer is display-only; backend decides real expiry.
- When countdown reaches 0, UI disables pay and may refetch session.
- Confirm response `PAYMENT_SESSION_EXPIRED` must switch to expired state.

---

## 8. Learner Dashboard

### 8.1 `/learn`

Required sections:

| Section           | Data                                                        |
| ----------------- | ----------------------------------------------------------- |
| Continue Learning | Active enrollment with latest `last_accessed_at`            |
| Progress Summary  | Active/completed counts and average progress client display |
| My Active Courses | Top active enrollments                                      |
| Empty State       | Link to `/courses`                                          |

### 8.2 `/learn/courses`

Required states:

| Tab       | Query                                 |
| --------- | ------------------------------------- |
| Active    | `getMyEnrollments(status: active)`    |
| Completed | `getMyEnrollments(status: completed)` |
| Cancelled | `getMyEnrollments(status: cancelled)` |

Actions:

- Active/completed course -> progress page.
- Cancelled course -> course detail for re-enroll.

---

## 9. Course Progress Page

### 9.1 UI Requirements

| Component            | Behavior                                          |
| -------------------- | ------------------------------------------------- |
| `ProgressHeader`     | Course title, percent, status                     |
| `CourseProgressTree` | Sections sorted by order, lessons sorted by order |
| Lesson status icon   | Completed/current/not started                     |
| Lesson action        | Opens correct player route based on lesson type   |
| Completed banner     | Show when enrollment completed                    |

### 9.2 Navigation

Create helper:

```ts
getLessonPlayerPath(enrollmentId, lesson);
```

Mapping:

| Lesson type | Path                                                            |
| ----------- | --------------------------------------------------------------- |
| `video`     | `/learn/enrollments/:enrollmentId/lessons/:lessonId/video`      |
| `flashcard` | `/learn/enrollments/:enrollmentId/lessons/:lessonId/flashcards` |
| `article`   | `/learn/enrollments/:enrollmentId/lessons/:lessonId/article`    |

---

## 10. Lesson Player

### 10.1 Shared `LessonPlayerShell`

Common UI:

- Breadcrumb/back to progress.
- Lesson title/type badge.
- Course outline side panel or compact list.
- Previous/next lesson navigation.
- Complete button area.
- Loading/error/forbidden/locked states.

### 10.2 Video Player

Required behavior:

| Behavior        | Detail                                                                              |
| --------------- | ----------------------------------------------------------------------------------- |
| Resume          | Use `last_position_sec` when metadata loaded                                        |
| Save interval   | Call `updateVideoPosition` every 10 seconds while playing                           |
| Save on pause   | Call update when paused if position changed                                         |
| Completion gate | Enable complete when watched estimate >= 80%; backend is final source               |
| Backend error   | If backend rejects under 80%, show clear error and keep button disabled if possible |

Implementation notes:

- Use native `<video>` first.
- Do not add heavy video player library in Sprint 4 unless needed.
- For tests, isolate progress timer logic into helper.

### 10.3 Flashcard Player

Required behavior:

| Behavior      | Detail                                                                       |
| ------------- | ---------------------------------------------------------------------------- |
| Card flip     | Front/back toggle                                                            |
| Navigation    | Previous/next card                                                           |
| Completion    | Enable complete after learner reaches final card or clicks through all cards |
| Empty/invalid | Show error if lesson content has no cards, though backend should prevent     |

### 10.4 Article Reader

Required behavior:

| Behavior       | Detail                                               |
| -------------- | ---------------------------------------------------- |
| Render         | Use sanitized HTML/text already trusted from backend |
| Reading layout | Comfortable line length, stable heading/content      |
| Completion     | Complete CTA visible after content loaded            |
| Error          | Show article unavailable if content missing          |

---

## 11. Error Handling

| Backend error                    | UI behavior                                             |
| -------------------------------- | ------------------------------------------------------- |
| `UNAUTHENTICATED`                | Redirect login with `next`                              |
| `FORBIDDEN`                      | Forbidden/locked state                                  |
| `NOT_FOUND`                      | Not found screen                                        |
| `CONFLICT` duplicate enrollment  | Refetch enrollment and show continue learning if exists |
| `PAYMENT_SESSION_EXPIRED`        | Expired checkout state                                  |
| `BAD_USER_INPUT` video under 80% | Inline completion error                                 |
| Network error                    | Retry banner                                            |

---

## 12. Component Tests

| ID       | Test                          | Expected                                        |
| -------- | ----------------------------- | ----------------------------------------------- |
| FE-S4-01 | Course detail guest enroll    | Redirect login link contains next               |
| FE-S4-02 | Course detail free enroll     | Calls `enrollCourse`, navigates progress        |
| FE-S4-03 | Course detail paid enroll     | Calls `createPaymentSession`, navigates payment |
| FE-S4-04 | Course detail enrolled        | Shows continue learning                         |
| FE-S4-05 | Payment pending               | Shows amount/countdown/pay button               |
| FE-S4-06 | Payment success               | Shows success and continue CTA                  |
| FE-S4-07 | Payment expired               | Pay disabled, return/create-new path            |
| FE-S4-08 | Dashboard empty               | Shows catalog CTA                               |
| FE-S4-09 | My courses tabs               | Calls status-filtered query                     |
| FE-S4-10 | Progress tree                 | Sections/lessons sorted and status shown        |
| FE-S4-11 | Video player resume           | Applies last position after metadata            |
| FE-S4-12 | Video save interval           | Calls update mutation with position             |
| FE-S4-13 | Video complete under 80 error | Shows backend error                             |
| FE-S4-14 | Flashcard completion          | Completion enabled after final card             |
| FE-S4-15 | Article completion            | Calls mark complete                             |
| FE-S4-16 | Forbidden/locked lesson       | No content leaked                               |
| FE-S4-17 | Regression Sprint 0-3         | Existing tests pass                             |

---

## 13. Styling/UX Notes

- This is an application workflow, not a landing page.
- Keep learner pages utilitarian and clear: progress, next action, course context.
- Avoid marketing-style giant hero for learner dashboard.
- Payment screen should be calm and explicit that it is demo/mock payment.
- Buttons must have stable width where countdown/loading changes.
- Do not let long course titles break payment card/layout.
- Do not display raw GraphQL error stacks.

---

## 14. Frontend Done Checklist

- [x] GraphQL documents/fragments created.
- [x] Course detail CTA connected to Sprint 4 APIs.
- [x] Payment checkout screen complete.
- [x] Learner dashboard complete.
- [x] My courses tabs complete.
- [x] Progress tree complete.
- [x] Video player complete.
- [x] Flashcard player complete.
- [x] Article reader complete.
- [x] Route guards verified.
- [x] Component tests cover critical flows.
- [x] `npm run lint` passes.
- [x] `npm test` passes.
- [x] `npm run build` passes.
