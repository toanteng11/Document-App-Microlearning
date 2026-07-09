# Sprint 4 Handoff - Learner Enrollment, Payment & Learning Player

> **Muc dich:** Ban giao dau vao tu Sprint 3 sang Sprint 4 de team co the bat dau learner flow ma khong phai doc lai toan bo context Sprint 0/1/2/3.

---

## 1. Handoff Status

| Item               | Status     | Notes                                                         |
| ------------------ | ---------- | ------------------------------------------------------------- |
| Sprint 3 closeout  | Done       | Backend/frontend/database/API/QA evidence da ghi trong report |
| Sprint 4 readiness | Ready      | Co published course tree de dung cho learner flow             |
| Blocking issue     | None       | Deferred items da co target rieng                             |
| Handoff date       | 2026-06-30 | Chuan bi bat dau Sprint 4                                     |

---

## 2. Sprint 3 Outputs Sprint 4 Can Reuse

| Output                         | How Sprint 4 should use it                                   |
| ------------------------------ | ------------------------------------------------------------ |
| `Course.status = published`    | Chi course published moi duoc learner enroll/open            |
| `sections` collection          | Tao course outline va lesson navigation                      |
| `lessons` collection           | Tao learner lesson player va progress events                 |
| `LessonContent` union          | Render video/flashcard/article trong learner player          |
| `is_free_preview`              | Cho guest/learner xem preview truoc khi enroll/pay           |
| Public course detail outline   | Lam entry point cho learner decision va checkout             |
| Instructor content manager     | Tao du lieu thuc cho Sprint 4 testing                        |
| Publish checklist success path | Dam bao course co noi dung hop le truoc khi learner truy cap |

---

## 3. Recommended Sprint 4 Scope

| Area     | Suggested scope                                                               |
| -------- | ----------------------------------------------------------------------------- |
| Backend  | Enrollment model, access guard, payment demo session, learner progress API    |
| Frontend | Course enrollment flow, payment countdown/success, lesson player, progress UI |
| Database | `enrollments`, `payment_sessions`, `lesson_progress`, `course_progress`       |
| GraphQL  | Enrollment/payment/progress queries and mutations                             |
| QA       | Free vs paid course, guest vs learner, paid payment demo, access and progress |
| DevOps   | Seed paid/free courses with Sprint 3 content tree, regression build/lint/test |

---

## 4. Sprint 4 Starting Sequence

1. Re-read BA enrollment/payment simulation rules and Sprint 3 `Sprint Report.md`.
2. Define backend access rules before building UI:
   - Guest can view public catalog/detail and free preview metadata.
   - Learner can enroll free course immediately.
   - Learner must complete payment demo for paid course.
   - Enrolled learner can open all lessons.
   - Non-enrolled learner can only open `is_free_preview` lessons.
3. Implement database models and GraphQL contract.
4. Implement enrollment/payment/progress services with tests.
5. Build learner course detail CTA states.
6. Build payment demo screen with amount, countdown and success state.
7. Build learner lesson player for video, flashcard and article content.
8. Add progress tracking and course completion UI.
9. Run full backend/frontend regression.
10. Update Sprint 4 report and Sprint 5 handoff.

---

## 5. Key Rules To Preserve

| Rule                        | Expected behavior                                                   |
| --------------------------- | ------------------------------------------------------------------- |
| Paid course access          | No full lesson access until payment demo succeeds                   |
| Payment simulation boundary | No bank/API integration; only UI countdown, pay button and success  |
| Enrollment uniqueness       | One active enrollment per learner/course                            |
| Free preview                | Preview does not grant enrollment automatically                     |
| Progress idempotency        | Replaying the same progress event must not corrupt completion state |
| Published-only learning     | Draft/archived courses cannot be enrolled or played by learners     |

---

## 6. Deferred From Sprint 3 Into Sprint 4

| Item                    | Reason from Sprint 3              | Sprint 4 action                                     |
| ----------------------- | --------------------------------- | --------------------------------------------------- |
| Learner player/progress | Out of authoring scope            | Build real learner lesson player and progress model |
| Enrollment/payment flow | Learner flow, not instructor flow | Connect paid course CTA to payment demo and access  |
| Course stats            | Needs enrollment/progress data    | Start basic aggregate if Sprint 4 has capacity      |
| Live stakeholder demo   | Automated smoke passed            | Run browser smoke after Sprint 4 routes are built   |

---

## 7. Risks For Sprint 4

| Risk                          | Mitigation                                                         |
| ----------------------------- | ------------------------------------------------------------------ |
| Content access leakage        | Centralize access guard in backend service                         |
| Payment demo scope creep      | Keep payment fake by BA rule; no external bank or gateway provider |
| Progress race conditions      | Use idempotent update by learner/course/lesson                     |
| UI state confusion            | Make CTA states explicit: Preview, Enroll, Pay, Continue Learning  |
| Regression on instructor flow | Keep Sprint 3 authoring tests in every Sprint 4 verification run   |

---

## 8. Definition Of Ready For Sprint 4

| Check                                   | Status |
| --------------------------------------- | ------ |
| Sprint 3 backend tests pass             | Ready  |
| Sprint 3 frontend tests pass            | Ready  |
| Published course tree exists in system  | Ready  |
| Free preview flag exists on lessons     | Ready  |
| Public course outline is available      | Ready  |
| Payment demo BA boundary is documented  | Ready  |
| Deferred items are explicitly separated | Ready  |

---

## 9. First Sprint 4 Deliverables

| Priority | Deliverable                                | Why first                                              |
| -------- | ------------------------------------------ | ------------------------------------------------------ |
| P0       | Backend enrollment/access contract         | Prevents frontend from guessing authorization behavior |
| P0       | Payment demo session API                   | Needed for paid course CTA and success enrollment      |
| P0       | Learner lesson player route                | Main learner value after Sprint 3 content authoring    |
| P1       | Lesson progress mutation/query             | Needed for completion and dashboard progress           |
| P1       | Frontend tests for paid/free access states | Protects the most visible learner workflow             |
